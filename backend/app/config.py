from functools import lru_cache
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    env: str = "dev"
    database_url: str = "postgresql+psycopg://unworn:unworn@localhost:5432/unworn"
    jwt_secret: str = "dev-only-change-in-production-unworn-secret-key-32b"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 15
    refresh_token_expire_days: int = 7

    cookie_secure: bool = False
    cookie_samesite: str = "lax"

    frontend_url: str = "http://localhost:3000"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    smtp_host: str = "localhost"
    smtp_port: int = 1025
    email_from: str = "hello@unworn.local"

    turnstile_enabled: bool = False
    # Cloudflare official always-passes testing secret key
    turnstile_secret_key: str = "1x0000000000000000000000000000000AA"

    ratelimit_enabled: bool = True
    media_dir: str = "./media"

    email_verify_token_hours: int = 24
    password_reset_token_hours: int = 1

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
