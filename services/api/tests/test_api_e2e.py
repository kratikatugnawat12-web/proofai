from __future__ import annotations

import io
import math
import struct
import wave

import pytest
from httpx import ASGITransport, AsyncClient
from PIL import Image
from reportlab.pdfgen import canvas as pdf_canvas


def _make_test_jpeg() -> bytes:
    img = Image.new("RGB", (256, 256), color=(28, 34, 48))
    for x in range(40, 210):
        for y in range(40, 210):
            img.putpixel((x, y), ((x * 3) % 255, (y * 2) % 255, 140))
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=92)
    return buf.getvalue()


def _make_test_wav() -> bytes:
    buf = io.BytesIO()
    sr = 16000
    dur = 1.0
    n_samples = int(sr * dur)
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        frames = bytearray()
        for i in range(n_samples):
            val = int(12000 * math.sin(2 * math.pi * 440.0 * i / sr))
            frames.extend(struct.pack("<h", val))
        wf.writeframes(bytes(frames))
    return buf.getvalue()


def _make_test_pdf() -> bytes:
    buf = io.BytesIO()
    c = pdf_canvas.Canvas(buf)
    c.setTitle("PROOFAI Test Document")
    c.drawString(72, 750, "In 2025, the global digital provenance standard C2PA reached version 2.1.")
    c.drawString(72, 730, "According to https://c2pa.org/specifications/ the cryptographic manifest tracks edits.")
    c.showPage()
    c.save()
    return buf.getvalue()


