from __future__ import annotations

import os
import tempfile

import cv2
import numpy as np

from app.forensics.evidence_engine import aggregate_evidence
from app.forensics.provenance import run_provenance_inspection
from app.forensics.text_pipeline import run_text_forensics
from app.forensics.video_pipeline import run_video_forensics


def test_video_pipeline_real_mp4_decoding():
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as tmp:
            tmp_path = tmp.name
        fourcc = cv2.VideoWriter_fourcc(*"mp4v")
        writer = cv2.VideoWriter(tmp_path, fourcc, 10.0, (160, 120))
        for i in range(15):
            frame = np.full((120, 160, 3), fill_value=(i * 12) % 255, dtype=np.uint8)
            cv2.rectangle(frame, (20 + i * 4, 20), (60 + i * 4, 80), (200, 120, 80), -1)
            writer.write(frame)
        writer.release()

        with open(tmp_path, "rb") as fh:
            video_bytes = fh.read()

        results = run_video_forensics(video_bytes, "synthetic_clip.mp4")
        vid_mod = next(r for r in results if r.module_name == "video_forensics")
        vid_ml = next(r for r in results if r.module_name == "video_neural_classifier")
        assert vid_mod.execution_status == "completed"
        assert vid_ml.execution_status == "completed"
        assert vid_ml.confidence_score is not None
        assert vid_mod.observations["video_metadata"]["width"] == 160
        assert len(vid_mod.observations["frame_timeline"]) >= 4
        assert len(vid_mod.generated_blobs) >= 1
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.unlink(tmp_path)


def test_provenance_c2pa_jumbf_and_non_penalty():
    plain_bytes = b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00"
    mod1, insp1 = run_provenance_inspection(plain_bytes, "photo.jpg", "image/jpeg")
    assert insp1.c2pa_detected is False
    assert insp1.verification_status == "no_credentials_found"

    # Simulated JUMBF/C2PA structural marker + XMP CreatorTool
    c2pa_bytes = (
        plain_bytes
        + b"jumb\x00\x00c2pa"
        + b'<x:xmpmeta xmp:CreatorTool="Adobe Photoshop 26.0" stEvt:action="edited" stEvt:softwareAgent="Photoshop"></x:xmpmeta>'
    )
    mod2, insp2 = run_provenance_inspection(c2pa_bytes, "signed.jpg", "image/jpeg")
    assert insp2.c2pa_detected is True
    assert insp2.verification_status == "manifest_present_unverified"
    assert insp2.claim_generator == "Adobe Photoshop 26.0"
    assert len(insp2.actions) == 1

    # Regression: real C2PA binary CBOR containing DigitalSourceType followed by binary NUL/control bytes
    binary_c2pa = (
        plain_bytes
        + b"jumb\x00\x00c2pa\x00\x04DigitalSourceType\x00\xff\xfedQ\x00\x04\x06"
        + b"http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia\x00\xff"
    )
    _, insp3 = run_provenance_inspection(binary_c2pa, "c2pa_ai.jpg", "image/jpeg")
    assert insp3.c2pa_detected is True
    ds = insp3.assertions.get("digital_source_type")
    assert ds == "http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"
    assert "\x00" not in str(ds)


def test_text_stylometry_and_unified_evidence_rules():
    sample_text = (
        "In 2024, independent researchers verified that 68% of social platforms strip EXIF camera metadata during compression. "
        "According to https://example.org/report-2024, missing provenance credentials cannot prove visual forgery. "
        "Meanwhile, newsroom teams reported a 42% increase in synthetic audio phishing attempts across financial desks. "
        "Forensic examiners cross-checked spectral rolloff curves against primary call logs before issuing assessments. "
        "Because stylistic uniformity also appears in formal technical prose, reviewers must evaluate source citations separately."
    )
    modules, claims, citations = run_text_forensics(sample_text)
    text_mod = next(m for m in modules if m.module_name == "text_forensics")
    text_ml = next(m for m in modules if m.module_name == "text_neural_classifier")
    assert text_mod.execution_status == "completed"
    assert text_ml.execution_status == "completed"
    assert text_ml.confidence_score is not None
    assert "features" in text_ml.observations
    assert len(claims) >= 2
    assert len(citations) == 1

    unified = aggregate_evidence(modality="text", module_results=modules, claims_data=[])
    assert unified.overall_assessment in ("authenticity_unverified", "ai_generated_indicators")
    assert "detection_evidence" in unified.evidence_summary["pillars"]
    assert "provenance_evidence" in unified.evidence_summary["pillars"]


