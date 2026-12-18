from dataclasses import dataclass
from email.message import EmailMessage
import logging
import smtplib
from typing import Protocol

from app.config import get_settings

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class SentEmail:
    to: str
    subject: str
    body_text: str
    token: str
    kind: str  # verify | reset
    stub: bool = True


class Emailer(Protocol):
    is_stub: bool

    def send_verification_email(self, to_email: str, display_name: str, token: str) -> None: ...

    def send_password_reset_email(self, to_email: str, display_name: str, token: str) -> None: ...


class MailpitSMTPEmailer:
    """
    STUB / Dev emailer delivering verification & reset emails to local Mailpit SMTP.
    Replace with a transactional email provider (e.g. Postmark/Resend) in production.
    """

    is_stub: bool = True

    def __init__(self) -> None:
        self._settings = get_settings()

    def _send(self, to_email: str, subject: str, body_text: str) -> None:
        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = self._settings.email_from
        msg["To"] = to_email
        msg.set_content(body_text)

        try:
            with smtplib.SMTP(self._settings.smtp_host, self._settings.smtp_port, timeout=5) as client:
                client.send_message(msg)
        except OSError as exc:
            # In dev when Mailpit is not running, log cleanly without leaking tokens in production.
            logger.warning("SMTP delivery unavailable (%s); continuing in dev stub mode.", exc)

    def send_verification_email(self, to_email: str, display_name: str, token: str) -> None:
        verify_url = f"{self._settings.frontend_url}/verify-email?token={token}"
        body = (
            f"Hi {display_name},\n\n"
            f"Welcome to Unworn. Confirm your email address to unlock listing and bidding:\n"
            f"{verify_url}\n\n"
            f"If you did not create this account, you can safely ignore this message.\n"
        )
        self._send(to_email, "Confirm your Unworn email", body)

    def send_password_reset_email(self, to_email: str, display_name: str, token: str) -> None:
        reset_url = f"{self._settings.frontend_url}/reset-password?token={token}"
        body = (
            f"Hi {display_name},\n\n"
            f"We received a request to reset your Unworn password. Use this link within 1 hour:\n"
            f"{reset_url}\n\n"
            f"If you didn't request a password reset, you can ignore this email.\n"
        )
        self._send(to_email, "Reset your Unworn password", body)


class InMemoryEmailer:
    """In-memory emailer for pytest verification."""

    is_stub: bool = True

    def __init__(self) -> None:
        self.sent: list[SentEmail] = []

    def send_verification_email(self, to_email: str, display_name: str, token: str) -> None:
        self.sent.append(
            SentEmail(
                to=to_email,
                subject="Confirm your Unworn email",
                body_text=f"Verify token for {display_name}: {token}",
                token=token,
                kind="verify",
                stub=True,
            )
        )

    def send_password_reset_email(self, to_email: str, display_name: str, token: str) -> None:
        self.sent.append(
            SentEmail(
                to=to_email,
                subject="Reset your Unworn password",
                body_text=f"Reset token for {display_name}: {token}",
                token=token,
                kind="reset",
                stub=True,
            )
        )
