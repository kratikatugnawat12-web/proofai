from __future__ import annotations

import contextlib
import hashlib
import io
import time
from typing import Any

from pypdf import PdfReader

from app.forensics.contracts import EvidenceObservation, ForensicModuleResult
from app.forensics.text_pipeline import run_text_forensics


def run_document_forensics(
    data: bytes,
    filename: str,
) -> tuple[list[ForensicModuleResult], list[dict[str, str]], list[dict[str, str]]]:
    """Real PDF structure, metadata, incremental revision, embedded image, and chained text forensics."""
    t0 = time.perf_counter()
    results: list[ForensicModuleResult] = []
    claims: list[dict[str, str]] = []
    citations: list[dict[str, str]] = []

    try:
        reader = PdfReader(io.BytesIO(data))
        page_count = len(reader.pages)
        raw_meta = reader.metadata or {}
        meta_dict: dict[str, str] = {}
        for k, v in raw_meta.items():
            clean_key = str(k).lstrip("/")
            meta_dict[clean_key] = str(v)[:300]

        # Count %%EOF markers to detect incremental PDF updates / post-creation modifications
        eof_count = data.count(b"%%EOF")
        has_js = (b"/JavaScript" in data) or (b"/JS" in data)
        has_sig = (b"/ByteRange" in data) and (b"/Sig" in data)

        # Extract text & embedded images
        extracted_pages: list[str] = []
        embedded_images: list[dict[str, Any]] = []
        for p_idx, page in enumerate(reader.pages[:50]):
            with contextlib.suppress(Exception):
                extracted_pages.append(page.extract_text() or "")
            try:
                for img_file in getattr(page, "images", [])[:10]:
                    img_bytes = getattr(img_file, "data", b"")
                    if img_bytes:
                        embedded_images.append(
                            {
                                "page": p_idx + 1,
                                "name": str(getattr(img_file, "name", "embedded"))[:80],
                                "size_bytes": len(img_bytes),
                                "sha256": hashlib.sha256(img_bytes).hexdigest()[:16],
                            }
                        )
            except Exception:
                pass

        full_text = "\n\n".join(p for p in extracted_pages if p.strip())

        evidence: list[EvidenceObservation] = [
            EvidenceObservation(
                category="metadata",
                severity="info",
                title="PDF document structure and metadata inspected",
                detail=(
                    f"{page_count} page(s), {len(embedded_images)} embedded image(s), "
                    f"Creator: '{meta_dict.get('Creator', 'unspecified')}', "
                    f"Producer: '{meta_dict.get('Producer', 'unspecified')}'."
                ),
                metric_value=f"{page_count} pages",
            )
        ]

        if eof_count > 1:
            evidence.append(
                EvidenceObservation(
                    category="artifact",
                    severity="medium",
                    title="Multiple PDF incremental revision markers (%%EOF) detected",
                    detail=(
                        f"Found {eof_count} %%EOF trailer markers. Multiple trailers indicate the PDF was saved "
                        "incrementally after initial creation (e.g., annotations, form fills, digital signatures, or post-hoc edits)."
                    ),
                    metric_value=f"{eof_count} revisions",
                )
            )
        if has_js:
            evidence.append(
                EvidenceObservation(
                    category="artifact",
                    severity="high",
                    title="Embedded PDF JavaScript action tags detected",
                    detail="Raw PDF stream contains /JavaScript or /JS markers. PROOFAI never executes uploaded files; treat with caution.",
                    metric_value="JS marker present",
                )
            )
        if has_sig:
            evidence.append(
                EvidenceObservation(
                    category="provenance",
                    severity="info",
                    title="PDF cryptographic signature dictionary markers found",
                    detail="Detected /Sig and /ByteRange entries inside PDF structure. Full X.509 certificate chain validation requires an enterprise trust store.",
                    metric_value="PDF /Sig present",
                )
            )

        pred_label = (
            "document_modifications_or_active_markers"
            if (eof_count > 1 or has_js)
            else "document_structure_inspected"
        )

        results.append(
            ForensicModuleResult(
                module_name="document_forensics",
                model_key="document_pdf_forensics_v1",
                model_name="PROOFAI PDF Structure, Metadata & Embedded Media Inspector",
                model_version="1.0.0",
                execution_status="completed",
                prediction_label=pred_label,
                confidence_score=None,
                confidence_band="moderate" if (eof_count > 1 or has_js) else "low",
                observations={
                    "page_count": page_count,
                    "is_encrypted": bool(reader.is_encrypted),
                    "metadata": meta_dict,
                    "eof_revision_markers": eof_count,
                    "has_javascript_markers": has_js,
                    "has_pdf_signature_markers": has_sig,
                    "embedded_image_count": len(embedded_images),
                    "embedded_images": embedded_images[:20],
                    "extracted_text_chars": len(full_text),
                    "extracted_text_preview": full_text[:600],
                },
                technical_explanation=(
                    f"Audited {page_count}-page PDF structure, metadata dictionary, {eof_count} revision trailer(s), "
                    f"and extracted {len(full_text)} text characters and {len(embedded_images)} embedded image(s)."
                ),
                limitations=[
                    "Incremental PDF updates occur legitimately during digital signing and annotation, not solely tampering.",
                    "Scanned image-only PDFs without an embedded text layer require OCR to extract text claims.",
                ],
                evidence_items=evidence,
                duration_ms=int((time.perf_counter() - t0) * 1000),
            )
        )

        if full_text.strip():
            text_results, claims, citations = run_text_forensics(full_text)
            results.extend(text_results)

    except Exception as exc:
        results.append(
            ForensicModuleResult(
                module_name="document_forensics",
                model_key="document_pdf_forensics_v1",
                model_name="PROOFAI PDF Structure, Metadata & Embedded Media Inspector",
                model_version="1.0.0",
                execution_status="failed",
                prediction_label=None,
                confidence_score=None,
                confidence_band=None,
                observations={"error": str(exc)},
                technical_explanation=f"PDF parsing failed: {exc}",
                limitations=["Encrypted or malformed PDF files may prevent complete structure extraction."],
                duration_ms=int((time.perf_counter() - t0) * 1000),
            )
        )

    return results, claims, citations
