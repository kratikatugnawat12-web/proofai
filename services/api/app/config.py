from __future__ import annotations

import secrets
from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_CONFIG_PATH = Path(__file__).resolve()
_ROOT_ENV = (
    _CONFIG_PATH.parents[3] / ".env"
    if len(_CONFIG_PATH.parents) > 3
    else _CONFIG_PATH.parents[-1] / ".env"
)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(_ROOT_ENV),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    # Core
    app_env: Literal["development", "test", "staging", "production"] = "development"
    app_name: str = "PROOFAI"
    api_host: str = "127.0.0.1"
    api_port: int = 8000
    web_origin: str = "http://localhost:3000"
    extra_allowed_origins: str = ""

    # Database
    database_url: str = "sqlite+aiosqlite:///./proofai_dev.db"
    sync_database_url: str = "sqlite:///./proofai_dev.db"
    test_database_url: str = "sqlite+aiosqlite:///:memory:"

    # Redis & Celery
    redis_url: str = "redis://127.0.0.1:6379/0"
    celery_broker_url: str = "redis://127.0.0.1:6379/1"
    celery_result_backend: str = "redis://127.0.0.1:6379/2"
    celery_task_always_eager: bool = True

    # Storage (S3 / MinIO / Cloudflare R2, PostgreSQL blob storage, or local filesystem)
    storage_backend: Literal["s3", "database", "local"] = "local"
    s3_endpoint_url: str = "http://127.0.0.1:9000"
    s3_public_endpoint_url: str = "http://127.0.0.1:9000"
    s3_access_key: str = ""
    s3_secret_key: str = ""
    s3_bucket: str = "proofai-evidence"
    s3_region: str = "us-east-1"
    local_storage_dir: str = "./storage_data"

    # Security & Auth
    jwt_secret: str = Field(default_factory=lambda: secrets.token_urlsafe(48))
    jwt_algorithm: str = "HS256"
    access_token_ttl_minutes: int = 30
    refresh_token_ttl_days: int = 14
    cookie_secure: bool = False
    cookie_samesite: Literal["lax", "strict", "none"] = "lax"
    cookie_domain: str = ""
    rate_limit_requests_per_minute: int = 120
    auth_rate_limit_per_minute: int = 20
    max_upload_mb_default: int = 100

    # Malware scanning
    clamav_enabled: bool = False
    clamav_host: str = "127.0.0.1"
    clamav_port: int = 3310

    # ML & Forensics (calibrated forensic ML active by default + optional neural weights / HF API)
    ml_allow_remote_download: bool = False
    ml_cache_dir: str = "./model_cache"
    hf_api_token: str = ""
    image_detector_model_id: str = "umm-maybe/AI-image-detector"
    video_frame_detector_model_id: str = "dima806/deepfake_vs_real_image_detection"
    audio_detector_model_id: str = "MelodyMachine/Deepfake-audio-detection-V2"
    whisper_model_size: str = "base"
    text_detector_model_id: str = "roberta-base-openai-detector"

    # Contextual verification external connectors (strictly opt-in via env vars)
    google_fact_check_api_key: str = ""
    tavily_api_key: str = ""
    brave_search_api_key: str = ""

    # Billing (Stripe-ready; never fake checkout)
    stripe_secret_key: str = ""
    stripe_webhook_secret: str = ""
    stripe_price_pro: str = ""
    stripe_price_business: str = ""
    stripe_price_enterprise: str = ""

    # Transactional Email (Gmail SMTP App Password / Custom SMTP / optional Resend)
    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_use_tls: bool = True
    smtp_use_ssl: bool = False
    smtp_username: str = ""
    smtp_password: str = ""
    email_from_name: str = "PROOFAI Forensics"
    email_from_address: str = ""
    email_reply_to: str = ""
    resend_api_key: str = ""

    @field_validator("jwt_secret")
    @classmethod
    def validate_jwt_secret(cls, value: str) -> str:
        if len(value) < 32:
            raise ValueError("JWT_SECRET must be at least 32 characters.")
        return value

    @property
    def allowed_origins(self) -> list[str]:
        def _normalize(origin: str) -> str:
            cleaned = origin.strip().rstrip("/")
            if not cleaned:
                return ""
            if cleaned.startswith(("http://", "https://")):
                return cleaned
            if "." not in cleaned and ":" not in cleaned:
                return f"https://{cleaned}.onrender.com"
            return f"https://{cleaned}"

        origins: list[str] = []
        primary = _normalize(self.web_origin)
        if primary:
            origins.append(primary)
        if self.extra_allowed_origins:
            for item in self.extra_allowed_origins.split(","):
                cleaned = _normalize(item)
                if cleaned and cleaned not in origins:
                    origins.append(cleaned)
        return origins

    @property
    def public_web_url(self) -> str:
        origins = self.allowed_origins
        return origins[0] if origins else "http://localhost:3000"

    @property
    def is_production(self) -> bool:
        return self.app_env == "production"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
