from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import AuditLog, Investigation, OrganizationMembership, UsageRecord, User
from app.security.deps import AuthContext, record_audit_log, require_roles

router = APIRouter(prefix="/admin", tags=["Administration"])


class UpdateRetentionRequest(BaseModel):
    retention_days: int = Field(ge=7, le=730)


@router.get("/overview")
async def admin_overview(
    ctx: AuthContext = Depends(require_roles("owner", "admin")),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    org_id = ctx.organization.id
    member_count = (
        await db.execute(
            select(func.count(OrganizationMembership.id)).where(
                OrganizationMembership.organization_id == org_id
            )
        )
    ).scalar() or 0
    inv_count = (
        await db.execute(
            select(func.count(Investigation.id)).where(
                Investigation.organization_id == org_id,
                Investigation.deleted_at.is_(None),
            )
        )
    ).scalar() or 0
    total_bytes = (
        await db.execute(
            select(func.coalesce(func.sum(UsageRecord.bytes_ingested), 0)).where(
                UsageRecord.organization_id == org_id
            )
        )
    ).scalar() or 0

    members = (
        await db.execute(
            select(User, OrganizationMembership.role, OrganizationMembership.created_at)
            .join(OrganizationMembership, OrganizationMembership.user_id == User.id)
            .where(OrganizationMembership.organization_id == org_id)
            .order_by(OrganizationMembership.created_at.asc())
        )
    ).all()

    logs = (
        await db.execute(
            select(AuditLog)
            .where(AuditLog.organization_id == org_id)
            .order_by(AuditLog.created_at.desc())
            .limit(40)
        )
    ).scalars().all()

    return {
        "organization": {
            "id": str(ctx.organization.id),
            "name": ctx.organization.name,
            "slug": ctx.organization.slug,
            "plan_tier": ctx.organization.plan_tier,
            "retention_days": ctx.organization.retention_days,
        },
        "stats": {
            "members_count": int(member_count),
            "active_investigations": int(inv_count),
            "total_bytes_ingested": int(total_bytes),
        },
        "members": [
            {
                "id": str(u.id),
                "email": u.email,
                "full_name": u.full_name,
                "role": role,
                "email_verified": u.email_verified,
                "is_active": u.is_active,
                "last_login_at": u.last_login_at.isoformat() if u.last_login_at else None,
                "joined_at": joined_at.isoformat(),
            }
            for u, role, joined_at in members
        ],
        "audit_logs": [
            {
                "id": str(log.id),
                "action": log.action,
                "resource_type": log.resource_type,
                "resource_id": log.resource_id,
                "ip_address": log.ip_address,
                "metadata": log.metadata_json,
                "created_at": log.created_at.isoformat(),
            }
            for log in logs
        ],
    }


@router.patch("/retention")
async def update_retention_policy(
    payload: UpdateRetentionRequest,
    request: Request,
    ctx: AuthContext = Depends(require_roles("owner", "admin")),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    previous = ctx.organization.retention_days
    ctx.organization.retention_days = payload.retention_days
    await record_audit_log(
        db,
        action="organization.retention_updated",
        resource_type="organization",
        resource_id=str(ctx.organization.id),
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        request=request,
        metadata={"previous_days": previous, "new_days": payload.retention_days},
    )
    await db.commit()
    return {"retention_days": ctx.organization.retention_days}
