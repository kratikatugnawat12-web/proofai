from __future__ import annotations

import os
import re
import tempfile
import time
from dataclasses import dataclass, field
from typing import Any

from app.forensics.contracts import EvidenceObservation, ForensicModuleResult

_SAFE_ATTR = rb"[\x20-\x21\x23-\x3b\x3d\x3f-\x7e]"  # printable ASCII excluding ", <, >
XMP_CREATOR_RE = re.compile(rb"xmp:CreatorTool[^>]{0,80}>(" + _SAFE_ATTR + rb"{1,180})<", re.IGNORECASE)
XMP_CREATOR_ATTR_RE = re.compile(rb'xmp:CreatorTool="(' + _SAFE_ATTR + rb'{1,180})"', re.IGNORECASE)
XMP_ACTION_RE = re.compile(rb'stEvt:action="(' + _SAFE_ATTR + rb'{1,80})"', re.IGNORECASE)
XMP_SOFTWARE_AGENT_RE = re.compile(rb'stEvt:softwareAgent="(' + _SAFE_ATTR + rb'{1,160})"', re.IGNORECASE)
XMP_WHEN_RE = re.compile(rb'stEvt:when="(' + _SAFE_ATTR + rb'{1,80})"', re.IGNORECASE)
IPTC_DIGITAL_SOURCE_URL_RE = re.compile(
    rb"https?://cv\.iptc\.org/newscodes/digitalsourcetype/[A-Za-z0-9_./-]{2,120}",
    re.IGNORECASE,
)
XMP_DIGITAL_SOURCE_RE = re.compile(
    rb'DigitalSourceType(?:\s*=\s*"|[^>]{0,40}>)(' + _SAFE_ATTR + rb'{3,160}?)(?:"|<)',
    re.IGNORECASE,
)


def _clean_text(val: str | None, max_len: int = 220) -> str | None:
    if not val:
        return None
    cleaned = "".join(ch for ch in val if ch >= " " and ch != "\x7f").strip()
    return cleaned[:max_len] if cleaned else None


@dataclass
class ProvenanceInspection:
    c2pa_detected: bool
    verification_status: str
    signature_valid: bool | None
    claim_generator: str | None
    issuer: str | None
    signing_time: str | None
    actions: list[dict[str, Any]] = field(default_factory=list)
    assertions: dict[str, Any] = field(default_factory=dict)
    raw_manifest: dict[str, Any] = field(default_factory=dict)
    limitations_note: str = ""


def _inspect_xmp_history(data: bytes) -> tuple[str | None, list[dict[str, Any]], str | None]:
    creator = None
    m1 = XMP_CREATOR_RE.search(data) or XMP_CREATOR_ATTR_RE.search(data)
    if m1:
        creator = _clean_text(m1.group(1).decode("utf-8", errors="ignore"), 180)

    digital_source = None
    m_iptc = IPTC_DIGITAL_SOURCE_URL_RE.search(data)
    if m_iptc:
        digital_source = _clean_text(m_iptc.group(0).decode("utf-8", errors="ignore"), 180)
    else:
        m_ds = XMP_DIGITAL_SOURCE_RE.search(data)
        if m_ds:
            digital_source = _clean_text(m_ds.group(1).decode("utf-8", errors="ignore"), 180)

    actions_raw = [_clean_text(m.group(1).decode("utf-8", errors="ignore"), 80) for m in XMP_ACTION_RE.finditer(data)]
    agents_raw = [_clean_text(m.group(1).decode("utf-8", errors="ignore"), 160) for m in XMP_SOFTWARE_AGENT_RE.finditer(data)]
    when_raw = [_clean_text(m.group(1).decode("utf-8", errors="ignore"), 80) for m in XMP_WHEN_RE.finditer(data)]

    actions: list[dict[str, Any]] = []
    for i, act in enumerate(actions_raw[:25]):
        if not act:
            continue
        actions.append(
            {
                "action": act,
                "software_agent": agents_raw[i] if i < len(agents_raw) else None,
                "when": when_raw[i] if i < len(when_raw) else None,
            }
        )
    return creator, actions, digital_source


