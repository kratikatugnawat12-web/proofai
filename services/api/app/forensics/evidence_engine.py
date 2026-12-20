from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from app.forensics.contracts import ForensicModuleResult

ASSESSMENT_DEFINITIONS: dict[str, dict[str, str]] = {
    "provenance_verified": {
        "label": "Provenance Verified",
        "tone": "verified",
        "description": "Cryptographic C2PA Content Credentials were detected and verified without strong conflicting manipulation indicators.",
    },
    "ai_generated_indicators": {
        "label": "AI-Generated Indicators",
        "tone": "amber",
        "description": "Metadata assertions, neural classifiers, or stylometric/spectral signals indicate likely synthetic generation. Synthetic content is not automatically false.",
    },
    "potentially_manipulated": {
        "label": "Potentially Manipulated",
        "tone": "alert",
        "description": "Forensic signal analysis, metadata inconsistencies, or invalid provenance signatures indicate potential alteration or splicing.",
    },
    "contextually_disputed": {
        "label": "Contextually Disputed",
        "tone": "amber",
        "description": "Linked external or analyst sources present conflicting evidence regarding factual claims in this content.",
    },
    "potentially_misleading": {
        "label": "Potentially Misleading",
        "tone": "alert",
        "description": "One or more factual claims are contradicted by linked independent sources.",
    },
    "authenticity_unverified": {
        "label": "Authenticity Unverified",
        "tone": "neutral",
        "description": "No verifiable provenance credentials were found and no strong manipulation anomalies exceeded forensic thresholds.",
    },
    "insufficient_evidence": {
        "label": "Insufficient Evidence",
        "tone": "neutral",
        "description": "Available signals, sample length, or active detection models are insufficient to reach a stronger forensic assessment.",
    },
}


@dataclass
class UnifiedAssessment:
    overall_assessment: str
    assessment_label: str
    confidence_band: str
    summary_note: str
    evidence_summary: dict[str, Any]


