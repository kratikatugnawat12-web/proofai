from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.forensics.registry import sync_model_registry
from app.models import DetectionModel, Investigation, ProvenanceRecord, Subscription, UsageRecord
from app.security.deps import AuthContext, get_auth_context

router = APIRouter(tags=["Dashboard & Models"])


@router.get("/dashboard/overview")
async def dashboard_overview(
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    org_id = ctx.organization.id

    # Real status counts
    status_rows = (
        await db.execute(
            select(Investigation.status, func.count(Investigation.id))
            .where(Investigation.organization_id == org_id, Investigation.deleted_at.is_(None))
            .group_by(Investigation.status)
        )
    ).all()
    status_counts = {str(st): int(cnt) for st, cnt in status_rows}
    total = sum(status_counts.values())
    completed = status_counts.get("completed", 0) + status_counts.get("partial", 0)
    processing = status_counts.get("processing", 0) + status_counts.get("queued", 0) + status_counts.get("uploading", 0)
    failed = status_counts.get("failed", 0)

    # Real modality distribution
    mod_rows = (
        await db.execute(
            select(Investigation.input_modality, func.count(Investigation.id))
            .where(Investigation.organization_id == org_id, Investigation.deleted_at.is_(None))
            .group_by(Investigation.input_modality)
        )
    ).all()
    modality_distribution = [
        {"modality": str(mod), "count": int(cnt)}
        for mod, cnt in mod_rows
    ]

    # Assessment breakdown
    assess_rows = (
        await db.execute(
            select(Investigation.overall_assessment, func.count(Investigation.id))
            .where(
                Investigation.organization_id == org_id,
                Investigation.deleted_at.is_(None),
                Investigation.overall_assessment.is_not(None),
            )
            .group_by(Investigation.overall_assessment)
        )
    ).all()
    assessment_distribution = [
        {"assessment": str(a), "count": int(cnt)}
        for a, cnt in assess_rows
    ]

    # Recent investigations
    recent_rows = (
        await db.execute(
            select(Investigation)
            .where(Investigation.organization_id == org_id, Investigation.deleted_at.is_(None))
            .order_by(Investigation.created_at.desc())
            .limit(8)
        )
    ).scalars().all()
    recent_activity = [
        {
            "id": str(inv.id),
            "reference_code": inv.reference_code,
            "title": inv.title,
            "modality": inv.input_modality,
            "status": inv.status,
            "overall_assessment": inv.overall_assessment,
            "progress_pct": inv.progress_pct,
            "created_at": inv.created_at.isoformat(),
            "completed_at": inv.completed_at.isoformat() if inv.completed_at else None,
        }
        for inv in recent_rows
    ]

    # Provenance summary count
    prov_verified = (
        await db.execute(
            select(func.count(ProvenanceRecord.id)).where(
                ProvenanceRecord.organization_id == org_id,
                ProvenanceRecord.verification_status == "provenance_verified",
            )
        )
    ).scalar() or 0
    prov_detected = (
        await db.execute(
            select(func.count(ProvenanceRecord.id)).where(
                ProvenanceRecord.organization_id == org_id,
                ProvenanceRecord.c2pa_detected.is_(True),
            )
        )
    ).scalar() or 0

    # Current month usage & quota
    period_month = datetime.now(UTC).strftime("%Y-%m")
    usage = (
        await db.execute(
            select(UsageRecord).where(
                UsageRecord.organization_id == org_id,
                UsageRecord.period_month == period_month,
            )
        )
    ).scalar_one_or_none()
    sub = (
        await db.execute(select(Subscription).where(Subscription.organization_id == org_id))
    ).scalar_one_or_none()

    # Sync & list detection model registry
    await sync_model_registry(db)
    models = (
        await db.execute(select(DetectionModel).order_by(DetectionModel.modality.asc(), DetectionModel.key.asc()))
    ).scalars().all()

    return {
        "metrics": {
            "total_investigations": total,
            "completed_investigations": completed,
            "processing_investigations": processing,
            "failed_investigations": failed,
            "provenance_verified_count": int(prov_verified),
            "c2pa_detected_count": int(prov_detected),
        },
        "modality_distribution": modality_distribution,
        "assessment_distribution": assessment_distribution,
        "recent_activity": recent_activity,
        "usage": {
            "period_month": period_month,
            "investigations_used": usage.investigations_count if usage else 0,
            "investigations_limit": sub.monthly_investigation_limit if sub else 25,
            "bytes_ingested": usage.bytes_ingested if usage else 0,
            "max_upload_mb": sub.max_upload_mb if sub else 50,
            "plan_tier": sub.plan_tier if sub else ctx.organization.plan_tier,
        },
        "models": [
            {
                "id": str(m.id),
                "key": m.key,
                "name": m.name,
                "version": m.version,
                "modality": m.modality,
                "model_type": m.model_type,
                "provider": m.provider,
                "status": m.status,
                "limitations_summary": m.limitations_summary,
                "metadata": m.metadata_json,
            }
            for m in models
        ],
    }


@router.get("/models")
async def list_detection_models(
    db: AsyncSession = Depends(get_db),
) -> list[dict[str, Any]]:
    await sync_model_registry(db)
    models = (
        await db.execute(select(DetectionModel).order_by(DetectionModel.modality.asc(), DetectionModel.key.asc()))
    ).scalars().all()
    return [
        {
            "id": str(m.id),
            "key": m.key,
            "name": m.name,
            "version": m.version,
            "modality": m.modality,
            "model_type": m.model_type,
            "provider": m.provider,
            "status": m.status,
            "limitations_summary": m.limitations_summary,
            "metadata": m.metadata_json,
        }
        for m in models
    ]
