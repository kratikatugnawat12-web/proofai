from __future__ import annotations

import secrets
import uuid
from datetime import UTC, datetime
from typing import Any
from urllib.parse import urlparse

from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    File,
    Form,
    HTTPException,
    Query,
    Request,
    Response,
    UploadFile,
    status,
)
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import asc, desc, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import get_settings
from app.database import get_db
from app.models import (
    AnalysisJob,
    AnalysisResult,
    EvidenceItem,
    ExtractedClaim,
    Investigation,
    ProvenanceRecord,
    Report,
    SourceReference,
    Subscription,
    UploadedFile,
    UsageRecord,
)
from app.security.deps import AuthContext, get_auth_context, record_audit_log
from app.services.email import EmailAttachment, get_email_configuration_status, send_email
from app.services.email_templates import render_investigation_report_email
from app.services.file_validation import validate_uploaded_file
from app.services.pipeline_runner import execute_investigation_pipeline
from app.services.reporting import (
    build_report_snapshot,
    render_forensic_pdf,
    serialize_report_json,
)
from app.services.storage import get_storage

router = APIRouter(tags=["Investigations & Reports"])


def _utcnow() -> datetime:
    return datetime.now(UTC)


def _generate_ref_code() -> str:
    year = _utcnow().year
    return f"PRF-{year}-{secrets.token_hex(3).upper()}"


async def _check_and_increment_quota(
    db: AsyncSession,
    org_id: uuid.UUID,
    bytes_added: int,
) -> int:
    """Enforce monthly investigation quota and return allowed max_upload_mb."""
    sub = (
        await db.execute(select(Subscription).where(Subscription.organization_id == org_id))
    ).scalar_one_or_none()
    limit = sub.monthly_investigation_limit if sub else 25
    max_upload_mb = sub.max_upload_mb if sub else get_settings().max_upload_mb_default

    period_month = _utcnow().strftime("%Y-%m")
    usage = (
        await db.execute(
            select(UsageRecord).where(
                UsageRecord.organization_id == org_id,
                UsageRecord.period_month == period_month,
            )
        )
    ).scalar_one_or_none()
    if not usage:
        usage = UsageRecord(
            organization_id=org_id,
            period_month=period_month,
            investigations_count=0,
            bytes_ingested=0,
        )
        db.add(usage)
        await db.flush()

    if limit != -1 and usage.investigations_count >= limit:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail=(
                f"Monthly investigation quota ({limit}) reached for {period_month}. "
                "Upgrade your subscription tier to increase monthly capacity."
            ),
        )

    usage.investigations_count += 1
    usage.bytes_ingested += max(0, bytes_added)
    return max_upload_mb


class TextInvestigationRequest(BaseModel):
    title: str = Field(min_length=2, max_length=240)
    text_content: str = Field(min_length=15, max_length=200_000)
    description: str | None = Field(default=None, max_length=2000)


class AddClaimSourceRequest(BaseModel):
    title: str = Field(min_length=2, max_length=300)
    url: str = Field(min_length=8, max_length=1024)
    publisher: str | None = Field(default=None, max_length=200)
    stance: str = Field(default="contextual")  # supporting | contradicting | contextual | unclassified
    excerpt: str | None = Field(default=None, max_length=1000)
    credibility_notes: str | None = Field(default=None, max_length=1000)