def run_provenance_inspection(
    data: bytes,
    filename: str,
    mime_type: str,
) -> tuple[ForensicModuleResult, ProvenanceInspection]:
    """Inspect C2PA Content Credentials (via c2pa-python when installed, plus JUMBF/XMP binary inspection)."""
    t0 = time.perf_counter()
    xmp_creator, xmp_actions, digital_source = _inspect_xmp_history(data)

    # Try full cryptographic C2PA SDK verification first if installed
    sdk_available = False
    try:
        import io
        import json

        import c2pa

        sdk_available = True
        manifest_str = None
        try:
            reader = c2pa.Reader(mime_type, io.BytesIO(data))
            manifest_str = reader.json()
        except Exception:
            ext = os.path.splitext(filename)[1] or ".bin"
            tmp_path = None
            try:
                with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
                    tmp.write(data)
                    tmp_path = tmp.name
                reader = c2pa.Reader.from_file(tmp_path)
                manifest_str = reader.json()
            except Exception:
                manifest_str = None
            finally:
                if tmp_path and os.path.exists(tmp_path):
                    os.unlink(tmp_path)

        if manifest_str:
            manifest = json.loads(manifest_str)
            active_label = manifest.get("active_manifest")
            active = (manifest.get("manifests") or {}).get(active_label, {}) if active_label else {}
            val_status = manifest.get("validation_status") or []
            has_errors = any(
                "invalid" in str(v.get("code", "")).lower() or "mismatch" in str(v.get("code", "")).lower()
                for v in val_status
            )
            sig_info = active.get("signature_info") or {}
            inspection = ProvenanceInspection(
                c2pa_detected=True,
                verification_status="signature_invalid" if has_errors else "provenance_verified",
                signature_valid=not has_errors,
                claim_generator=_clean_text(active.get("claim_generator"), 180) or xmp_creator,
                issuer=_clean_text(sig_info.get("issuer"), 180),
                signing_time=_clean_text(sig_info.get("time"), 80),
                actions=xmp_actions,
                assertions={
                    "active_manifest": active_label,
                    "validation_status": val_status,
                    "digital_source_type": digital_source,
                    "c2pa_sdk_verified": True,
                },
                raw_manifest=manifest,
                limitations_note="Verified cryptographically with c2pa-python against embedded manifest signatures.",
            )
            return _build_provenance_result(inspection, t0, sdk_used=True), inspection
    except ImportError:
        pass

    # Binary JUMBF / C2PA box detection (JPEG APP11, PNG caBX, ISOBMFF uuid/jumb)
    has_jumbf_c2pa = (
        (b"jumb" in data and (b"c2pa" in data or b"c2cl" in data or b"c2ma" in data))
        or b"caBX" in data
        or b"urn:c2pa:" in data
    )

    if has_jumbf_c2pa:
        inspection = ProvenanceInspection(
            c2pa_detected=True,
            verification_status="manifest_present_unverified",
            signature_valid=None,
            claim_generator=xmp_creator,
            issuer=None,
            signing_time=None,
            actions=xmp_actions,
            assertions={"jumbf_c2pa_marker_found": True, "digital_source_type": digital_source},
            raw_manifest={"note": "C2PA JUMBF container markers detected; install c2pa-python for cryptographic X.509 verification."},
            limitations_note=(
                "Structural C2PA JUMBF container markers were detected, but cryptographic signature validation "
                "requires the optional c2pa-python SDK (see requirements-ml.txt)."
            ),
        )
    else:
        inspection = ProvenanceInspection(
            c2pa_detected=False,
            verification_status="no_credentials_found",
            signature_valid=None,
            claim_generator=xmp_creator,
            issuer=None,
            signing_time=None,
            actions=xmp_actions,
            assertions={
                "jumbf_c2pa_marker_found": False,
                "xmp_history_events": len(xmp_actions),
                "digital_source_type": digital_source,
            },
            raw_manifest={},
            limitations_note=(
                "No C2PA Content Credentials were embedded in this file. Most cameras, smartphones, and social platforms "
                "strip or do not yet emit C2PA credentials; absence of provenance NEVER implies the content is fake or manipulated."
            ),
        )

    return _build_provenance_result(inspection, t0, sdk_used=sdk_available), inspection