def test_database_storage_backend_roundtrip(tmp_path, monkeypatch):
    from sqlalchemy import create_engine

    from app.config import get_settings
    from app.models import Base
    from app.services.storage import DatabaseStorageBackend, reset_storage_cache

    db_url = f"sqlite:///{tmp_path / 'blobs.db'}"
    monkeypatch.setenv("SYNC_DATABASE_URL", db_url)
    monkeypatch.setenv("STORAGE_BACKEND", "database")
    get_settings.cache_clear()
    reset_storage_cache()

    eng = create_engine(db_url)
    Base.metadata.create_all(eng)
    eng.dispose()

    backend = DatabaseStorageBackend()
    key = backend.put_bytes("artifacts/org1/inv1/ela.png", b"\x89PNG\r\n\x1a\ntest", "image/png")
    assert backend.exists(key) is True
    assert backend.get_bytes(key) == b"\x89PNG\r\n\x1a\ntest"
    backend.delete_object(key)
    assert backend.exists(key) is False


def test_gmail_mime_builder_templates_and_app_password_normalization(monkeypatch):
    import asyncio

    from app.config import get_settings
    from app.services import email as email_mod
    from app.services.email_templates import (
        render_investigation_report_email,
        render_password_reset_email,
        render_verification_email,
    )

    assert email_mod._normalized_smtp_password("abcd efgh ijkl mnop") == "abcdefghijklmnop"

    # Verify HTML escaping & clean template generation
    subj, plain, html_body = render_verification_email(
        full_name="Elena <script>alert(1)</script>",
        organization_name="Vance Lab",
        verify_url="https://proofai-web.onrender.com/auth/verify-email?token=tok123",
        token="tok123",
    )
    assert "Verify your PROOFAI" in subj
    assert "<script>" not in html_body
    assert "&lt;script&gt;" in html_body
    assert "https://proofai-web.onrender.com/auth/verify-email?token=tok123" in plain

    r_subj, r_plain, r_html = render_password_reset_email(
        full_name="Elena",
        reset_url="https://proofai-web.onrender.com/auth/reset-password?token=rst456",
        token="rst456",
        ip_address="203.0.113.10",
    )
    assert "Password Reset" in r_subj
    assert "203.0.113.10" in r_html and "203.0.113.10" in r_plain

    rep_subj, rep_plain, rep_html = render_investigation_report_email(
        sender_name="Elena Vance",
        organization_name="Vance Forensics",
        reference_code="PRF-2026-ABC123",
        title="Press Photo Audit",
        modality="image",
        overall_label="Authenticity Unverified",
        assessment_tone="neutral",
        confidence_band="low",
        filename="photo.jpg",
        file_sha256="a" * 64,
        provenance_status="no_credentials_found",
        summary_note="No C2PA credentials detected.",
        key_findings=["ELA Q=90 completed (mean 4.2)"],
        report_sha256="b" * 64,
        investigation_url="https://proofai-web.onrender.com/dashboard/investigations/123",
        analyst_note="Please review before 5pm.",
    )
    assert "PRF-2026-ABC123" in rep_subj
    assert "Please review before 5pm." in rep_html
    assert "Please review before 5pm." in rep_plain

    # Verify multipart MIME message + PDF attachment + mocked Gmail SMTP transport
    captured: list[dict] = []

    def _fake_smtp_send(**kwargs):
        captured.append(kwargs)

    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("SMTP_HOST", "smtp.gmail.com")
    monkeypatch.setenv("SMTP_PORT", "587")
    monkeypatch.setenv("SMTP_USERNAME", "proofai.sender@gmail.com")
    monkeypatch.setenv("SMTP_PASSWORD", "abcd efgh ijkl mnop")
    get_settings.cache_clear()
    monkeypatch.setattr(email_mod, "_send_via_smtp_sync", _fake_smtp_send)

    cfg = email_mod.get_email_configuration_status()
    assert cfg["configured"] is True
    assert cfg["provider"] == "gmail_smtp"

    result = asyncio.run(
        email_mod.send_email(
            to_email="recipient@gmail.com",
            subject=rep_subj,
            plain_body=rep_plain,
            html_body=rep_html,
            attachments=[
                email_mod.EmailAttachment(
                    filename="PROOFAI-PRF-2026-ABC123-v1.pdf",
                    content=b"%PDF-1.4\n%fake-pdf-payload",
                    mime_type="application/pdf",
                )
            ],
        )
    )
    assert result.delivered is True
    assert result.provider == "gmail_smtp"
    assert len(captured) == 1
    assert captured[0]["password"] == "abcdefghijklmnop"
    mime_str = captured[0]["msg"].as_string()
    assert "PROOFAI-PRF-2026-ABC123-v1.pdf" in mime_str
    assert "Content-Type: application/pdf" in mime_str
    get_settings.cache_clear()
