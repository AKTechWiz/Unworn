from dataclasses import dataclass
from typing import Protocol

import httpx

from app.config import get_settings
from app.errors import AppError

CLOUDFLARE_TEST_ALWAYS_PASS_SECRET = "1x0000000000000000000000000000000AA"
TURNSTILE_SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"


@dataclass(frozen=True)
class TurnstileResult:
    passed: bool
    stub: bool


class TurnstileVerifier(Protocol):
    def verify(self, token: str | None, remote_ip: str | None = None) -> TurnstileResult: ...


class CloudflareTurnstileVerifier:
    """
    Turnstile verifier behind an interface.
    STUB: When TURNSTILE_ENABLED=false, uses Cloudflare's test secret key
    (1x0000000000000000000000000000000AA) and always passes.
    """

    def verify(self, token: str | None, remote_ip: str | None = None) -> TurnstileResult:
        settings = get_settings()
        if not settings.turnstile_enabled:
            # Explicit STUB mode: Cloudflare test secret configured; bypass external network call.
            _ = settings.turnstile_secret_key or CLOUDFLARE_TEST_ALWAYS_PASS_SECRET
            return TurnstileResult(passed=True, stub=True)

        if not token:
            raise AppError(400, "TURNSTILE_REQUIRED", "Please complete the human verification check.")

        payload: dict[str, str] = {
            "secret": settings.turnstile_secret_key,
            "response": token,
        }
        if remote_ip:
            payload["remoteip"] = remote_ip

        try:
            resp = httpx.post(TURNSTILE_SITEVERIFY_URL, data=payload, timeout=5.0)
            resp.raise_for_status()
            data = resp.json()
        except httpx.HTTPError as exc:
            raise AppError(
                502,
                "TURNSTILE_UNAVAILABLE",
                "Human verification service could not be reached. Please try again.",
            ) from exc

        if not data.get("success"):
            raise AppError(400, "TURNSTILE_FAILED", "Human verification failed. Please try again.")

        return TurnstileResult(passed=True, stub=False)