def _build_provenance_result(
    insp: ProvenanceInspection,
    t0: float,
    sdk_used: bool,
) -> ForensicModuleResult:
    evidence: list[EvidenceObservation] = []

    if insp.verification_status == "provenance_verified":
        evidence.append(
            EvidenceObservation(
                category="provenance",
                severity="info",
                title="C2PA Content Credentials cryptographically verified",
                detail=(
                    f"Valid C2PA manifest detected. Claim generator: '{insp.claim_generator or 'unknown'}', "
                    f"Issuer: '{insp.issuer or 'unknown'}'."
                ),
                metric_value="C2PA Verified",
            )
        )
    elif insp.verification_status == "signature_invalid":
        evidence.append(
            EvidenceObservation(
                category="provenance",
                severity="high",
                title="C2PA manifest signature verification failed",
                detail="Embedded C2PA manifest failed integrity/signature checks, indicating post-signing modification or corrupted credentials.",
                metric_value="Signature Invalid",
            )
        )
    elif insp.verification_status == "manifest_present_unverified":
        evidence.append(
            EvidenceObservation(
                category="provenance",
                severity="low",
                title="C2PA JUMBF container detected (signature not yet verified)",
                detail=insp.limitations_note,
                metric_value="Manifest Detected",
            )
        )
    else:
        evidence.append(
            EvidenceObservation(
                category="provenance",
                severity="info",
                title="No verifiable C2PA Content Credentials found",
                detail=insp.limitations_note,
                metric_value="No C2PA",
            )
        )

    if insp.claim_generator or insp.actions:
        evidence.append(
            EvidenceObservation(
                category="metadata",
                severity="info",
                title="XMP CreatorTool / Editing history metadata found",
                detail=(
                    f"CreatorTool: '{insp.claim_generator or 'not recorded'}'; "
                    f"XMP history events: {len(insp.actions)}."
                ),
                metric_value=f"{len(insp.actions)} XMP events",
            )
        )

    if insp.assertions.get("digital_source_type"):
        ds = str(insp.assertions["digital_source_type"])
        is_ai_ds = "trainedalgorithmic" in ds.lower() or "compositewith" in ds.lower()
        evidence.append(
            EvidenceObservation(
                category="provenance",
                severity="high" if is_ai_ds else "info",
                title="IPTC DigitalSourceType assertion found",
                detail=f"Embedded DigitalSourceType metadata declares: '{ds}'.",
                metric_value=ds[:60],
            )
        )

    return ForensicModuleResult(
        module_name="provenance",
        model_key="provenance_c2pa_inspector_v1",
        model_name="PROOFAI C2PA & XMP Content Credentials Verifier",
        model_version="1.1.0",
        execution_status="completed" if (sdk_used or insp.verification_status != "manifest_present_unverified") else "baseline_only",
        prediction_label=insp.verification_status,
        confidence_score=None,
        confidence_band="high" if insp.verification_status in ("provenance_verified", "signature_invalid") else "low",
        observations={
            "c2pa_detected": insp.c2pa_detected,
            "verification_status": insp.verification_status,
            "signature_valid": insp.signature_valid,
            "claim_generator": insp.claim_generator,
            "issuer": insp.issuer,
            "signing_time": insp.signing_time,
            "xmp_actions": insp.actions,
            "assertions": insp.assertions,
        },
        technical_explanation=(
            f"Inspected binary JUMBF/C2PA credential structures and XMP history records. "
            f"Status: {insp.verification_status}."
        ),
        limitations=[
            insp.limitations_note,
            "XMP metadata can be edited or stripped by software and does not carry cryptographic proof unless signed inside a verified C2PA manifest.",
        ],
        evidence_items=evidence,
        duration_ms=int((time.perf_counter() - t0) * 1000),
    )
