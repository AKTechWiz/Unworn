import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.errors import AppError
from app.models.settings import Setting
from app.models.wallet import TokenLedger, Wallet

DEFAULT_WELCOME_GRANT = 50


def get_int_setting(db: Session, key: str, default: int) -> int:
    row = db.scalar(select(Setting).where(Setting.key == key))
    if row is None:
        return default
    try:
        return int(row.value)
    except ValueError:
        return default


def _lock_wallet_for_user(db: Session, user_id: uuid.UUID) -> Wallet:
    wallet = db.scalar(
        select(Wallet).where(Wallet.user_id == user_id).with_for_update()
    )
    if wallet is None:
        raise AppError(404, "WALLET_NOT_FOUND", "Wallet not found for user.")
    return wallet


def _total_balance(wallet: Wallet) -> int:
    return wallet.available + wallet.held + wallet.locked


def create_wallet_with_grant(db: Session, user_id: uuid.UUID) -> Wallet:
    """
    Create a user's wallet inside the caller's DB transaction with locked=welcome_grant
    from settings and an append-only 'grant' ledger row.
    """
    existing = db.scalar(select(Wallet).where(Wallet.user_id == user_id).with_for_update())
    if existing is not None:
        return existing

    grant_amount = get_int_setting(db, "welcome_grant", DEFAULT_WELCOME_GRANT)
    if grant_amount < 0:
        raise AppError(500, "INVALID_SETTING", "Welcome grant setting cannot be negative.")

    wallet = Wallet(user_id=user_id, available=0, held=0, locked=grant_amount)
    db.add(wallet)
    db.flush()

    ledger = TokenLedger(
        wallet_id=wallet.id,
        type="grant",
        amount=grant_amount,
        ref_type="welcome_grant",
        ref_id=user_id,
        balance_after=_total_balance(wallet),
    )
    db.add(ledger)
    db.flush()
    return wallet


def unlock_welcome_grant(db: Session, user_id: uuid.UUID, listing_id: uuid.UUID) -> Wallet:
    """Move locked welcome tokens to available once on the user's first published listing."""
    wallet = _lock_wallet_for_user(db, user_id)
    if wallet.locked == 0:
        return wallet

    already_unlocked = db.scalar(
        select(TokenLedger.id).where(
            TokenLedger.wallet_id == wallet.id,
            TokenLedger.type == "unlock",
        )
    )
    if already_unlocked is not None:
        return wallet

    unlocked_amount = wallet.locked
    wallet.locked -= unlocked_amount
    wallet.available += unlocked_amount
    if wallet.locked < 0 or wallet.available < 0:
        raise AppError(409, "INSUFFICIENT_LOCKED_TOKENS", "Locked balance cannot go negative.")

    db.add(
        TokenLedger(
            wallet_id=wallet.id,
            type="unlock",
            amount=0,
            ref_type="listing_publish",
            ref_id=listing_id,
            balance_after=_total_balance(wallet),
        )
    )
    db.flush()
    return wallet


def get_wallet_summary(db: Session, user_id: uuid.UUID) -> Wallet:
    wallet = db.scalar(select(Wallet).where(Wallet.user_id == user_id))
    if wallet is None:
        raise AppError(404, "WALLET_NOT_FOUND", "Wallet not found.")
    return wallet