def aggregate_evidence(
    *,
    modality: str,
    module_results: list[ForensicModuleResult],
    claims_data: list[dict[str, Any]],
) -> UnifiedAssessment:
    """Unified Evidence Aggregation Engine.

    Strictly separates Detection, Metadata, Provenance, and Contextual evidence.
    Never blindly averages model probabilities and never equates missing provenance or AI generation with falsehood.
    """
    detection_pillar: list[dict[str, Any]] = []
    metadata_pillar: list[dict[str, Any]] = []
    provenance_pillar: list[dict[str, Any]] = []
    contextual_pillar: list[dict[str, Any]] = []

    reasoning: list[str] = []
    all_limitations: list[str] = []

    has_verified_c2pa = False
    has_invalid_c2pa = False
    has_ai_strong_indicator = False
    has_manipulation_indicator = False
    has_contradicted_claim = False
    has_disputed_claim = False
    neural_unavailable_count = 0
    completed_forensic_modules = 0

    for res in module_results:
        for lim in res.limitations:
            if lim not in all_limitations:
                all_limitations.append(lim)

        if res.execution_status == "model_unavailable":
            neural_unavailable_count += 1
        elif res.execution_status in ("completed", "baseline_only"):
            completed_forensic_modules += 1

        if res.module_name == "provenance":
            status = res.prediction_label or "no_credentials_found"
            provenance_pillar.append(
                {
                    "module": res.module_name,
                    "status": res.execution_status,
                    "finding": status,
                    "explanation": res.technical_explanation,
                }
            )
            if status == "provenance_verified":
                has_verified_c2pa = True
                reasoning.append("Provenance: Cryptographic C2PA Content Credentials verified.")
            elif status == "signature_invalid":
                has_invalid_c2pa = True
                has_manipulation_indicator = True
                reasoning.append("Provenance: Embedded C2PA manifest failed signature verification.")
            elif status == "manifest_present_unverified":
                reasoning.append("Provenance: C2PA JUMBF container detected; cryptographic validation requires c2pa-python SDK.")
            else:
                reasoning.append("Provenance: No C2PA credentials embedded (absence of provenance does not imply forgery).")

            ds = str((res.observations.get("assertions") or {}).get("digital_source_type") or "")
            if "trainedalgorithmic" in ds.lower():
                has_ai_strong_indicator = True
                reasoning.append(f"Provenance metadata: IPTC DigitalSourceType declares algorithmic generation ({ds}).")

        elif res.module_name == "contextual_verification":
            contextual_pillar.append(
                {
                    "module": res.module_name,
                    "status": res.execution_status,
                    "finding": res.prediction_label,
                    "explanation": res.technical_explanation,
                    "claim_count": len(claims_data),
                }
            )
        else:
            # Split observations into Detection vs Metadata
            detection_pillar.append(
                {
                    "module": res.module_name,
                    "model": res.model_name,
                    "version": res.model_version,
                    "status": res.execution_status,
                    "finding": res.prediction_label or "not_evaluated",
                    "confidence_score": res.confidence_score,
                    "confidence_band": res.confidence_band,
                    "explanation": res.technical_explanation,
                }
            )

            for ev in res.evidence_items:
                if ev.category == "metadata":
                    metadata_pillar.append(
                        {
                            "title": ev.title,
                            "severity": ev.severity,
                            "detail": ev.detail,
                            "metric": ev.metric_value,
                        }
                    )

            label = (res.prediction_label or "").lower()
            if label in ("synthetic_metadata_marker_detected", "elevated_stylometric_uniformity"):
                has_ai_strong_indicator = True
                reasoning.append(f"Detection ({res.module_name}): {res.technical_explanation}")
            elif res.module_name.endswith("neural_classifier") and res.execution_status == "completed":
                is_negative_or_neutral = label.startswith(
                    ("low_", "no_", "inconclusive_", "insufficient_", "human", "authentic", "real")
                )
                if not is_negative_or_neutral and (res.confidence_score or 0.0) >= 0.7:
                    if any(k in label for k in ("deepfake", "splice", "tamper", "manipulat")):
                        has_manipulation_indicator = True
                        reasoning.append(
                            f"Classifier ({res.model_name}): Output '{res.prediction_label}' ({(res.confidence_score or 0):.1%})."
                        )
                    elif any(k in label for k in ("ai", "artificial", "synthetic", "fake")):
                        has_ai_strong_indicator = True
                        reasoning.append(
                            f"Classifier ({res.model_name}): Output '{res.prediction_label}' ({(res.confidence_score or 0):.1%})."
                        )
            elif label in (
                "manipulation_indicators_present",
                "temporal_or_facial_anomalies_detected",
                "acoustic_anomalies_detected",
                "document_modifications_or_active_markers",
            ):
                has_manipulation_indicator = True
                reasoning.append(f"Forensic Signal ({res.module_name}): {res.prediction_label.replace('_', ' ')}.")

    # Inspect claims contextual status
    for cl in claims_data:
        st = cl.get("verification_status", "")
        if st == "contradicted":
            has_contradicted_claim = True
        elif st == "disputed":
            has_disputed_claim = True

    if has_contradicted_claim:
        reasoning.append("Contextual Evidence: One or more extracted factual claims are contradicted by linked sources.")
    elif has_disputed_claim:
        reasoning.append("Contextual Evidence: Linked sources show conflicting assessments across extracted claims.")
    elif claims_data:
        reasoning.append(f"Contextual Evidence: {len(claims_data)} factual claim(s) extracted; no contradicting sources established.")

    # Epistemic decision hierarchy (transparent, auditable, never blindly averaged)
    if has_invalid_c2pa or has_manipulation_indicator:
        overall = "potentially_manipulated"
        conf_band = "high" if has_invalid_c2pa else "moderate"
    elif has_contradicted_claim:
        overall = "potentially_misleading"
        conf_band = "moderate"
    elif has_disputed_claim:
        overall = "contextually_disputed"
        conf_band = "moderate"
    elif has_ai_strong_indicator:
        overall = "ai_generated_indicators"
        conf_band = "moderate"
    elif has_verified_c2pa:
        overall = "provenance_verified"
        conf_band = "high"
    elif completed_forensic_modules == 0 or (
        modality == "text"
        and any(r.prediction_label == "insufficient_text_length" for r in module_results)
    ):
        overall = "insufficient_evidence"
        conf_band = "low"
    else:
        overall = "authenticity_unverified"
        conf_band = "low"

    meta_def = ASSESSMENT_DEFINITIONS[overall]
    summary_note = (
        f"{meta_def['label']}: {meta_def['description']}"
    )
    if neural_unavailable_count > 0:
        reasoning.append(
            f"Transparency notice: {neural_unavailable_count} optional neural classifier module(s) were UNAVAILABLE "
            "in this runtime and excluded from scoring."
        )

    evidence_summary = {
        "overall_assessment": overall,
        "assessment_label": meta_def["label"],
        "assessment_tone": meta_def["tone"],
        "confidence_band": conf_band,
        "reasoning": reasoning,
        "pillars": {
            "detection_evidence": detection_pillar,
            "metadata_evidence": metadata_pillar,
            "provenance_evidence": provenance_pillar,
            "contextual_evidence": contextual_pillar,
        },
        "limitations": all_limitations,
        "models_unavailable_count": neural_unavailable_count,
    }

    return UnifiedAssessment(
        overall_assessment=overall,
        assessment_label=meta_def["label"],
        confidence_band=conf_band,
        summary_note=summary_note,
        evidence_summary=evidence_summary,
    )
