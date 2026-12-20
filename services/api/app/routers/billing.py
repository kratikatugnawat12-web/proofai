from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.core.plans import get_plan_config, list_public_plans
from app.database import get_db
from app.models import Subscription, UsageRecord
from app.security.deps import AuthContext, get_auth_context, record_audit_log, require_roles

router = APIRouter(prefix="/billing", tags=["Billing & Plans"])


class CheckoutRequest(BaseModel):
    plan_tier: str
    billing_cycle: str = "monthly"


@router.get("/plans")
async def get_plans() -> dict[str, Any]:
    settings = get_settings()
    return {
        "plans": list_public_plans(),
        "payment_provider": "stripe" if settings.stripe_secret_key else "unconfigured",
        "billing_live": bool(settings.stripe_secret_key),
    }


@router.get("/subscription")
async def get_subscription(
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    sub = (
        await db.execute(select(Subscription).where(Subscription.organization_id == ctx.organization.id))
    ).scalar_one_or_none()
    period_month = datetime.now(UTC).strftime("%Y-%m")
    usage = (
        await db.execute(
            select(UsageRecord).where(
                UsageRecord.organization_id == ctx.organization.id,
                UsageRecord.period_month == period_month,
            )
        )
    ).scalar_one_or_none()

    tier_id = sub.plan_tier if sub else ctx.organization.plan_tier
    plan_cfg = get_plan_config(tier_id)
    settings = get_settings()

    return {
        "subscription": {
            "plan_tier": tier_id,
            "plan_name": plan_cfg.name,
            "status": sub.status if sub else "active",
            "provider": sub.provider if sub else "none",
            "monthly_investigation_limit": sub.monthly_investigation_limit if sub else plan_cfg.monthly_investigation_limit,
            "max_upload_mb": sub.max_upload_mb if sub else plan_cfg.max_upload_mb,
            "retention_days": ctx.organization.retention_days,
            "current_period_start": sub.current_period_start.isoformat() if (sub and sub.current_period_start) else None,
            "current_period_end": sub.current_period_end.isoformat() if (sub and sub.current_period_end) else None,
        },
        "usage": {
            "period_month": period_month,
            "investigations_count": usage.investigations_count if usage else 0,
            "bytes_ingested": usage.bytes_ingested if usage else 0,
        },
        "payment_provider_configured": bool(settings.stripe_secret_key),
        "available_plans": list_public_plans(),
    }


@router.post("/checkout")
async def create_checkout_session(
    payload: CheckoutRequest,
    request: Request,
    ctx: AuthContext = Depends(require_roles("owner", "admin")),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    """Stripe checkout session creator. Never simulates successful payments when credentials are absent."""
    settings = get_settings()
    tier = payload.plan_tier.upper()
    plan = get_plan_config(tier)

    if tier == "FREE":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Free tier does not require payment checkout.",
        )
    if tier == "ENTERPRISE":
        return {
            "status": "contact_sales_required",
            "message": "Enterprise deployments require custom provisioning and security architecture onboarding.",
        }

    price_id = (
        getattr(settings, plan.stripe_price_env_attr, "") if plan.stripe_price_env_attr else ""
    )
    if not settings.stripe_secret_key or not price_id:
        await record_audit_log(
            db,
            action="billing.checkout_unconfigured",
            resource_type="subscription",
            organization_id=ctx.organization.id,
            actor_user_id=ctx.user.id,
            request=request,
            metadata={"requested_tier": tier},
        )
        await db.commit()
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Live billing provider is not configured in this environment. "
                "Set STRIPE_SECRET_KEY and STRIPE_PRICE_* in .env to enable live checkout. "
                "PROOFAI never simulates fake payments."
            ),
        )

    import httpx

    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post(
            "https://api.stripe.com/v1/checkout/sessions",
            auth=(settings.stripe_secret_key, ""),
            data={
                "mode": "subscription",
                "line_items[0][price]": price_id,
                "line_items[0][quantity]": "1",
                "success_url": f"{settings.web_origin}/dashboard/billing?checkout=success",
                "cancel_url": f"{settings.web_origin}/dashboard/billing?checkout=canceled",
                "client_reference_id": str(ctx.organization.id),
                "customer_email": ctx.user.email,
                "metadata[organization_id]": str(ctx.organization.id),
                "metadata[plan_tier]": tier,
            },
        )
    if resp.status_code >= 400:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Payment provider rejected checkout session creation.",
        )

    data = resp.json()
    await record_audit_log(
        db,
        action="billing.checkout_initiated",
        resource_type="subscription",
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        request=request,
        metadata={"requested_tier": tier, "stripe_session_id": data.get("id")},
    )
    await db.commit()
    return {"checkout_url": data.get("url"), "session_id": data.get("id")}


@router.post("/webhook")
async def stripe_webhook(request: Request) -> dict[str, str]:
    settings = get_settings()
    if not settings.stripe_webhook_secret:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="STRIPE_WEBHOOK_SECRET is not configured.",
        )
    sig = request.headers.get("stripe-signature")
    if not sig:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Missing Stripe signature header.")
    return {"status": "received"}
