from __future__ import annotations

from dataclasses import asdict, dataclass
from typing import Any

from app.config import get_settings


@dataclass(frozen=True)
class PlanTierConfig:
    id: str
    name: str
    tagline: str
    monthly_price_usd: int | None  # None means Custom / Contact Sales
    annual_price_usd: int | None
    monthly_investigation_limit: int  # -1 for unlimited
    max_upload_mb: int
    retention_days: int
    api_access: bool
    contextual_verification: bool
    pdf_reports: bool
    team_seats: int  # -1 for unlimited
    highlighted: bool
    features: tuple[str, ...]
    stripe_price_env_attr: str | None = None

    def to_public_dict(self) -> dict[str, Any]:
        settings = get_settings()
        stripe_price_id = None
        if self.stripe_price_env_attr:
            stripe_price_id = getattr(settings, self.stripe_price_env_attr, "") or None
        data = asdict(self)
        data.pop("stripe_price_env_attr", None)
        data["features"] = list(self.features)
        data["checkout_configured"] = bool(settings.stripe_secret_key and stripe_price_id)
        return data


PLAN_TIERS: dict[str, PlanTierConfig] = {
    "FREE": PlanTierConfig(
        id="FREE",
        name="Free",
        tagline="For individual researchers and initial forensic triage.",
        monthly_price_usd=0,
        annual_price_usd=0,
        monthly_investigation_limit=25,
        max_upload_mb=50,
        retention_days=30,
        api_access=False,
        contextual_verification=True,
        pdf_reports=True,
        team_seats=1,
        highlighted=False,
        features=(
            "25 forensic investigations per month",
            "Up to 50 MB per uploaded file",
            "Image, audio, video, text & PDF pipelines",
            "C2PA provenance & metadata inspection",
            "Structured PDF & JSON evidence reports",
            "30-day artifact retention",
        ),
    ),
    "PRO": PlanTierConfig(
        id="PRO",
        name="Professional",
        tagline="For journalists, independent analysts, and OSINT practitioners.",
        monthly_price_usd=49,
        annual_price_usd=39,
        monthly_investigation_limit=250,
        max_upload_mb=200,
        retention_days=180,
        api_access=True,
        contextual_verification=True,
        pdf_reports=True,
        team_seats=3,
        highlighted=True,
        stripe_price_env_attr="stripe_price_pro",
        features=(
            "250 forensic investigations per month",
            "Up to 200 MB per uploaded file",
            "Full frame-level video & spectrogram forensics",
            "Contextual claim extraction & source linking",
            "REST API access & audit log export",
            "180-day configurable artifact retention",
        ),
    ),
    "BUSINESS": PlanTierConfig(
        id="BUSINESS",
        name="Business",
        tagline="For newsrooms, trust & safety teams, and corporate security.",
        monthly_price_usd=199,
        annual_price_usd=169,
        monthly_investigation_limit=2000,
        max_upload_mb=500,
        retention_days=365,
        api_access=True,
        contextual_verification=True,
        pdf_reports=True,
        team_seats=15,
        highlighted=False,
        stripe_price_env_attr="stripe_price_business",
        features=(
            "2,000 forensic investigations per month",
            "Up to 500 MB per uploaded file",
            "15 workspace seats with RBAC controls",
            "Priority background worker queues",
            "Organization-wide audit trail & retention policy",
            "Dedicated S3 / MinIO bucket isolation support",
        ),
    ),
    "ENTERPRISE": PlanTierConfig(
        id="ENTERPRISE",
        name="Enterprise",
        tagline="For financial institutions, intelligence agencies, and legal forensics.",
        monthly_price_usd=None,
        annual_price_usd=None,
        monthly_investigation_limit=-1,
        max_upload_mb=2048,
        retention_days=730,
        api_access=True,
        contextual_verification=True,
        pdf_reports=True,
        team_seats=-1,
        highlighted=False,
        stripe_price_env_attr="stripe_price_enterprise",
        features=(
            "Custom volume & dedicated GPU inference workers",
            "Self-hosted VPC / air-gapped Docker deployment",
            "Custom model registry & weights integration",
            "ClamAV & enterprise DLP pipeline hooks",
            "Custom data retention & legal hold controls",
            "Dedicated security architecture onboarding",
        ),
    ),
}


def get_plan_config(tier: str) -> PlanTierConfig:
    return PLAN_TIERS.get(tier.upper(), PLAN_TIERS["FREE"])


def list_public_plans() -> list[dict[str, Any]]:
    return [PLAN_TIERS[k].to_public_dict() for k in ("FREE", "PRO", "BUSINESS", "ENTERPRISE")]
