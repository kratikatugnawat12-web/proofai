from __future__ import annotations

import logging
import time
import uuid
from datetime import UTC, datetime
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import async_session_factory
from app.forensics.context_verification import verify_claims_contextually
from app.forensics.contracts import ForensicModuleResult
from app.forensics.evidence_engine import aggregate_evidence
from app.forensics.provenance import run_provenance_inspection
from app.forensics.registry import sync_model_registry
from app.forensics.text_pipeline import run_text_forensics
from app.models import (
    AnalysisJob,
    AnalysisResult,
    EvidenceItem,
    ExtractedClaim,
    Investigation,
    ProvenanceRecord,
    SourceReference,
    UploadedFile,
)
from app.services.storage import get_storage

logger = logging.getLogger("proofai.pipeline")


def _utcnow() -> datetime:
    return datetime.now(UTC)


def _sanitize_pg_text(val: str) -> str:
    """Strip NUL bytes and disallowed control characters that PostgreSQL UTF-8/JSONB rejects."""
    return "".join(ch for ch in val if ch not in "\x00" and (ch >= " " or ch in "\n\r\t"))


def _sanitize_json(obj: Any) -> Any:
    """Recursively sanitize any dict/list/string payload before writing to PostgreSQL JSONB."""
    if isinstance(obj, str):
        return _sanitize_pg_text(obj)
    if isinstance(obj, dict):
        return {_sanitize_pg_text(str(k)): _sanitize_json(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_sanitize_json(item) for item in obj]
    if isinstance(obj, tuple):
        return [_sanitize_json(item) for item in obj]
    return obj


async def execute_investigation_pipeline(
    investigation_id: uuid.UUID,
    db: AsyncSession | None = None,
    raw_text_override: str | None = None,
) -> None:
    """Run the full multi-stage forensic investigation pipeline and persist real evidence."""
    owns_session = db is None
    session = db if db is not None else async_session_factory()

    try:
        inv = await session.get(Investigation, investigation_id)
        if not inv or inv.deleted_at is not None:
            return

        inv.status = "processing"
        inv.started_at = _utcnow()
        inv.progress_pct = 10
        inv.current_stage = "Synchronizing model registry & loading artifact"
        await session.commit()

        model_map = await sync_model_registry(session)

        file_stmt = select(UploadedFile).where(UploadedFile.investigation_id == inv.id)
        uploaded_file = (await session.execute(file_stmt)).scalars().first()
        storage = get_storage()

        raw_bytes: bytes | None = None
        if uploaded_file is not None:
            raw_bytes = storage.get_bytes(uploaded_file.storage_key)

        all_results: list[ForensicModuleResult] = []
        extracted_claims: list[dict[str, str]] = []
        extracted_citations: list[dict[str, str]] = []
        provenance_inspection = None

        # Stage 1: Primary Modality Forensic Analysis
        stage_job = AnalysisJob(
            organization_id=inv.organization_id,
            investigation_id=inv.id,
            stage_name=f"{inv.input_modality}_forensics",
            status="running",
            started_at=_utcnow(),
        )
        session.add(stage_job)
        inv.progress_pct = 35
        inv.current_stage = f"Running {inv.input_modality} forensic pipeline"
        await session.commit()

        t_stage = time.perf_counter()
        if inv.input_modality == "image" and raw_bytes is not None and uploaded_file is not None:
            from app.forensics.image_pipeline import run_image_forensics

            all_results.extend(run_image_forensics(raw_bytes, uploaded_file.sanitized_filename))
        elif inv.input_modality == "video" and raw_bytes is not None and uploaded_file is not None:
            from app.forensics.video_pipeline import run_video_forensics

            all_results.extend(run_video_forensics(raw_bytes, uploaded_file.sanitized_filename))
        elif inv.input_modality == "audio" and raw_bytes is not None and uploaded_file is not None:
            from app.forensics.audio_pipeline import run_audio_forensics

            all_results.extend(run_audio_forensics(raw_bytes, uploaded_file.sanitized_filename))
        elif inv.input_modality == "document" and raw_bytes is not None and uploaded_file is not None:
            from app.forensics.document_pipeline import run_document_forensics

            doc_res, extracted_claims, extracted_citations = run_document_forensics(
                raw_bytes, uploaded_file.sanitized_filename
            )
            all_results.extend(doc_res)
        elif inv.input_modality == "text":
            text_payload = raw_text_override
            if text_payload is None and raw_bytes is not None:
                text_payload = raw_bytes.decode("utf-8", errors="replace")
            text_res, extracted_claims, extracted_citations = run_text_forensics(text_payload or "")
            all_results.extend(text_res)

        stage_job.status = "completed"
        stage_job.duration_ms = int((time.perf_counter() - t_stage) * 1000)
        stage_job.completed_at = _utcnow()
        await session.commit()

        # Stage 2: C2PA & XMP Provenance Inspection (for binary media/document files)
        if raw_bytes is not None and uploaded_file is not None and inv.input_modality in ("image", "video", "audio", "document"):
            prov_job = AnalysisJob(
                organization_id=inv.organization_id,
                investigation_id=inv.id,
                stage_name="provenance_inspection",
                status="running",
                started_at=_utcnow(),
            )
            session.add(prov_job)
            inv.progress_pct = 62
            inv.current_stage = "Inspecting C2PA Content Credentials & XMP provenance"
            await session.commit()

            t_prov = time.perf_counter()
            prov_res, provenance_inspection = run_provenance_inspection(
                raw_bytes,
                uploaded_file.sanitized_filename,
                uploaded_file.detected_mime_type,
            )
            all_results.append(prov_res)

            prov_record = ProvenanceRecord(
                organization_id=inv.organization_id,
                investigation_id=inv.id,
                file_id=uploaded_file.id,
                c2pa_detected=provenance_inspection.c2pa_detected,
                verification_status=_sanitize_pg_text(provenance_inspection.verification_status),
                signature_valid=provenance_inspection.signature_valid,
                claim_generator=_sanitize_pg_text(provenance_inspection.claim_generator) if provenance_inspection.claim_generator else None,
                issuer=_sanitize_pg_text(provenance_inspection.issuer) if provenance_inspection.issuer else None,
                signing_time=_sanitize_pg_text(provenance_inspection.signing_time) if provenance_inspection.signing_time else None,
                actions_json=_sanitize_json(provenance_inspection.actions),
                assertions_json=_sanitize_json(provenance_inspection.assertions),
                raw_manifest_json=_sanitize_json(provenance_inspection.raw_manifest),
                limitations_note=_sanitize_pg_text(provenance_inspection.limitations_note),
            )
            session.add(prov_record)
            prov_job.status = "completed"
            prov_job.duration_ms = int((time.perf_counter() - t_prov) * 1000)
            prov_job.completed_at = _utcnow()
            await session.commit()

        # Stage 3: Contextual Claim Verification
        ctx_job = AnalysisJob(
            organization_id=inv.organization_id,
            investigation_id=inv.id,
            stage_name="contextual_verification",
            status="running",
            started_at=_utcnow(),
        )
        session.add(ctx_job)
        inv.progress_pct = 78
        inv.current_stage = "Evaluating factual claims & contextual sources"
        await session.commit()

        t_ctx = time.perf_counter()
        ctx_res, enriched_claims = await verify_claims_contextually(extracted_claims)
        all_results.append(ctx_res)

        for cl in enriched_claims:
            claim_row = ExtractedClaim(
                organization_id=inv.organization_id,
                investigation_id=inv.id,
                claim_text=cl["claim_text"],
                context_snippet=cl.get("context_snippet"),
                verification_status=cl["verification_status"],
                rationale=cl["rationale"],
            )
            session.add(claim_row)
            await session.flush()
            for src in cl.get("sources") or []:
                session.add(
                    SourceReference(
                        organization_id=inv.organization_id,
                        investigation_id=inv.id,
                        claim_id=claim_row.id,
                        title=src["title"],
                        url=src["url"],
                        domain=src["domain"],
                        publisher=src.get("publisher"),
                        stance=src.get("stance", "contextual"),
                        credibility_notes=src.get("credibility_notes"),
                        excerpt=src.get("excerpt"),
                        retrieval_method=src.get("retrieval_method", "connector"),
                    )
                )

        # Also record explicit URL/DOI citations embedded in the document/text
        for cit in extracted_citations[:10]:
            session.add(
                SourceReference(
                    organization_id=inv.organization_id,
                    investigation_id=inv.id,
                    claim_id=None,
                    title=f"Cited {cit['type'].upper()}: {cit['domain']}",
                    url=cit["value"],
                    domain=cit["domain"],
                    publisher=cit["domain"],
                    stance="contextual",
                    credibility_notes="Citation extracted directly from submitted text/document.",
                    retrieval_method="extracted_citation",
                )
            )

        ctx_job.status = "completed"
        ctx_job.duration_ms = int((time.perf_counter() - t_ctx) * 1000)
        ctx_job.completed_at = _utcnow()
        await session.commit()

        # Stage 4: Persist forensic results, artifacts & run Unified Evidence Engine
        inv.progress_pct = 90
        inv.current_stage = "Aggregating unified evidence & calibrating findings"
        await session.commit()

        for mod_res in all_results:
            stored_artifacts: dict[str, Any] = dict(mod_res.artifacts)
            # Upload generated forensic PNG artifacts (ELA heatmaps, FFT spectra, spectrograms, keyframes)
            artifact_keys: dict[str, str] = {}
            for blob_name, (blob_bytes, content_type) in mod_res.generated_blobs.items():
                storage_key = f"artifacts/{inv.organization_id}/{inv.id}/{blob_name}"
                storage.put_bytes(storage_key, blob_bytes, content_type=content_type)
                artifact_keys[blob_name] = storage_key
            if artifact_keys:
                stored_artifacts["stored_files"] = artifact_keys

            det_model = model_map.get(mod_res.model_key)
            ar_row = AnalysisResult(
                organization_id=inv.organization_id,
                investigation_id=inv.id,
                module_name=mod_res.module_name,
                detection_model_id=det_model.id if det_model else None,
                model_name=_sanitize_pg_text(mod_res.model_name),
                model_version=_sanitize_pg_text(mod_res.model_version),
                execution_status=mod_res.execution_status,
                prediction_label=_sanitize_pg_text(mod_res.prediction_label) if mod_res.prediction_label else None,
                confidence_score=mod_res.confidence_score,
                confidence_band=mod_res.confidence_band,
                observations_json=_sanitize_json(mod_res.observations),
                artifacts_json=_sanitize_json(stored_artifacts),
                technical_explanation=_sanitize_pg_text(mod_res.technical_explanation),
                limitations_json=_sanitize_json(mod_res.limitations),
                duration_ms=mod_res.duration_ms,
            )
            session.add(ar_row)
            await session.flush()

            for ev in mod_res.evidence_items:
                session.add(
                    EvidenceItem(
                        organization_id=inv.organization_id,
                        investigation_id=inv.id,
                        analysis_result_id=ar_row.id,
                        category=ev.category,
                        severity=ev.severity,
                        title=_sanitize_pg_text(ev.title)[:240],
                        detail=_sanitize_pg_text(ev.detail),
                        metric_value=_sanitize_pg_text(ev.metric_value)[:120] if ev.metric_value else None,
                        location_json=_sanitize_json(ev.location_json) if ev.location_json else None,
                    )
                )

        unified = aggregate_evidence(
            modality=inv.input_modality,
            module_results=all_results,
            claims_data=enriched_claims,
        )

        any_failed = any(r.execution_status == "failed" for r in all_results)
        inv.overall_assessment = unified.overall_assessment
        inv.evidence_summary_json = _sanitize_json(unified.evidence_summary)
        inv.summary_verdict_note = _sanitize_pg_text(unified.summary_note)
        inv.status = "partial" if any_failed else "completed"
        inv.progress_pct = 100
        inv.current_stage = "Completed"
        inv.completed_at = _utcnow()
        await session.commit()

    except Exception as exc:
        logger.exception("Investigation pipeline failed", extra={"investigation_id": str(investigation_id)})
        try:
            await session.rollback()
            inv = await session.get(Investigation, investigation_id)
            if inv:
                inv.status = "failed"
                inv.current_stage = "Failed"
                inv.error_message = _sanitize_pg_text(str(exc))[:1000]
                inv.completed_at = _utcnow()
                await session.commit()
        except Exception:
            await session.rollback()
    finally:
        if owns_session:
            await session.close()
