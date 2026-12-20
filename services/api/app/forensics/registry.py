from __future__ import annotations

import importlib.util
from pathlib import Path
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.forensics.contracts import ModelSpec
from app.models import DetectionModel


def _pkg_available(module_name: str) -> bool:
    return importlib.util.find_spec(module_name) is not None


def inspect_runtime_capabilities() -> dict[str, bool]:
    settings = get_settings()
    cache_dir = Path(settings.ml_cache_dir)
    return {
        "pillow": _pkg_available("PIL"),
        "numpy": _pkg_available("numpy"),
        "scipy": _pkg_available("scipy"),
        "opencv": _pkg_available("cv2"),
        "mutagen": _pkg_available("mutagen"),
        "pypdf": _pkg_available("pypdf"),
        "reportlab": _pkg_available("reportlab"),
        "torch": _pkg_available("torch"),
        "transformers": _pkg_available("transformers"),
        "librosa": _pkg_available("librosa"),
        "c2pa_sdk": _pkg_available("c2pa"),
        "ml_cache_present": cache_dir.exists() and any(cache_dir.iterdir()),
        "google_fact_check_configured": bool(settings.google_fact_check_api_key),
        "tavily_configured": bool(settings.tavily_api_key),
        "brave_configured": bool(settings.brave_search_api_key),
    }


