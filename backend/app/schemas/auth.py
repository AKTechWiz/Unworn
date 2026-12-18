from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    display_name: str = Field(min_length=2, max_length=80)
    turnstile_token: str | None = None


class RegisterResponse(BaseModel):
    user_id: str
    email: EmailStr
    email_verified: bool
    wallet_locked: int
    message: str
    email_stub: bool = True


class VerifyEmailRequest(BaseModel):
    token: str = Field(min_length=16, max_length=256)


class ResendVerificationRequest(BaseModel):
    email: EmailStr
    turnstile_token: str | None = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)
    turnstile_token: str | None = None


class AuthSessionResponse(BaseModel):
    user_id: str
    email: EmailStr
    display_name: str
    email_verified: bool
    onboarding_done: bool
    role: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr
    turnstile_token: str | None = None


class ResetPasswordRequest(BaseModel):
    token: str = Field(min_length=16, max_length=256)
    new_password: str = Field(min_length=8, max_length=128)