@pytest.fixture
async def client(tmp_path, monkeypatch):
    monkeypatch.setenv("APP_ENV", "test")
    monkeypatch.setenv("DATABASE_URL", f"sqlite+aiosqlite:///{tmp_path / 'test.db'}")
    monkeypatch.setenv("SYNC_DATABASE_URL", f"sqlite:///{tmp_path / 'test.db'}")
    monkeypatch.setenv("LOCAL_STORAGE_DIR", str(tmp_path / "storage"))
    monkeypatch.setenv("STORAGE_BACKEND", "local")
    monkeypatch.setenv("CELERY_TASK_ALWAYS_EAGER", "true")
    monkeypatch.setenv("JWT_SECRET", "test_super_secret_key_for_proofai_unit_tests_only_123456")

    from app.config import get_settings
    from app.services.storage import reset_storage_cache

    get_settings.cache_clear()
    reset_storage_cache()

    import importlib

    import app.database as db_mod
    import app.main as main_mod

    importlib.reload(db_mod)
    importlib.reload(main_mod)

    from app.models import Base

    async with db_mod.engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    transport = ASGITransport(app=main_mod.app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as ac:
        yield ac

    await db_mod.engine.dispose()


@pytest.mark.asyncio
async def test_full_end_to_end_platform_flow(client: AsyncClient):
    # 1. Health & public plans
    h = await client.get("/api/v1/health")
    assert h.status_code == 200
    assert h.json()["status"] == "ok"

    plans = await client.get("/api/v1/billing/plans")
    assert plans.status_code == 200
    assert len(plans.json()["plans"]) == 4

    # 2. Register + Email Verification + Auth Me
    reg = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "analyst@example.com",
            "password": "StrongPassword!2026",
            "full_name": "Elena Vance",
            "organization_name": "Vance Digital Forensics",
        },
    )
    assert reg.status_code == 201
    reg_body = reg.json()
    token = reg_body["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    verify = await client.post(
        "/api/v1/auth/verify-email",
        json={"token": reg_body["dev_email_verification_token"]},
    )
    assert verify.status_code == 200

    me = await client.get("/api/v1/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["user"]["email_verified"] is True

    # 3. Empty dashboard overview has zero fabricated metrics and all 11 models ready
    dash0 = await client.get("/api/v1/dashboard/overview", headers=headers)
    assert dash0.status_code == 200
    assert dash0.json()["metrics"]["total_investigations"] == 0
    models_list = dash0.json()["models"]
    assert len(models_list) == 11
    assert all(m["status"] == "ready" for m in models_list)

    public_models = await client.get("/api/v1/models")
    assert public_models.status_code == 200
    assert len(public_models.json()) == 11
    assert len({m["key"] for m in public_models.json()}) == 11
    assert all(m["status"] == "ready" for m in public_models.json())

    # 4. Upload Image Investigation -> ELA + FFT + Provenance + Report PDF
    jpeg_bytes = _make_test_jpeg()
    img_res = await client.post(
        "/api/v1/investigations",
        headers=headers,
        files={"file": ("evidence_sample.jpg", jpeg_bytes, "image/jpeg")},
        data={"title": "Press Photo Authenticity Audit"},
    )
    assert img_res.status_code == 201
    img_inv_id = img_res.json()["id"]
    assert img_res.json()["status"] == "completed"

    detail = await client.get(f"/api/v1/investigations/{img_inv_id}", headers=headers)
    assert detail.status_code == 200
    d_json = detail.json()
    assert d_json["overall_assessment"] is not None
    assert d_json["provenance"]["verification_status"] == "no_credentials_found"
    module_names = {m["module_name"] for m in d_json["analysis_results"]}
    assert "image_forensics" in module_names
    assert "image_neural_classifier" in module_names
    assert "provenance" in module_names
    img_ml_res = next(m for m in d_json["analysis_results"] if m["module_name"] == "image_neural_classifier")
    assert img_ml_res["execution_status"] == "completed"
    assert img_ml_res["confidence_score"] is not None

    # Verify generated ELA heatmap PNG is retrievable
    ela_resp = await client.get(
        f"/api/v1/investigations/{img_inv_id}/artifacts/ela_heatmap.png",
        headers=headers,
    )
    assert ela_resp.status_code == 200
    assert ela_resp.headers["content-type"] == "image/png"

    # Generate and download real PDF report
    rep_resp = await client.post(
        f"/api/v1/investigations/{img_inv_id}/reports?format=pdf",
        headers=headers,
    )
    assert rep_resp.status_code == 201
    pdf_dl = await client.get(rep_resp.json()["download_url"], headers=headers)
    assert pdf_dl.status_code == 200
    assert pdf_dl.content[:5] == b"%PDF-"

    # 5. Upload WAV Audio Investigation -> STFT Spectrogram
    wav_res = await client.post(
        "/api/v1/investigations",
        headers=headers,
        files={"file": ("recording.wav", _make_test_wav(), "audio/wav")},
        data={"title": "Voice Clip Spectral Check"},
    )
    assert wav_res.status_code == 201
    wav_id = wav_res.json()["id"]
    spec_resp = await client.get(
        f"/api/v1/investigations/{wav_id}/artifacts/spectrogram.png",
        headers=headers,
    )
    assert spec_resp.status_code == 200

    # 6. Upload PDF Document Investigation -> Metadata + Text + Claims
    pdf_res = await client.post(
        "/api/v1/investigations",
        headers=headers,
        files={"file": ("briefing.pdf", _make_test_pdf(), "application/pdf")},
        data={"title": "Leaked Briefing Document"},
    )
    assert pdf_res.status_code == 201
    pdf_detail = (await client.get(f"/api/v1/investigations/{pdf_res.json()['id']}", headers=headers)).json()
    assert len(pdf_detail["claims"]) >= 1

    # Add an analyst source to the extracted claim
    claim_id = pdf_detail["claims"][0]["id"]
    src_resp = await client.post(
        f"/api/v1/investigations/{pdf_res.json()['id']}/claims/{claim_id}/sources",
        headers=headers,
        json={
            "title": "C2PA Technical Specification 2.1",
            "url": "https://c2pa.org/specifications/",
            "stance": "supporting",
            "publisher": "Coalition for Content Provenance and Authenticity",
        },
    )
    assert src_resp.status_code == 201
    assert src_resp.json()["claim_status"] == "supported"

    # 7. Reject spoofed executable disguised as .jpg
    bad_upload = await client.post(
        "/api/v1/investigations",
        headers=headers,
        files={"file": ("malware.jpg", b"MZ\x90\x00\x03\x00fake_exe_header", "image/jpeg")},
    )
    assert bad_upload.status_code == 400

    # 8. Dashboard reflects exact real counts (3 investigations)
    dash1 = await client.get("/api/v1/dashboard/overview", headers=headers)
    assert dash1.status_code == 200
    assert dash1.json()["metrics"]["total_investigations"] == 3

    # 9. Email transport status, test delivery, & unconfigured PDF email check
    email_st = await client.get("/api/v1/auth/email/status", headers=headers)
    assert email_st.status_code == 200
    assert "configured" in email_st.json()

    email_test = await client.post("/api/v1/auth/email/test", headers=headers, json={})
    assert email_test.status_code == 200
    assert email_test.json()["status"] in ("unconfigured", "test_skipped")

    unconf_email_rep = await client.post(
        f"/api/v1/investigations/{img_inv_id}/email-report",
        headers=headers,
        json={"recipient_email": "editor@example.com", "analyst_note": "Urgent review"},
    )
    assert unconf_email_rep.status_code == 503

    # 10. Admin overview & Billing honest unconfigured checkout check
    admin_resp = await client.get("/api/v1/admin/overview", headers=headers)
    assert admin_resp.status_code == 200
    assert admin_resp.json()["stats"]["active_investigations"] == 3

    checkout_resp = await client.post(
        "/api/v1/billing/checkout",
        headers=headers,
        json={"plan_tier": "PRO"},
    )
    assert checkout_resp.status_code == 503

    # 10. Delete investigation cleans up cleanly
    del_resp = await client.delete(f"/api/v1/investigations/{img_inv_id}", headers=headers)
    assert del_resp.status_code == 200
    dash2 = await client.get("/api/v1/dashboard/overview", headers=headers)
    assert dash2.json()["metrics"]["total_investigations"] == 2
