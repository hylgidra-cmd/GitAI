from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    env: str = "dev"
    database_url: str = "postgresql+psycopg://audioguide:audioguide@localhost:5433/audioguide"
    redis_url: str = "redis://localhost:6379/0"

    @field_validator("database_url")
    @classmethod
    def normalize_database_url(cls, v: str) -> str:
        if v.startswith("postgres://"):
            return "postgresql+psycopg://" + v[len("postgres://") :]
        if v.startswith("postgresql://"):
            return "postgresql+psycopg://" + v[len("postgresql://") :]
        return v

    supported_langs: list[str] = ["kaa", "uz", "ru", "en"]
    default_lang: str = "en"

    # Auth
    jwt_secret: str = "dev-only-secret-change-me-in-production-0123456789"
    access_ttl_min: int = 15
    refresh_ttl_days: int = 30
    cookie_secure: bool = False
    otp_ttl_min: int = 10
    otp_max_attempts: int = 5

    # CORS
    cors_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]
    cors_origin_regex: str = r"^https://.*\.vercel\.app$"

    # AI
    ai_limit_anonymous: int = 10
    ai_limit_registered: int = 30
    ai_daily_budget_usd: float = 10.0
    rag_threshold: float = 0.15
    rag_top_k: int = 4
    gemini_api_key: str = ""
    gemini_chat_model: str = "gemini-2.0-flash"
    gemini_vision_model: str = "gemini-2.0-flash"

    # Notifications (Telegram Bot & SMTP)
    telegram_bot_token: str = ""
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = "noreply@audioguide.uz"

    # Offline bundles
    bundle_max_bytes: int = 150 * 1024 * 1024

    # Guide requests
    request_response_hours: int = 24


settings = Settings()
