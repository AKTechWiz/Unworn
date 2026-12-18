from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.db import get_db
from app.deps import current_user
from app.models.user import User
from app.routers.auth import clear_auth_cookies
from app.schemas.common import MessageResponse
from app.schemas.me import (
    ChangePasswordRequest,
    MeResponse,
    PreferencesPatchRequest,
    ProfilePatchRequest,
    WantItemSchema,
    WantsPutRequest,
    WantsResponse,
)
from app.services import profile as profile_service

router = APIRouter(prefix="/me", tags=["me"])


@router.get("", response_model=MeResponse)
def get_me(
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> MeResponse:
    return profile_service.get_me(db, user.id)


@router.patch("/profile", response_model=MeResponse)
def patch_profile(
    payload: ProfilePatchRequest,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> MeResponse:
    return profile_service.update_profile(db, user.id, payload)


@router.patch("/preferences", response_model=MeResponse)
def patch_preferences(
    payload: PreferencesPatchRequest,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> MeResponse:
    return profile_service.update_preferences(db, user.id, payload)


@router.post("/password", response_model=MessageResponse)
def post_password(
    payload: ChangePasswordRequest,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> MessageResponse:
    profile_service.change_password(
        db,
        user.id,
        current_password=payload.current_password,
        new_password=payload.new_password,
    )
    return MessageResponse(message="Password updated.")


@router.get("/wants", response_model=WantsResponse)
def get_wants(
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> WantsResponse:
    rows = profile_service.list_wants(db, user.id)
    return WantsResponse(
        items=[
            WantItemSchema(
                id=row.id,
                category=row.category,  # type: ignore[arg-type]
                size=row.size,
                condition=row.condition,  # type: ignore[arg-type]
            )
            for row in rows
        ]
    )


@router.put("/wants", response_model=WantsResponse)
def put_wants(
    payload: WantsPutRequest,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> WantsResponse:
    rows = profile_service.replace_wants(db, user.id, payload.items)
    return WantsResponse(
        items=[
            WantItemSchema(
                id=row.id,
                category=row.category,  # type: ignore[arg-type]
                size=row.size,
                condition=row.condition,  # type: ignore[arg-type]
            )
            for row in rows
        ]
    )


@router.delete("", response_model=MessageResponse)
def delete_me(
    response: Response,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
) -> MessageResponse:
    profile_service.delete_account(db, user.id)
    clear_auth_cookies(response)
    return MessageResponse(message="Your account has been deleted.")