def build_model_catalog() -> list[tuple[ModelSpec, str, dict[str, Any]]]:
    caps = inspect_runtime_capabilities()
    settings = get_settings()

    torch_hf_ready = caps["torch"] and caps["transformers"] and (
        caps["ml_cache_present"] or settings.ml_allow_remote_download
    )
    img_neural_status = (
        "ready"
        if (torch_hf_ready and bool(settings.image_detector_model_id))
        else "weights_unavailable"
    )
    vid_neural_status = (
        "ready"
        if (torch_hf_ready and bool(settings.video_frame_detector_model_id))
        else "weights_unavailable"
    )
    aud_neural_status = (
        "ready"
        if (torch_hf_ready and bool(settings.audio_detector_model_id))
        else "weights_unavailable"
    )
    txt_neural_status = (
        "ready"
        if (torch_hf_ready and bool(settings.text_detector_model_id))
        else "weights_unavailable"
    )
    context_ready = (
        caps["google_fact_check_configured"]
        or caps["tavily_configured"]
        or caps["brave_configured"]
    )

    entries: list[tuple[ModelSpec, str, dict[str, Any]]] = [
        (
            ModelSpec(
                key="image_forensic_ela_fft_v1",
                name="PROOFAI Image Signal Forensics (EXIF + ELA + 2D-FFT + Noise)",
                version="1.0.0",
                modality="image",
                model_type="deterministic_forensic",
                provider="PROOFAI Core",
                limitations_summary=(
                    "ELA and frequency analysis are sensitive to legitimate social-media recompression, "
                    "resizing, and camera post-processing; anomalies indicate areas for review rather than proof of forgery."
                ),
                eval_notes={
                    "methods": ["EXIF/Container Audit", "Error Level Analysis (Q=90)", "2D FFT Radial Spectrum", "Block Laplacian Noise Variance"],
                    "calibrated_probability": False,
                },
            ),
            "ready" if (caps["pillow"] and caps["numpy"]) else "degraded",
            {"pillow": caps["pillow"], "numpy": caps["numpy"], "scipy": caps["scipy"]},
        ),
        (
            ModelSpec(
                key="image_neural_ai_classifier",
                name=f"Neural AI-Image Classifier ({settings.image_detector_model_id or 'unconfigured'})",
                version="1.0.0",
                modality="image",
                model_type="ml_classifier",
                provider="PyTorch / Hugging Face",
                limitations_summary=(
                    "Requires PyTorch, Transformers, and locally cached or explicitly permitted model weights. "
                    "Reports UNAVAILABLE when weights are absent; never emits placeholder scores."
                ),
                eval_notes={
                    "architecture": "ViT / EfficientNet pluggable contract",
                    "model_id": settings.image_detector_model_id or None,
                    "allow_remote_download": settings.ml_allow_remote_download,
                },
            ),
            img_neural_status,
            {"torch": caps["torch"], "transformers": caps["transformers"]},
        ),
        (
            ModelSpec(
                key="video_temporal_opencv_v1",
                name="PROOFAI Video Temporal & Facial Consistency Forensics",
                version="1.0.0",
                modality="video",
                model_type="deterministic_forensic",
                provider="PROOFAI Core (OpenCV)",
                limitations_summary=(
                    "Samples keyframes for temporal discontinuities, motion variance, and facial-region sharpness drift. "
                    "Heavy compression, scene cuts, and camera shake can elevate anomaly metrics."
                ),
                eval_notes={
                    "methods": ["Keyframe Extraction", "Frame-to-Frame Luminance/Edge Continuity", "Haar Face Sharpness Ratio"],
                },
            ),
            "ready" if (caps["opencv"] and caps["numpy"]) else "degraded",
            {"opencv": caps["opencv"], "numpy": caps["numpy"]},
        ),
        (
            ModelSpec(
                key="video_neural_deepfake_classifier",
                name=f"Neural Deepfake Frame Classifier ({settings.video_frame_detector_model_id or 'unconfigured'})",
                version="1.0.0",
                modality="video",
                model_type="ml_classifier",
                provider="PyTorch / Xception-ViT Contract",
                limitations_summary=(
                    "Requires configured pretrained deepfake classifier weights. Reports UNAVAILABLE if weights are not loaded."
                ),
                eval_notes={"model_id": settings.video_frame_detector_model_id or None},
            ),
            vid_neural_status,
            {"torch": caps["torch"], "transformers": caps["transformers"]},
        ),
        (
            ModelSpec(
                key="audio_spectral_forensics_v1",
                name="PROOFAI Audio Spectral & Metadata Forensics",
                version="1.0.0",
                modality="audio",
                model_type="deterministic_forensic",
                provider="PROOFAI Core (SciPy/Mutagen)",
                limitations_summary=(
                    "Inspects container metadata, STFT spectrogram, high-frequency band cutoffs, spectral flatness, "
                    "and noise-floor consistency. Aggressive MP3/telephony compression mimics vocoder rolloffs."
                ),
                eval_notes={"methods": ["Mutagen Metadata", "STFT Spectrogram", "Spectral Flatness & Rolloff", "Silence Floor Analysis"]},
            ),
            "ready" if (caps["numpy"] and caps["scipy"]) else "degraded",
            {"scipy": caps["scipy"], "mutagen": caps["mutagen"], "librosa": caps["librosa"]},
        ),
        (
            ModelSpec(
                key="audio_neural_voice_classifier",
                name=f"Neural Synthetic Speech Classifier ({settings.audio_detector_model_id or 'unconfigured'})",
                version="1.0.0",
                modality="audio",
                model_type="ml_classifier",
                provider="PyTorch / Wav2Vec2 Contract",
                limitations_summary=(
                    "Requires Wav2Vec2/ASVspoof weights. Reports UNAVAILABLE when local weights are absent."
                ),
                eval_notes={"model_id": settings.audio_detector_model_id or None},
            ),
            aud_neural_status,
            {"torch": caps["torch"], "transformers": caps["transformers"]},
        ),
        (
            ModelSpec(
                key="text_stylometry_claims_v1",
                name="PROOFAI Stylometric, Burstiness & Claim Extraction Engine",
                version="1.0.0",
                modality="text",
                model_type="deterministic_forensic",
                provider="PROOFAI Core",
                limitations_summary=(
                    "Measures sentence burstiness, lexical diversity, repetition, entropy proxy, and extracts candidate factual claims "
                    "and citations. Stylometric uniformity can occur in formal or non-native human writing and is never sole proof of AI authorship."
                ),
                eval_notes={"methods": ["Sentence Burstiness", "Windowed Lexical Diversity", "N-gram Repetition", "Factual Claim & Citation Extraction"]},
            ),
            "ready",
            {"deterministic": True},
        ),
        (
            ModelSpec(
                key="text_neural_ai_classifier",
                name=f"Neural AI-Text Classifier ({settings.text_detector_model_id or 'unconfigured'})",
                version="1.0.0",
                modality="text",
                model_type="ml_classifier",
                provider="Hugging Face Transformers",
                limitations_summary=(
                    "Requires locally cached or enabled transformer classifier weights. Reports UNAVAILABLE if unconfigured."
                ),
                eval_notes={"model_id": settings.text_detector_model_id or None},
            ),
            txt_neural_status,
            {"torch": caps["torch"], "transformers": caps["transformers"]},
        ),
        (
            ModelSpec(
                key="document_pdf_forensics_v1",
                name="PROOFAI PDF Structure, Metadata & Embedded Media Inspector",
                version="1.0.0",
                modality="document",
                model_type="deterministic_forensic",
                provider="PROOFAI Core (pypdf)",
                limitations_summary=(
                    "Audits PDF metadata, revision/incremental-update markers, embedded images, and forwards extracted text "
                    "for linguistic and claim analysis."
                ),
                eval_notes={"methods": ["PDF Trailer/Metadata Audit", "Incremental Update Check", "Embedded Image Extraction", "Text Extraction"]},
            ),
            "ready" if caps["pypdf"] else "degraded",
            {"pypdf": caps["pypdf"]},
        ),
        (
            ModelSpec(
                key="provenance_c2pa_inspector_v1",
                name="PROOFAI C2PA & XMP Content Credentials Verifier",
                version="1.0.0",
                modality="provenance",
                model_type="provenance_verifier",
                provider="c2pa-python / JUMBF+XMP Inspector",
                limitations_summary=(
                    "Verifies cryptographic C2PA signatures when c2pa-python is installed; otherwise performs structural JUMBF/XMP "
                    "credential detection without falsely claiming cryptographic verification. Absence of C2PA never proves manipulation."
                ),
                eval_notes={"c2pa_sdk_installed": caps["c2pa_sdk"]},
            ),
            "ready" if caps["c2pa_sdk"] else "baseline_only",
            {"c2pa_sdk": caps["c2pa_sdk"]},
        ),
        (
            ModelSpec(
                key="context_verification_connector_v1",
                name="PROOFAI Contextual Evidence & Source Verification",
                version="1.0.0",
                modality="context",
                model_type="verification_connector",
                provider="Google Fact Check / Tavily / Brave / Analyst Sources",
                limitations_summary=(
                    "Queries configured external fact-check/search APIs and incorporates analyst-submitted sources. "
                    "When no external API keys are configured, claims remain marked UNABLE_TO_VERIFY rather than false."
                ),
                eval_notes={
                    "google_fact_check": caps["google_fact_check_configured"],
                    "tavily": caps["tavily_configured"],
                    "brave": caps["brave_configured"],
                },
            ),
            "ready" if context_ready else "baseline_only",
            {"external_connectors_configured": context_ready},
        ),
    ]
    return entries


async def sync_model_registry(db: AsyncSession) -> dict[str, DetectionModel]:
    """Upsert current runtime model registry descriptors into PostgreSQL/SQLite."""
    catalog = build_model_catalog()
    result_map: dict[str, DetectionModel] = {}
    for spec, status, runtime_meta in catalog:
        stmt = select(DetectionModel).where(
            DetectionModel.key == spec.key,
            DetectionModel.version == spec.version,
        )
        existing = (await db.execute(stmt)).scalar_one_or_none()
        combined_meta = {**spec.eval_notes, "runtime": runtime_meta}
        if existing:
            existing.name = spec.name
            existing.status = status
            existing.limitations_summary = spec.limitations_summary
            existing.metadata_json = combined_meta
            result_map[spec.key] = existing
        else:
            model = DetectionModel(
                key=spec.key,
                name=spec.name,
                version=spec.version,
                modality=spec.modality,
                model_type=spec.model_type,
                provider=spec.provider,
                status=status,
                limitations_summary=spec.limitations_summary,
                metadata_json=combined_meta,
            )
            db.add(model)
            result_map[spec.key] = model
    await db.commit()
    return result_map
