from __future__ import annotations

import hashlib
import io
import json
from datetime import UTC, datetime
from typing import Any


def build_report_snapshot(
    *,
    investigation: Any,
    uploaded_file: Any | None,
    analysis_results: list[Any],
    evidence_items: list[Any],
    provenance_record: Any | None,
    claims: list[Any],
) -> dict[str, Any]:
    return {
        "schema_version": "1.0",
        "generated_at": datetime.now(UTC).isoformat(),
        "platform": "PROOFAI Digital Content Authenticity & Forensic Intelligence",
        "investigation": {
            "id": str(investigation.id),
            "reference_code": investigation.reference_code,
            "title": investigation.title,
            "description": investigation.description,
            "modality": investigation.input_modality,
            "status": investigation.status,
            "overall_assessment": investigation.overall_assessment,
            "summary_verdict_note": investigation.summary_verdict_note,
            "created_at": investigation.created_at.isoformat() if investigation.created_at else None,
            "completed_at": investigation.completed_at.isoformat() if investigation.completed_at else None,
        },
        "file": (
            {
                "original_filename": uploaded_file.original_filename,
                "detected_mime_type": uploaded_file.detected_mime_type,
                "file_size_bytes": uploaded_file.file_size_bytes,
                "sha256_hash": uploaded_file.sha256_hash,
                "sha512_hash": uploaded_file.sha512_hash,
                "malware_scan_status": uploaded_file.malware_scan_status,
            }
            if uploaded_file
            else None
        ),
        "evidence_summary": investigation.evidence_summary_json or {},
        "provenance": (
            {
                "c2pa_detected": provenance_record.c2pa_detected,
                "verification_status": provenance_record.verification_status,
                "signature_valid": provenance_record.signature_valid,
                "claim_generator": provenance_record.claim_generator,
                "issuer": provenance_record.issuer,
                "signing_time": provenance_record.signing_time,
                "actions": provenance_record.actions_json,
                "limitations_note": provenance_record.limitations_note,
            }
            if provenance_record
            else None
        ),
        "modules": [
            {
                "module_name": r.module_name,
                "model_name": r.model_name,
                "model_version": r.model_version,
                "execution_status": r.execution_status,
                "prediction_label": r.prediction_label,
                "confidence_score": r.confidence_score,
                "confidence_band": r.confidence_band,
                "duration_ms": r.duration_ms,
                "technical_explanation": r.technical_explanation,
                "limitations": r.limitations_json,
                "observations": r.observations_json,
            }
            for r in analysis_results
        ],
        "evidence_items": [
            {
                "category": ev.category,
                "severity": ev.severity,
                "title": ev.title,
                "detail": ev.detail,
                "metric_value": ev.metric_value,
            }
            for ev in evidence_items
        ],
        "claims": [
            {
                "claim_text": c.claim_text,
                "verification_status": c.verification_status,
                "rationale": c.rationale,
                "sources": [
                    {
                        "title": s.title,
                        "url": s.url,
                        "domain": s.domain,
                        "publisher": s.publisher,
                        "stance": s.stance,
                    }
                    for s in (c.sources or [])
                ],
            }
            for c in claims
        ],
    }


def _esc(val: Any) -> str:
    text = str(val if val is not None else "N/A")
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )


