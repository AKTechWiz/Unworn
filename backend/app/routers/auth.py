from fastapi import APIRouter, Depends, Request, Response, status
from sqlalchemy.orm import Session

from app.config import get_settings
from app.db import get_db
from app.deps import (
    ACCESS_COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    get_emailer,
    get_turnstile_verifier,
)
from app.rate_limit import limiter
from app.schemas.auth import (
    AuthSessionResponse,
    ForgotPasswordRequest,
    LoginRequest,
    RegisterRequest,
    RegisterResponse,
    ResendVerificationRequest,
    ResetPasswordRequest,
    VerifyEmailRequest,
)
from app.schemas.common import MessageResponse
from app.services import auth as auth_service
from app.services.emailer import Emailer
from app.services.turnstile import TurnstileVerifier

router = APIRouter(prefix="/auth", tags=["auth"])


def _set_auth_cookies(response: Response, access_token: str, refresh_token: str) -> None:
    settings = get_settings()
    response.set_cookie(
        key=ACCESS_COOKIE_NAME,
        value=access_token,
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
        max_age=settings.access_token_expire_minutes * 60,
        path="/",
    )
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
        max_age=settings.refresh_token_expire_days * 24 * 60 * 60,
        path="/",
    )


def clear_auth_cookies(response: Response) -> None:
    settings = get_settings()
    response.delete_cookie(
        key=ACCESS_COOKIE_NAME,
        path="/",
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
    )
    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        path="/",
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
    )


def _verify_turnstile(
    request: Request,
    token: str | None,
    verifier: TurnstileVerifier,
) -> None:
    remote_ip = request.client.host if request.client else None
    verifier.verify(token or request.headers.get("X-Turnstile-Token"), remote_ip=remote_ip)


@router.post("/register", response_model=RegisterResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
def register(
    request: Request,
    payload: RegisterRequest,
    db: Session = Depends(get_db),
    emailer: Emailer = Depends(get_emailer),
    verifier: TurnstileVerifier = Depends(get_turnstile_verifier),
) -> RegisterResponse:
    _verify_turnstile(request, payload.turnstile_token, verifier)
    user, locked_balance = auth_service.register_user(
        db,
        emailer,
        email=payload.email,
        password=payload.password,
        display_name=payload.display_name,
    )
    return RegisterResponse(
        user_id=str(user.id),
        email=user.email,
        email_verified=user.email_verified_at is not None,
        wallet_locked=locked_balance,
        message="Account created. Check your inbox to verify your email.",
        email_stub=emailer.is_stub,
    )


@router.post("/verify-email", response_model=MessageResponse)
@limiter.limit("10/minute")
def verify_email(
    request: Request,
    payload: VerifyEmailRequest,
    db: Session = Depends(get_db),
) -> MessageResponse:
    _ = request
    auth_service.verify_email_token(db, payload.token)
    return MessageResponse(message="Email verified. You can now list items and place bids.")


@router.post("/resend-verification", response_model=MessageResponse)
@limiter.limit("3/minute")
def resend_verification(
    request: Request,
    payload: ResendVerificationRequest,
    db: Session = Depends(get_db),
    emailer: Emailer = Depends(get_emailer),
    verifier: TurnstileVerifier = Depends(get_turnstile_verifier),
) -> MessageResponse:
    _verify_turnstile(request, payload.turnstile_token, verifier)
    auth_service.resend_verification(db, emailer, payload.email)
    return MessageResponse(
        message="If that account exists and is unverified, we sent a fresh confirmation email.",
        stub=emailer.is_stub,
    )


@router.post("/login", response_model=AuthSessionResponse)
@limiter.limit("10/minute")
def login(
    request: Request,
    response: Response,
    payload: LoginRequest,
    db: Session = Depends(get_db),
    verifier: TurnstileVerifier = Depends(get_turnstile_verifier),
) -> AuthSessionResponse:
    _verify_turnstile(request, payload.turnstile_token, verifier)
    user, access_token, refresh_token = auth_service.login_user(
        db, email=payload.email, password=payload.password
    )
    _set_auth_cookies(response, access_token, refresh_token)
    return AuthSessionResponse(
        user_id=str(user.id),
        email=user.email,
        display_name=user.profile.display_name if user.profile else user.email,
        email_verified=user.email_verified_at is not None,
        onboarding_done=user.onboarding_done,
        role=user.role,
    )


@router.post("/logout", response_model=MessageResponse)
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> MessageResponse:
    auth_service.logout_user(db, request.cookies.get(REFRESH_COOKIE_NAME))
    clear_auth_cookies(response)
    return MessageResponse(message="Signed out.")


@router.post("/refresh", response_model=AuthSessionResponse)
@limiter.limit("20/minute")
def refresh(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthSessionResponse:
    try:
        user, access_token, new_refresh_token = auth_service.refresh_session(
            db, request.cookies.get(REFRESH_COOKIE_NAME)
        )
    except Exception:
        clear_auth_cookies(response)
        raise

    _set_auth_cookies(response, access_token, new_refresh_token)
    return AuthSessionResponse(
        user_id=str(user.id),
        email=user.email,
        display_name=user.profile.display_name if user.profile else user.email,
        email_verified=user.email_verified_at is not None,
        onboarding_done=user.onboarding_done,
        role=user.role,
    )


@router.post("/forgot-password", response_model=MessageResponse)
@limiter.limit("3/minute")
def forgot_password(
    request: Request,
    payload: ForgotPasswordRequest,
    db: Session = Depends(get_db),
    emailer: Emailer = Depends(get_emailer),
    verifier: TurnstileVerifier = Depends(get_turnstile_verifier),
) -> MessageResponse:
    _verify_turnstile(request, payload.turnstile_token, verifier)
    auth_service.request_password_reset(db, emailer, payload.email)
    return MessageResponse(
        message="If an account matches that email, we sent password reset instructions.",
        stub=emailer.is_stub,
    )


@router.post("/reset-password", response_model=MessageResponse)
@limiter.limit("5/minute")
def reset_password(
    request: Request,
    payload: ResetPasswordRequest,
    db: Session = Depends(get_db),
) -> MessageResponse:
    _ = request
    auth_service.reset_password(db, payload.token, payload.new_password)
    return MessageResponse(message="Password updated. Please sign in with your new password.")