@router.post("/investigations", status_code=status.HTTP_201_CREATED)
async def create_file_investigation(
    request: Request,
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    title: str | None = Form(default=None),
    description: str | None = Form(default=None),
    run_sync: bool = Form(default=True),
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    raw_bytes = await file.read()
    sub = (
        await db.execute(select(Subscription).where(Subscription.organization_id == ctx.organization.id))
    ).scalar_one_or_none()
    max_mb = sub.max_upload_mb if sub else get_settings().max_upload_mb_default

    try:
        validated = validate_uploaded_file(
            filename=file.filename or "upload.bin",
            data=raw_bytes,
            max_upload_mb=max_mb,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    await _check_and_increment_quota(db, ctx.organization.id, validated.file_size_bytes)

    inv_id = uuid.uuid4()
    storage_key = f"uploads/{ctx.organization.id}/{inv_id}/{uuid.uuid4().hex}{validated.declared_extension}"
    storage = get_storage()
    storage.put_bytes(storage_key, raw_bytes, content_type=validated.detected_mime_type)

    inv = Investigation(
        id=inv_id,
        reference_code=_generate_ref_code(),
        organization_id=ctx.organization.id,
        workspace_id=ctx.workspace.id,
        created_by_user_id=ctx.user.id,
        title=(title or validated.original_filename).strip()[:240],
        description=description.strip() if description else None,
        input_modality=validated.modality,
        status="queued",
        progress_pct=5,
        current_stage="Uploaded & validated",
    )
    db.add(inv)
    await db.flush()

    up_file = UploadedFile(
        organization_id=ctx.organization.id,
        investigation_id=inv.id,
        original_filename=validated.original_filename,
        sanitized_filename=validated.sanitized_filename,
        detected_mime_type=validated.detected_mime_type,
        declared_extension=validated.declared_extension,
        file_size_bytes=validated.file_size_bytes,
        sha256_hash=validated.sha256_hash,
        sha512_hash=validated.sha512_hash,
        storage_bucket=get_settings().s3_bucket,
        storage_key=storage_key,
        malware_scan_status=validated.malware_scan_status,
        malware_scan_detail=validated.malware_scan_detail,
    )
    db.add(up_file)

    await record_audit_log(
        db,
        action="investigation.created",
        resource_type="investigation",
        resource_id=str(inv.id),
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        request=request,
        metadata={
            "modality": validated.modality,
            "mime": validated.detected_mime_type,
            "sha256": validated.sha256_hash,
            "size_bytes": validated.file_size_bytes,
        },
    )
    await db.commit()

    settings = get_settings()
    if run_sync or settings.celery_task_always_eager:
        await execute_investigation_pipeline(inv.id, db=db)
        await db.refresh(inv)
    else:
        background_tasks.add_task(execute_investigation_pipeline, inv.id)

    return {
        "id": str(inv.id),
        "reference_code": inv.reference_code,
        "title": inv.title,
        "modality": inv.input_modality,
        "status": inv.status,
        "progress_pct": inv.progress_pct,
        "overall_assessment": inv.overall_assessment,
        "sha256_hash": validated.sha256_hash,
    }


@router.post("/investigations/text", status_code=status.HTTP_201_CREATED)
async def create_text_investigation(
    payload: TextInvestigationRequest,
    request: Request,
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    raw_bytes = payload.text_content.encode("utf-8")
    validated = validate_uploaded_file(
        filename="submitted_text.txt",
        data=raw_bytes,
        max_upload_mb=10,
    )
    await _check_and_increment_quota(db, ctx.organization.id, validated.file_size_bytes)

    inv_id = uuid.uuid4()
    storage_key = f"uploads/{ctx.organization.id}/{inv_id}/{uuid.uuid4().hex}.txt"
    get_storage().put_bytes(storage_key, raw_bytes, content_type="text/plain")

    inv = Investigation(
        id=inv_id,
        reference_code=_generate_ref_code(),
        organization_id=ctx.organization.id,
        workspace_id=ctx.workspace.id,
        created_by_user_id=ctx.user.id,
        title=payload.title.strip(),
        description=payload.description.strip() if payload.description else None,
        input_modality="text",
        status="queued",
        progress_pct=5,
        current_stage="Text submitted",
    )
    db.add(inv)
    await db.flush()

    db.add(
        UploadedFile(
            organization_id=ctx.organization.id,
            investigation_id=inv.id,
            original_filename="submitted_text.txt",
            sanitized_filename="submitted_text.txt",
            detected_mime_type="text/plain",
            declared_extension=".txt",
            file_size_bytes=validated.file_size_bytes,
            sha256_hash=validated.sha256_hash,
            sha512_hash=validated.sha512_hash,
            storage_bucket=get_settings().s3_bucket,
            storage_key=storage_key,
            malware_scan_status=validated.malware_scan_status,
            malware_scan_detail=validated.malware_scan_detail,
        )
    )
    await record_audit_log(
        db,
        action="investigation.created_text",
        resource_type="investigation",
        resource_id=str(inv.id),
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        request=request,
        metadata={"chars": len(payload.text_content)},
    )
    await db.commit()

    await execute_investigation_pipeline(inv.id, db=db, raw_text_override=payload.text_content)
    await db.refresh(inv)
    return {
        "id": str(inv.id),
        "reference_code": inv.reference_code,
        "title": inv.title,
        "modality": inv.input_modality,
        "status": inv.status,
        "progress_pct": inv.progress_pct,
        "overall_assessment": inv.overall_assessment,
    }


@router.get("/investigations")
async def list_investigations(
    q: str | None = Query(default=None, max_length=200),
    modality: str | None = Query(default=None),
    status_filter: str | None = Query(default=None, alias="status"),
    assessment: str | None = Query(default=None),
    sort_by: str = Query(default="created_at"),
    sort_dir: str = Query(default="desc"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    filters = [
        Investigation.organization_id == ctx.organization.id,
        Investigation.deleted_at.is_(None),
    ]
    if q:
        like = f"%{q.strip()}%"
        filters.append(
            or_(
                Investigation.title.ilike(like),
                Investigation.reference_code.ilike(like),
                Investigation.description.ilike(like),
            )
        )
    if modality and modality != "all":
        filters.append(Investigation.input_modality == modality.lower())
    if status_filter and status_filter != "all":
        filters.append(Investigation.status == status_filter.lower())
    if assessment and assessment != "all":
        filters.append(Investigation.overall_assessment == assessment.lower())

    total = (
        await db.execute(select(func.count(Investigation.id)).where(*filters))
    ).scalar() or 0

    sort_col_map = {
        "created_at": Investigation.created_at,
        "title": Investigation.title,
        "status": Investigation.status,
        "modality": Investigation.input_modality,
    }
    sort_col = sort_col_map.get(sort_by, Investigation.created_at)
    order_expr = asc(sort_col) if sort_dir.lower() == "asc" else desc(sort_col)

    rows = (
        await db.execute(
            select(Investigation)
            .options(selectinload(Investigation.files))
            .where(*filters)
            .order_by(order_expr)
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).scalars().all()

    items = []
    for inv in rows:
        f = inv.files[0] if inv.files else None
        items.append(
            {
                "id": str(inv.id),
                "reference_code": inv.reference_code,
                "title": inv.title,
                "description": inv.description,
                "modality": inv.input_modality,
                "status": inv.status,
                "progress_pct": inv.progress_pct,
                "current_stage": inv.current_stage,
                "overall_assessment": inv.overall_assessment,
                "summary_verdict_note": inv.summary_verdict_note,
                "created_at": inv.created_at.isoformat(),
                "completed_at": inv.completed_at.isoformat() if inv.completed_at else None,
                "file": (
                    {
                        "original_filename": f.original_filename,
                        "detected_mime_type": f.detected_mime_type,
                        "file_size_bytes": f.file_size_bytes,
                        "sha256_hash": f.sha256_hash,
                    }
                    if f
                    else None
                ),
            }
        )

    return {
        "items": items,
        "total": int(total),
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (int(total) + page_size - 1) // page_size),
    }


async def _load_owned_investigation(
    db: AsyncSession,
    investigation_id: uuid.UUID,
    org_id: uuid.UUID,
) -> Investigation:
    inv = (
        await db.execute(
            select(Investigation)
            .options(selectinload(Investigation.files))
            .where(
                Investigation.id == investigation_id,
                Investigation.organization_id == org_id,
                Investigation.deleted_at.is_(None),
            )
        )
    ).scalar_one_or_none()
    if not inv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Investigation not found.")
    return inv


@router.get("/investigations/{investigation_id}")
async def get_investigation_detail(
    investigation_id: uuid.UUID,
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    inv = await _load_owned_investigation(db, investigation_id, ctx.organization.id)

    jobs = (
        await db.execute(
            select(AnalysisJob)
            .where(AnalysisJob.investigation_id == inv.id)
            .order_by(AnalysisJob.created_at.asc())
        )
    ).scalars().all()

    results = (
        await db.execute(
            select(AnalysisResult)
            .where(AnalysisResult.investigation_id == inv.id)
            .order_by(AnalysisResult.analyzed_at.asc())
        )
    ).scalars().all()

    evidence_items = (
        await db.execute(
            select(EvidenceItem)
            .where(EvidenceItem.investigation_id == inv.id)
            .order_by(EvidenceItem.created_at.asc())
        )
    ).scalars().all()

    provenance = (
        await db.execute(
            select(ProvenanceRecord).where(ProvenanceRecord.investigation_id == inv.id)
        )
    ).scalars().first()

    claims = (
        await db.execute(
            select(ExtractedClaim)
            .options(selectinload(ExtractedClaim.sources))
            .where(ExtractedClaim.investigation_id == inv.id)
            .order_by(ExtractedClaim.created_at.asc())
        )
    ).scalars().all()

    unlinked_sources = (
        await db.execute(
            select(SourceReference).where(
                SourceReference.investigation_id == inv.id,
                SourceReference.claim_id.is_(None),
            )
        )
    ).scalars().all()

    reports = (
        await db.execute(
            select(Report)
            .where(Report.investigation_id == inv.id)
            .order_by(Report.created_at.desc())
        )
    ).scalars().all()

    f = inv.files[0] if inv.files else None
    return {
        "id": str(inv.id),
        "reference_code": inv.reference_code,
        "title": inv.title,
        "description": inv.description,
        "modality": inv.input_modality,
        "status": inv.status,
        "progress_pct": inv.progress_pct,
        "current_stage": inv.current_stage,
        "overall_assessment": inv.overall_assessment,
        "summary_verdict_note": inv.summary_verdict_note,
        "evidence_summary": inv.evidence_summary_json,
        "error_message": inv.error_message,
        "created_at": inv.created_at.isoformat(),
        "started_at": inv.started_at.isoformat() if inv.started_at else None,
        "completed_at": inv.completed_at.isoformat() if inv.completed_at else None,
        "file": (
            {
                "id": str(f.id),
                "original_filename": f.original_filename,
                "sanitized_filename": f.sanitized_filename,
                "detected_mime_type": f.detected_mime_type,
                "declared_extension": f.declared_extension,
                "file_size_bytes": f.file_size_bytes,
                "sha256_hash": f.sha256_hash,
                "sha512_hash": f.sha512_hash,
                "malware_scan_status": f.malware_scan_status,
                "malware_scan_detail": f.malware_scan_detail,
            }
            if f
            else None
        ),
        "jobs": [
            {
                "id": str(j.id),
                "stage_name": j.stage_name,
                "status": j.status,
                "duration_ms": j.duration_ms,
                "error_message": j.error_message,
                "started_at": j.started_at.isoformat() if j.started_at else None,
                "completed_at": j.completed_at.isoformat() if j.completed_at else None,
            }
            for j in jobs
        ],
        "analysis_results": [
            {
                "id": str(r.id),
                "module_name": r.module_name,
                "model_name": r.model_name,
                "model_version": r.model_version,
                "execution_status": r.execution_status,
                "prediction_label": r.prediction_label,
                "confidence_score": r.confidence_score,
                "confidence_band": r.confidence_band,
                "observations": r.observations_json,
                "artifacts": r.artifacts_json,
                "technical_explanation": r.technical_explanation,
                "limitations": r.limitations_json,
                "duration_ms": r.duration_ms,
                "analyzed_at": r.analyzed_at.isoformat(),
            }
            for r in results
        ],
        "evidence_items": [
            {
                "id": str(ev.id),
                "category": ev.category,
                "severity": ev.severity,
                "title": ev.title,
                "detail": ev.detail,
                "metric_value": ev.metric_value,
                "location": ev.location_json,
            }
            for ev in evidence_items
        ],
        "provenance": (
            {
                "c2pa_detected": provenance.c2pa_detected,
                "verification_status": provenance.verification_status,
                "signature_valid": provenance.signature_valid,
                "claim_generator": provenance.claim_generator,
                "issuer": provenance.issuer,
                "signing_time": provenance.signing_time,
                "actions": provenance.actions_json,
                "assertions": provenance.assertions_json,
                "limitations_note": provenance.limitations_note,
            }
            if provenance
            else None
        ),
        "claims": [
            {
                "id": str(c.id),
                "claim_text": c.claim_text,
                "context_snippet": c.context_snippet,
                "verification_status": c.verification_status,
                "rationale": c.rationale,
                "sources": [
                    {
                        "id": str(s.id),
                        "title": s.title,
                        "url": s.url,
                        "domain": s.domain,
                        "publisher": s.publisher,
                        "stance": s.stance,
                        "credibility_notes": s.credibility_notes,
                        "excerpt": s.excerpt,
                        "retrieval_method": s.retrieval_method,
                    }
                    for s in c.sources
                ],
            }
            for c in claims
        ],
        "citations": [
            {
                "id": str(s.id),
                "title": s.title,
                "url": s.url,
                "domain": s.domain,
                "stance": s.stance,
            }
            for s in unlinked_sources
        ],
        "reports": [
            {
                "id": str(rep.id),
                "format": rep.format,
                "report_version": rep.report_version,
                "sha256_hash": rep.sha256_hash,
                "created_at": rep.created_at.isoformat(),
            }
            for rep in reports
        ],
    }


@router.get("/investigations/{investigation_id}/media")
async def get_original_media(
    investigation_id: uuid.UUID,
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> Response:
    """Serve uploaded file privately with strict tenant check & safe Content-Disposition."""
    inv = await _load_owned_investigation(db, investigation_id, ctx.organization.id)
    if not inv.files:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No file associated.")
    f = inv.files[0]
    storage = get_storage()
    try:
        data = storage.get_bytes(f.storage_key)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File missing from storage.") from exc

    return Response(
        content=data,
        media_type=f.detected_mime_type,
        headers={
            "X-Content-Type-Options": "nosniff",
            "Content-Disposition": f'inline; filename="{f.sanitized_filename}"',
        },
    )


@router.get("/investigations/{investigation_id}/artifacts/{artifact_name}")
async def get_forensic_artifact(
    investigation_id: uuid.UUID,
    artifact_name: str,
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> Response:
    """Serve generated forensic visualizations (ELA heatmaps, FFT spectra, spectrograms, keyframes)."""
    inv = await _load_owned_investigation(db, investigation_id, ctx.organization.id)
    if "/" in artifact_name or "\\" in artifact_name or ".." in artifact_name:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid artifact name.")
    storage_key = f"artifacts/{inv.organization_id}/{inv.id}/{artifact_name}"
    storage = get_storage()
    try:
        data = storage.get_bytes(storage_key)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Artifact not found.") from exc
    return Response(content=data, media_type="image/png")


@router.post("/investigations/{investigation_id}/claims/{claim_id}/sources", status_code=status.HTTP_201_CREATED)
async def add_analyst_source_to_claim(
    investigation_id: uuid.UUID,
    claim_id: uuid.UUID,
    payload: AddClaimSourceRequest,
    request: Request,
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    inv = await _load_owned_investigation(db, investigation_id, ctx.organization.id)
    claim = (
        await db.execute(
            select(ExtractedClaim)
            .options(selectinload(ExtractedClaim.sources))
            .where(
                ExtractedClaim.id == claim_id,
                ExtractedClaim.investigation_id == inv.id,
                ExtractedClaim.organization_id == ctx.organization.id,
            )
        )
    ).scalar_one_or_none()
    if not claim:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Claim not found.")

    parsed = urlparse(payload.url.strip())
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Valid http(s) URL is required.")

    stance = payload.stance.lower()
    if stance not in ("supporting", "contradicting", "contextual", "unclassified"):
        stance = "contextual"

    src = SourceReference(
        organization_id=ctx.organization.id,
        investigation_id=inv.id,
        claim_id=claim.id,
        title=payload.title.strip(),
        url=payload.url.strip(),
        domain=parsed.netloc.lower(),
        publisher=(payload.publisher or parsed.netloc).strip(),
        stance=stance,
        excerpt=payload.excerpt.strip() if payload.excerpt else None,
        credibility_notes=payload.credibility_notes.strip() if payload.credibility_notes else "Linked by authenticated analyst.",
        retrieval_method="analyst_submitted",
    )
    db.add(src)
    await db.flush()

    # Recompute claim verification status strictly from linked sources
    all_sources = list(claim.sources) + [src]
    sup = sum(1 for s in all_sources if s.stance == "supporting")
    con = sum(1 for s in all_sources if s.stance == "contradicting")
    if sup > 0 and con > 0:
        claim.verification_status = "disputed"
        claim.rationale = f"Linked {sup} supporting and {con} contradicting source(s)."
    elif con > 0:
        claim.verification_status = "contradicted"
        claim.rationale = f"Contradicted by {con} linked source(s)."
    elif sup > 0:
        claim.verification_status = "supported"
        claim.rationale = f"Corroborated by {sup} linked source(s)."
    else:
        claim.verification_status = "insufficient_evidence"
        claim.rationale = f"Attached {len(all_sources)} contextual reference(s)."

    await record_audit_log(
        db,
        action="claim.source_added",
        resource_type="extracted_claim",
        resource_id=str(claim.id),
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        request=request,
        metadata={"url": src.url, "stance": src.stance},
    )
    await db.commit()
    return {
        "id": str(src.id),
        "claim_status": claim.verification_status,
        "title": src.title,
        "url": src.url,
        "stance": src.stance,
    }


@router.post("/investigations/{investigation_id}/reports", status_code=status.HTTP_201_CREATED)
async def generate_report(
    investigation_id: uuid.UUID,
    request: Request,
    format: str = Query(default="pdf", pattern="^(pdf|json)$"),
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    inv = await _load_owned_investigation(db, investigation_id, ctx.organization.id)

    results = (
        await db.execute(select(AnalysisResult).where(AnalysisResult.investigation_id == inv.id))
    ).scalars().all()
    ev_items = (
        await db.execute(select(EvidenceItem).where(EvidenceItem.investigation_id == inv.id))
    ).scalars().all()
    prov = (
        await db.execute(select(ProvenanceRecord).where(ProvenanceRecord.investigation_id == inv.id))
    ).scalars().first()
    claims = (
        await db.execute(
            select(ExtractedClaim)
            .options(selectinload(ExtractedClaim.sources))
            .where(ExtractedClaim.investigation_id == inv.id)
        )
    ).scalars().all()

    snapshot = build_report_snapshot(
        investigation=inv,
        uploaded_file=inv.files[0] if inv.files else None,
        analysis_results=list(results),
        evidence_items=list(ev_items),
        provenance_record=prov,
        claims=list(claims),
    )

    if format == "pdf":
        blob, sha256_hex = render_forensic_pdf(snapshot)
        content_type = "application/pdf"
        ext = "pdf"
    else:
        blob, sha256_hex = serialize_report_json(snapshot)
        content_type = "application/json"
        ext = "json"

    existing_count = (
        await db.execute(select(func.count(Report.id)).where(Report.investigation_id == inv.id))
    ).scalar() or 0
    report_id = uuid.uuid4()
    storage_key = f"reports/{inv.organization_id}/{inv.id}/{report_id}.{ext}"
    get_storage().put_bytes(storage_key, blob, content_type=content_type)

    rep = Report(
        id=report_id,
        organization_id=ctx.organization.id,
        investigation_id=inv.id,
        generated_by_user_id=ctx.user.id,
        report_version=int(existing_count) + 1,
        format=format,
        storage_key=storage_key,
        sha256_hash=sha256_hex,
        snapshot_json=snapshot,
    )
    db.add(rep)
    await record_audit_log(
        db,
        action="report.generated",
        resource_type="report",
        resource_id=str(rep.id),
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        request=request,
        metadata={"investigation_id": str(inv.id), "format": format},
    )
    await db.commit()

    return {
        "id": str(rep.id),
        "investigation_id": str(inv.id),
        "format": rep.format,
        "report_version": rep.report_version,
        "sha256_hash": rep.sha256_hash,
        "created_at": rep.created_at.isoformat(),
        "download_url": f"/api/v1/reports/{rep.id}/download",
    }


class EmailReportRequest(BaseModel):
    recipient_email: EmailStr
    analyst_note: str | None = Field(default=None, max_length=1000)


@router.post("/investigations/{investigation_id}/email-report")
async def email_investigation_report(
    investigation_id: uuid.UUID,
    payload: EmailReportRequest,
    request: Request,
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, Any]:
    """Generate/attach the SHA-256 hashed forensic PDF dossier and email it professionally via Gmail/SMTP."""
    inv = await _load_owned_investigation(db, investigation_id, ctx.organization.id)
    email_cfg = get_email_configuration_status()
    if not email_cfg["configured"]:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Gmail/SMTP delivery is not configured yet. Set SMTP_USERNAME (your Gmail address) and "
                "SMTP_PASSWORD (16-character Google App Password) in your backend environment variables."
            ),
        )

    results = (
        await db.execute(select(AnalysisResult).where(AnalysisResult.investigation_id == inv.id))
    ).scalars().all()
    ev_items = (
        await db.execute(select(EvidenceItem).where(EvidenceItem.investigation_id == inv.id))
    ).scalars().all()
    prov = (
        await db.execute(select(ProvenanceRecord).where(ProvenanceRecord.investigation_id == inv.id))
    ).scalars().first()
    claims = (
        await db.execute(
            select(ExtractedClaim)
            .options(selectinload(ExtractedClaim.sources))
            .where(ExtractedClaim.investigation_id == inv.id)
        )
    ).scalars().all()

    storage = get_storage()
    latest_pdf = (
        await db.execute(
            select(Report)
            .where(Report.investigation_id == inv.id, Report.format == "pdf")
            .order_by(Report.created_at.desc())
            .limit(1)
        )
    ).scalar_one_or_none()

    pdf_blob: bytes | None = None
    rep = latest_pdf
    if rep is not None:
        try:
            pdf_blob = storage.get_bytes(rep.storage_key)
        except FileNotFoundError:
            pdf_blob = None

    if pdf_blob is None or rep is None:
        snapshot = build_report_snapshot(
            investigation=inv,
            uploaded_file=inv.files[0] if inv.files else None,
            analysis_results=list(results),
            evidence_items=list(ev_items),
            provenance_record=prov,
            claims=list(claims),
        )
        pdf_blob, sha256_hex = render_forensic_pdf(snapshot)
        existing_count = (
            await db.execute(select(func.count(Report.id)).where(Report.investigation_id == inv.id))
        ).scalar() or 0
        report_id = uuid.uuid4()
        storage_key = f"reports/{inv.organization_id}/{inv.id}/{report_id}.pdf"
        storage.put_bytes(storage_key, pdf_blob, content_type="application/pdf")
        rep = Report(
            id=report_id,
            organization_id=ctx.organization.id,
            investigation_id=inv.id,
            generated_by_user_id=ctx.user.id,
            report_version=int(existing_count) + 1,
            format="pdf",
            storage_key=storage_key,
            sha256_hash=sha256_hex,
            snapshot_json=snapshot,
        )
        db.add(rep)
        await db.flush()

    ev_summary = inv.evidence_summary_json or {}
    overall_label = str(ev_summary.get("assessment_label") or (inv.overall_assessment or "Authenticity Unverified").replace("_", " ").title())
    assessment_tone = str(ev_summary.get("assessment_tone") or "neutral")
    confidence_band = str(ev_summary.get("confidence_band") or "low")
    key_findings = [
        f"{ev.title} ({ev.metric_value})" if ev.metric_value else ev.title
        for ev in ev_items[:6]
    ]
    if not key_findings and isinstance(ev_summary.get("reasoning"), list):
        key_findings = [str(r) for r in ev_summary["reasoning"][:6]]

    uploaded = inv.files[0] if inv.files else None
    settings = get_settings()
    investigation_url = f"{settings.public_web_url}/dashboard/investigations/{inv.id}"
    attachment_name = f"PROOFAI-{inv.reference_code}-v{rep.report_version}.pdf"

    subj, plain_body, html_body = render_investigation_report_email(
        sender_name=ctx.user.full_name,
        organization_name=ctx.organization.name,
        reference_code=inv.reference_code,
        title=inv.title,
        modality=inv.input_modality,
        overall_label=overall_label,
        assessment_tone=assessment_tone,
        confidence_band=confidence_band,
        filename=uploaded.original_filename if uploaded else None,
        file_sha256=uploaded.sha256_hash if uploaded else None,
        provenance_status=prov.verification_status if prov else "no_credentials_found",
        summary_note=inv.summary_verdict_note or "See attached forensic dossier for detailed findings and limitations.",
        key_findings=key_findings,
        report_sha256=rep.sha256_hash,
        investigation_url=investigation_url,
        analyst_note=(payload.analyst_note or "").strip() or None,
    )

    delivery = await send_email(
        to_email=str(payload.recipient_email),
        subject=subj,
        plain_body=plain_body,
        html_body=html_body,
        attachments=[
            EmailAttachment(
                filename=attachment_name,
                content=pdf_blob,
                mime_type="application/pdf",
            )
        ],
    )

    await record_audit_log(
        db,
        action="report.emailed",
        resource_type="report",
        resource_id=str(rep.id),
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        request=request,
        metadata={
            "investigation_id": str(inv.id),
            "recipient": str(payload.recipient_email),
            "delivered": delivery.delivered,
            "status": delivery.status,
            "provider": delivery.provider,
            "report_sha256": rep.sha256_hash,
        },
    )
    await db.commit()

    if not delivery.delivered and delivery.status != "test_skipped":
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=delivery.detail or "Failed to deliver email via configured mail transport.",
        )

    return {
        "status": delivery.status,
        "delivered": delivery.delivered,
        "provider": delivery.provider,
        "recipient": delivery.recipient,
        "report_id": str(rep.id),
        "report_sha256": rep.sha256_hash,
        "filename": attachment_name,
        "detail": delivery.detail,
        "message_id": delivery.message_id,
    }


@router.get("/reports")
async def list_reports(
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> list[dict[str, Any]]:
    rows = (
        await db.execute(
            select(Report, Investigation.reference_code, Investigation.title, Investigation.input_modality, Investigation.overall_assessment)
            .join(Investigation, Investigation.id == Report.investigation_id)
            .where(Report.organization_id == ctx.organization.id, Investigation.deleted_at.is_(None))
            .order_by(Report.created_at.desc())
            .limit(100)
        )
    ).all()
    return [
        {
            "id": str(rep.id),
            "investigation_id": str(rep.investigation_id),
            "reference_code": ref_code,
            "investigation_title": title,
            "modality": modality,
            "overall_assessment": assessment,
            "format": rep.format,
            "report_version": rep.report_version,
            "sha256_hash": rep.sha256_hash,
            "created_at": rep.created_at.isoformat(),
            "download_url": f"/api/v1/reports/{rep.id}/download",
        }
        for rep, ref_code, title, modality, assessment in rows
    ]


@router.get("/reports/{report_id}/download")
async def download_report(
    report_id: uuid.UUID,
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> Response:
    rep = await db.get(Report, report_id)
    if not rep or rep.organization_id != ctx.organization.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found.")
    inv = await db.get(Investigation, rep.investigation_id)
    ref_code = inv.reference_code if inv else str(rep.id)[:8]

    try:
        blob = get_storage().get_bytes(rep.storage_key)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report file missing.") from exc

    media_type = "application/pdf" if rep.format == "pdf" else "application/json"
    filename = f"PROOFAI-{ref_code}-v{rep.report_version}.{rep.format}"
    return Response(
        content=blob,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/provenance")
async def list_provenance_records(
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> list[dict[str, Any]]:
    rows = (
        await db.execute(
            select(ProvenanceRecord, Investigation.reference_code, Investigation.title, Investigation.input_modality)
            .join(Investigation, Investigation.id == ProvenanceRecord.investigation_id)
            .where(ProvenanceRecord.organization_id == ctx.organization.id, Investigation.deleted_at.is_(None))
            .order_by(ProvenanceRecord.checked_at.desc())
            .limit(100)
        )
    ).all()
    return [
        {
            "id": str(rec.id),
            "investigation_id": str(rec.investigation_id),
            "reference_code": ref_code,
            "investigation_title": title,
            "modality": modality,
            "c2pa_detected": rec.c2pa_detected,
            "verification_status": rec.verification_status,
            "signature_valid": rec.signature_valid,
            "claim_generator": rec.claim_generator,
            "issuer": rec.issuer,
            "signing_time": rec.signing_time,
            "actions": rec.actions_json,
            "limitations_note": rec.limitations_note,
            "checked_at": rec.checked_at.isoformat(),
        }
        for rec, ref_code, title, modality in rows
    ]


@router.delete("/investigations/{investigation_id}")
async def delete_investigation(
    investigation_id: uuid.UUID,
    request: Request,
    ctx: AuthContext = Depends(get_auth_context),
    db: AsyncSession = Depends(get_db),
) -> dict[str, str]:
    inv = await _load_owned_investigation(db, investigation_id, ctx.organization.id)
    storage = get_storage()

    # Delete stored binary files & generated artifacts from storage
    for f in inv.files:
        storage.delete_object(f.storage_key)
        f.is_deleted = True

    res_rows = (
        await db.execute(select(AnalysisResult).where(AnalysisResult.investigation_id == inv.id))
    ).scalars().all()
    for r in res_rows:
        stored_files = (r.artifacts_json or {}).get("stored_files") or {}
        for key in stored_files.values():
            if isinstance(key, str):
                storage.delete_object(key)

    rep_rows = (
        await db.execute(select(Report).where(Report.investigation_id == inv.id))
    ).scalars().all()
    for rep in rep_rows:
        storage.delete_object(rep.storage_key)

    inv.status = "deleted"
    inv.deleted_at = _utcnow()
    await record_audit_log(
        db,
        action="investigation.deleted",
        resource_type="investigation",
        resource_id=str(inv.id),
        organization_id=ctx.organization.id,
        actor_user_id=ctx.user.id,
        request=request,
    )
    await db.commit()
    return {"status": "deleted", "id": str(inv.id)}