def render_forensic_pdf(snapshot: dict[str, Any]) -> tuple[bytes, str]:
    """Generate a formal forensic PDF report via ReportLab and return (pdf_bytes, sha256)."""
    from reportlab.lib import colors
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
    from reportlab.lib.units import mm
    from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=A4,
        leftMargin=18 * mm,
        rightMargin=18 * mm,
        topMargin=18 * mm,
        bottomMargin=18 * mm,
        title=f"PROOFAI Report {snapshot['investigation']['reference_code']}",
        author="PROOFAI Forensic Intelligence Platform",
    )

    styles = getSampleStyleSheet()
    obsidian = colors.HexColor("#0B0D12")
    violet = colors.HexColor("#6D5EF3")
    slate = colors.HexColor("#334155")
    muted = colors.HexColor("#64748B")
    border_col = colors.HexColor("#CBD5E1")
    bg_tint = colors.HexColor("#F8FAFC")

    h1 = ParagraphStyle(
        "ProofH1",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=18,
        textColor=obsidian,
        spaceAfter=4,
    )
    h2 = ParagraphStyle(
        "ProofH2",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=12,
        textColor=obsidian,
        spaceBefore=12,
        spaceAfter=5,
    )
    sub = ParagraphStyle(
        "ProofSub",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        textColor=muted,
        spaceAfter=10,
    )
    body = ParagraphStyle(
        "ProofBody",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.2,
        leading=13,
        textColor=slate,
        spaceAfter=4,
    )
    mono = ParagraphStyle(
        "ProofMono",
        parent=styles["Normal"],
        fontName="Courier",
        fontSize=8,
        leading=11,
        textColor=obsidian,
    )

    inv = snapshot["investigation"]
    file_info = snapshot.get("file")
    ev_summary = snapshot.get("evidence_summary") or {}

    story: list[Any] = []
    story.append(Paragraph("PROOFAI // FORENSIC AUTHENTICITY REPORT", ParagraphStyle("Brand", parent=sub, textColor=violet, fontName="Helvetica-Bold", fontSize=8.5, spaceAfter=2)))
    story.append(Paragraph(_esc(inv["title"]), h1))
    story.append(
        Paragraph(
            f"Reference: <b>{_esc(inv['reference_code'])}</b> &nbsp;|&nbsp; "
            f"Modality: <b>{_esc(inv['modality']).upper()}</b> &nbsp;|&nbsp; "
            f"Generated: {_esc(snapshot['generated_at'][:19])} UTC",
            sub,
        )
    )

    # Assessment Summary Box
    assess_label = ev_summary.get("assessment_label") or (inv.get("overall_assessment") or "Unassessed").replace("_", " ").title()
    conf_band = ev_summary.get("confidence_band") or "not_calibrated"
    summary_table = Table(
        [
            [
                Paragraph("<b>UNIFIED EVIDENCE ASSESSMENT</b>", ParagraphStyle("Lbl", parent=sub, textColor=violet, spaceAfter=0)),
                Paragraph("<b>CONFIDENCE BAND</b>", ParagraphStyle("Lbl2", parent=sub, textColor=muted, spaceAfter=0)),
            ],
            [
                Paragraph(f"<b>{_esc(assess_label)}</b>", ParagraphStyle("Val", parent=body, fontSize=12, textColor=obsidian)),
                Paragraph(f"<b>{_esc(str(conf_band).upper())}</b>", ParagraphStyle("Val2", parent=body, fontSize=11, textColor=obsidian)),
            ],
            [
                Paragraph(_esc(inv.get("summary_verdict_note") or ""), body),
                "",
            ],
        ],
        colWidths=[125 * mm, 49 * mm],
    )
    summary_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), bg_tint),
                ("BOX", (0, 0), (-1, -1), 0.75, border_col),
                ("SPAN", (0, 2), (1, 2)),
                ("LEFTPADDING", (0, 0), (-1, -1), 9),
                ("RIGHTPADDING", (0, 0), (-1, -1), 9),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(summary_table)
    story.append(Spacer(1, 6))

    # File Integrity & Chain of Custody
    if file_info:
        story.append(Paragraph("1. Digital Asset & Cryptographic Integrity", h2))
        meta_rows = [
            ["Original Filename", Paragraph(_esc(file_info["original_filename"]), body)],
            ["Detected MIME / Size", Paragraph(f"{_esc(file_info['detected_mime_type'])} ({file_info['file_size_bytes']:,} bytes)", body)],
            ["SHA-256 Digest", Paragraph(_esc(file_info["sha256_hash"]), mono)],
            ["SHA-512 Digest", Paragraph(_esc(file_info["sha512_hash"][:64] + "..."), mono)],
            ["Malware Scan Status", Paragraph(_esc(file_info["malware_scan_status"]), body)],
        ]
        ft = Table(meta_rows, colWidths=[44 * mm, 130 * mm])
        ft.setStyle(
            TableStyle(
                [
                    ("GRID", (0, 0), (-1, -1), 0.4, border_col),
                    ("BACKGROUND", (0, 0), (0, -1), bg_tint),
                    ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                    ("FONTSIZE", (0, 0), (0, -1), 8.5),
                    ("TEXTCOLOR", (0, 0), (0, -1), obsidian),
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                    ("LEFTPADDING", (0, 0), (-1, -1), 6),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                    ("TOPPADDING", (0, 0), (-1, -1), 4),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ]
            )
        )
        story.append(ft)

    # Evidence Reasoning
    reasoning = ev_summary.get("reasoning") or []
    if reasoning:
        story.append(Paragraph("2. Structured Assessment Reasoning", h2))
        for item in reasoning:
            story.append(Paragraph(f"&bull; {_esc(item)}", body))

    # Analysis Modules Executed
    story.append(Paragraph("3. Forensic & Detection Modules Executed", h2))
    mod_rows = [["Module", "Model & Version", "Status", "Output / Band", "Time"]]
    for m in snapshot.get("modules", []):
        out_str = m.get("prediction_label") or "not_evaluated"
        if m.get("confidence_score") is not None:
            out_str += f" ({m['confidence_score']:.1%})"
        mod_rows.append(
            [
                Paragraph(_esc(m["module_name"]), body),
                Paragraph(f"{_esc(m['model_name'])} v{_esc(m['model_version'])}", body),
                Paragraph(_esc(m["execution_status"]), body),
                Paragraph(_esc(out_str), body),
                Paragraph(f"{m.get('duration_ms', 0)} ms", body),
            ]
        )
    mt = Table(mod_rows, colWidths=[30 * mm, 58 * mm, 28 * mm, 40 * mm, 18 * mm])
    mt.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), obsidian),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, 0), 8),
                ("GRID", (0, 0), (-1, -1), 0.4, border_col),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 4),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    story.append(mt)

    # Provenance Findings
    prov = snapshot.get("provenance")
    if prov:
        story.append(Paragraph("4. Provenance & Content Credentials (C2PA / XMP)", h2))
        story.append(
            Paragraph(
                f"<b>Status:</b> {_esc(prov['verification_status'])} &nbsp;|&nbsp; "
                f"<b>C2PA Detected:</b> {'Yes' if prov['c2pa_detected'] else 'No'} &nbsp;|&nbsp; "
                f"<b>CreatorTool:</b> {_esc(prov.get('claim_generator') or 'Not recorded')}",
                body,
            )
        )
        if prov.get("limitations_note"):
            story.append(Paragraph(_esc(prov["limitations_note"]), body))

    # Evidence Observations
    ev_items = snapshot.get("evidence_items") or []
    if ev_items:
        story.append(Paragraph("5. Detailed Evidence Observations", h2))
        for ev in ev_items[:20]:
            story.append(
                Paragraph(
                    f"<b>[{_esc(ev['category']).upper()} / {_esc(ev['severity']).upper()}] {_esc(ev['title'])}</b>: {_esc(ev['detail'])}",
                    body,
                )
            )

    # Extracted Claims & Sources
    claims = snapshot.get("claims") or []
    if claims:
        story.append(Paragraph("6. Extracted Claims & Contextual Sources", h2))
        for idx, c in enumerate(claims[:10], start=1):
            story.append(
                Paragraph(
                    f"<b>Claim {idx} [{_esc(c['verification_status']).upper()}]:</b> {_esc(c['claim_text'])}<br/>"
                    f"<i>Rationale:</i> {_esc(c['rationale'])}",
                    body,
                )
            )
            for s in c.get("sources") or []:
                story.append(
                    Paragraph(
                        f"&nbsp;&nbsp;&bull; [{_esc(s['stance']).upper()}] {_esc(s['title'])} ({_esc(s['url'])})",
                        body,
                    )
                )

    # Limitations
    limitations = ev_summary.get("limitations") or []
    story.append(Paragraph("7. Methodological Limitations & Epistemic Notice", h2))
    story.append(
        Paragraph(
            "PROOFAI separates forensic detection signals, container metadata, cryptographic provenance, and contextual claim verification. "
            "Synthetic or AI-assisted generation does not imply factual falsehood, and absence of C2PA provenance does not imply tampering.",
            body,
        )
    )
    for lim in limitations[:10]:
        story.append(Paragraph(f"&bull; {_esc(lim)}", body))

    doc.build(story)
    pdf_bytes = buf.getvalue()
    sha256_hex = hashlib.sha256(pdf_bytes).hexdigest()
    return pdf_bytes, sha256_hex


def serialize_report_json(snapshot: dict[str, Any]) -> tuple[bytes, str]:
    raw = json.dumps(snapshot, indent=2, default=str).encode("utf-8")
    return raw, hashlib.sha256(raw).hexdigest()
