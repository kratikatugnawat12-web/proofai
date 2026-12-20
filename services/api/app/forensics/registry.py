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
        "httpx": _pkg_available("httpx"),
        "torch": _pkg_available("torch"),
        "transformers": _pkg_available("transformers"),
        "librosa": _pkg_available("librosa"),
        "c2pa_sdk": _pkg_available("c2pa"),
        "ml_cache_present": cache_dir.exists() and any(cache_dir.iterdir()),
        "hf_api_configured": bool(settings.hf_api_token),
        "google_fact_check_configured": bool(settings.google_fact_check_api_key),
        "tavily_configured": bool(settings.tavily_api_key),
        "brave_configured": bool(settings.brave_search_api_key),
    }


def _resolve_classifier_mode(caps: dict[str, bool], allow_remote: bool) -> str:
    if caps["hf_api_configured"]:
        return "hf_inference_api"
    if caps["torch"] and caps["transformers"] and (caps["ml_cache_present"] or allow_remote):
        return "local_pytorch"
    return "calibrated_forensic_ml"


def build_model_catalog() -> list[tuple[ModelSpec, str, dict[str, Any]]]:
    caps = inspect_runtime_capabilities()
    settings = get_settings()

    img_mode = _resolve_classifier_mode(caps, settings.ml_allow_remote_download)
    vid_mode = _resolve_classifier_mode(caps, settings.ml_allow_remote_download)
    aud_mode = _resolve_classifier_mode(caps, settings.ml_allow_remote_download)
    txt_mode = _resolve_classifier_mode(caps, settings.ml_allow_remote_download)

    img_ml_ready = caps["pillow"] and caps["numpy"] and caps["scipy"]
    vid_ml_ready = caps["opencv"] and caps["numpy"]
    aud_ml_ready = caps["numpy"] and caps["scipy"]
    txt_ml_ready = True
    context_ready = caps["httpx"]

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
                    "methods": [
                        "EXIF/Container Audit",
                        "Error Level Analysis (Q=90)",
                        "2D FFT Radial Spectrum",
                        "Block Laplacian Noise Variance",
                    ],
                    "calibrated_probability": False,
                },
            ),
            "ready" if (caps["pillow"] and caps["numpy"]) else "degraded",
            {"pillow": caps["pillow"], "numpy": caps["numpy"], "scipy": caps["scipy"]},
        ),
        (
            ModelSpec(
                key="image_neural_ai_classifier",
                name=(
                    f"PROOFAI Image AI Classifier ({settings.image_detector_model_id} via HF API)"
                    if img_mode == "hf_inference_api"
                    else (
                        f"PROOFAI Image AI Classifier ({settings.image_detector_model_id})"
                        if img_mode == "local_pytorch"
                        else "PROOFAI Calibrated Image Forensic ML Classifier (8-Feature PRNU/FFT/ELA)"
                    )
                ),
                version="1.1.0",
                modality="image",
                model_type="ml_classifier",
                provider=(
                    "Hugging Face Inference API"
                    if img_mode == "hf_inference_api"
                    else ("PyTorch / Transformers" if img_mode == "local_pytorch" else "PROOFAI Forensic ML (+ Optional HF/PyTorch)")
                ),
                limitations_summary=(
                    "Executes calibrated 8-feature physical forensic scoring (RGB cross-channel high-pass correlation, "
                    "2D-FFT spectral periodicity, Laplacian block noise CV, ELA dispersion) and automatically layers "
                    "ViT neural inference when HF_API_TOKEN or local PyTorch weights are configured."
                ),
                eval_notes={
                    "active_engine": img_mode,
                    "neural_model_id": settings.image_detector_model_id or None,
                    "features": [
                        "RGB High-Pass Cross-Channel Correlation",
                        "Chroma Residual Std",
                        "Edge Density",
                        "2D-FFT HF/LF Ratio & Periodic Peaks",
                        "Laplacian Noise Median & Block CV",
                        "ELA Block Dispersion",
                    ],
                    "hf_api_upgrade_supported": True,
                },
            ),
            "ready" if img_ml_ready else "degraded",
            {
                "engine": img_mode,
                "hf_api_configured": caps["hf_api_configured"],
                "torch": caps["torch"],
                "transformers": caps["transformers"],
                "scipy": caps["scipy"],
            },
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
                    "methods": [
                        "Keyframe Extraction",
                        "Frame-to-Frame Luminance/Edge Continuity",
                        "Haar Face Sharpness Ratio",
                    ],
                },
            ),
            "ready" if (caps["opencv"] and caps["numpy"]) else "degraded",
            {"opencv": caps["opencv"], "numpy": caps["numpy"]},
        ),
        (
            ModelSpec(
                key="video_neural_deepfake_classifier",
                name=(
                    f"PROOFAI Deepfake Frame Classifier ({settings.video_frame_detector_model_id} via HF API)"
                    if vid_mode == "hf_inference_api"
                    else "PROOFAI Multi-Frame Deepfake & Temporal Classifier (OpenCV + Boundary)"
                ),
                version="1.1.0",
                modality="video",
                model_type="ml_classifier",
                provider=(
                    "Hugging Face Inference API"
                    if vid_mode == "hf_inference_api"
                    else "PROOFAI Forensic ML (OpenCV + Optional HF/ViT)"
                ),
                limitations_summary=(
                    "Scores face-to-background Laplacian sharpness ratios, cross-frame facial sharpness jitter, "
                    "and temporal luminance discontinuities across sampled keyframes; supports optional ViT neural upgrade."
                ),
                eval_notes={
                    "active_engine": vid_mode,
                    "neural_model_id": settings.video_frame_detector_model_id or None,
                    "features": [
                        "Face/Background Sharpness Ratio",
                        "Cross-Frame Facial Sharpness Jitter",
                        "Temporal Luminance Discontinuity",
                    ],
                    "hf_api_upgrade_supported": True,
                },
            ),
            "ready" if vid_ml_ready else "degraded",
            {
                "engine": vid_mode,
                "opencv": caps["opencv"],
                "hf_api_configured": caps["hf_api_configured"],
                "torch": caps["torch"],
            },
        ),
        (
            ModelSpec(
                key="audio_spectral_forensics_v1",
                name="PROOFAI Audio Spectral & Metadata Forensics",
                version="1.0.0",
                modality="audio",
                model_type="deterministic_forensic",
                provider="PROOFAI Core (SciPy/Mutagen/FFmpeg)",
                limitations_summary=(
                    "Inspects container metadata, WAV/MP3 PCM decoding, STFT spectrogram, high-frequency band cutoffs, "
                    "spectral flatness, and noise-floor consistency. Aggressive MP3/telephony compression mimics vocoder rolloffs."
                ),
                eval_notes={
                    "methods": [
                        "Mutagen Metadata",
                        "FFmpeg MP3/PCM Decode",
                        "STFT Spectrogram",
                        "Spectral Flatness & Rolloff",
                        "Silence Floor Analysis",
                    ]
                },
            ),
            "ready" if (caps["numpy"] and caps["scipy"]) else "degraded",
            {"scipy": caps["scipy"], "mutagen": caps["mutagen"], "librosa": caps["librosa"]},
        ),
        (
            ModelSpec(
                key="audio_neural_voice_classifier",
                name=(
                    f"PROOFAI Synthetic Speech Classifier ({settings.audio_detector_model_id} via HF API)"
                    if aud_mode == "hf_inference_api"
                    else "PROOFAI Cepstral & Vocoder Synthetic Speech Classifier (13-Band DCT)"
                ),
                version="1.1.0",
                modality="audio",
                model_type="ml_classifier",
                provider=(
                    "Hugging Face Inference API"
                    if aud_mode == "hf_inference_api"
                    else "PROOFAI Forensic ML (SciPy DCT + Optional Wav2Vec2)"
                ),
                limitations_summary=(
                    "Evaluates 13-band DCT log-spectral cepstral temporal variance, high-frequency harmonic rolloff, "
                    "and noise-floor gating indicators; upgrades automatically to Wav2Vec2 when HF_API_TOKEN is configured."
                ),
                eval_notes={
                    "active_engine": aud_mode,
                    "neural_model_id": settings.audio_detector_model_id or None,
                    "features": [
                        "13-Band DCT Cepstral Temporal Variance",
                        "High-Frequency Band Ratio",
                        "Silence Floor Ratio",
                        "Spectral Flatness",
                    ],
                    "hf_api_upgrade_supported": True,
                },
            ),
            "ready" if aud_ml_ready else "degraded",
            {
                "engine": aud_mode,
                "scipy": caps["scipy"],
                "hf_api_configured": caps["hf_api_configured"],
                "torch": caps["torch"],
            },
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
                eval_notes={
                    "methods": [
                        "Sentence Burstiness",
                        "Windowed Lexical Diversity",
                        "N-gram Repetition",
                        "Factual Claim & Citation Extraction",
                    ]
                },
            ),
            "ready",
            {"deterministic": True},
        ),
        (
            ModelSpec(
                key="text_neural_ai_classifier",
                name=(
                    f"PROOFAI AI-Text Classifier ({settings.text_detector_model_id} via HF API)"
                    if txt_mode == "hf_inference_api"
                    else (
                        f"PROOFAI AI-Text Classifier ({settings.text_detector_model_id})"
                        if txt_mode == "local_pytorch"
                        else "PROOFAI Compression-Entropy & Stylometric Classifier (zlib + Burstiness)"
                    )
                ),
                version="1.1.0",
                modality="text",
                model_type="ml_classifier",
                provider=(
                    "Hugging Face Inference API"
                    if txt_mode == "hf_inference_api"
                    else ("Hugging Face Transformers" if txt_mode == "local_pytorch" else "PROOFAI Forensic ML (+ Optional RoBERTa)")
                ),
                limitations_summary=(
                    "Scores zlib compression redundancy, sentence-length burstiness CV, hapax legomena ratio, and "
                    "template phrase frequency; automatically upgrades to RoBERTa neural inference when HF_API_TOKEN or local weights are present."
                ),
                eval_notes={
                    "active_engine": txt_mode,
                    "neural_model_id": settings.text_detector_model_id or None,
                    "features": [
                        "zlib Compression Redundancy Ratio",
                        "Sentence Burstiness CV",
                        "Hapax Legomena Ratio",
                        "Template Transition Density",
                    ],
                    "hf_api_upgrade_supported": True,
                },
            ),
            "ready" if txt_ml_ready else "degraded",
            {
                "engine": txt_mode,
                "hf_api_configured": caps["hf_api_configured"],
                "torch": caps["torch"],
                "transformers": caps["transformers"],
            },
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
                eval_notes={
                    "methods": [
                        "PDF Trailer/Metadata Audit",
                        "Incremental Update Check",
                        "Embedded Image Extraction",
                        "Text Extraction",
                    ]
                },
            ),
            "ready" if caps["pypdf"] else "degraded",
            {"pypdf": caps["pypdf"]},
        ),
        (
            ModelSpec(
                key="provenance_c2pa_inspector_v1",
                name=(
                    "PROOFAI C2PA Cryptographic & XMP Content Credentials Verifier"
                    if caps["c2pa_sdk"]
                    else "PROOFAI C2PA JUMBF & XMP/IPTC Content Credentials Inspector"
                ),
                version="1.1.0",
                modality="provenance",
                model_type="provenance_verifier",
                provider="c2pa-python SDK + JUMBF/XMP Inspector" if caps["c2pa_sdk"] else "PROOFAI JUMBF/APP11 + XMP/IPTC Inspector",
                limitations_summary=(
                    "Verifies cryptographic X.509 C2PA signatures when c2pa-python is installed, and performs binary JUMBF/caBX, "
                    "XMP edit history, and IPTC DigitalSourceType inspection across all uploads. Absence of C2PA never proves manipulation."
                ),
                eval_notes={
                    "c2pa_sdk_installed": caps["c2pa_sdk"],
                    "mode": "cryptographic_c2pa_sdk" if caps["c2pa_sdk"] else "structural_jumbf_xmp",
                    "methods": [
                        "C2PA Cryptographic Manifest Validation (when c2pa-python present)",
                        "Binary JUMBF / JPEG APP11 / PNG caBX Detection",
                        "XMP CreatorTool & Edit Action History Extraction",
                        "IPTC DigitalSourceType Parsing",
                    ],
                },
            ),
            "ready",
            {
                "c2pa_sdk": caps["c2pa_sdk"],
                "jumbf_xmp_inspector": True,
            },
        ),
        (
            ModelSpec(
                key="context_verification_connector_v1",
                name="PROOFAI Contextual Evidence & Source Verification",
                version="1.1.0",
                modality="context",
                model_type="verification_connector",
                provider="Wikipedia + Crossref + Optional Fact-Check/Search Connectors",
                limitations_summary=(
                    "Queries public Wikipedia MediaWiki and Crossref Scholarly APIs out of the box, plus optional "
                    "Google Fact Check, Tavily, and Brave connectors and analyst-submitted primary sources. "
                    "Public context links never auto-assert truth or falsehood."
                ),
                eval_notes={
                    "wikipedia_public": True,
                    "crossref_public": True,
                    "google_fact_check": caps["google_fact_check_configured"],
                    "tavily": caps["tavily_configured"],
                    "brave": caps["brave_configured"],
                },
            ),
            "ready" if context_ready else "degraded",
            {
                "wikipedia_public": True,
                "crossref_public": True,
                "google_fact_check": caps["google_fact_check_configured"],
                "tavily": caps["tavily_configured"],
                "brave": caps["brave_configured"],
            },
        ),
    ]
    return entries


async def sync_model_registry(db: AsyncSession) -> dict[str, DetectionModel]:
    """Upsert current runtime model registry descriptors in-place by key (zero duplicate rows)."""
    catalog = build_model_catalog()
    result_map: dict[str, DetectionModel] = {}
    for spec, status, runtime_meta in catalog:
        stmt = (
            select(DetectionModel)
            .where(DetectionModel.key == spec.key)
            .order_by(DetectionModel.updated_at.asc())
        )
        existing_rows = (await db.execute(stmt)).scalars().all()
        combined_meta = {**spec.eval_notes, "runtime": runtime_meta}
        if existing_rows:
            existing = existing_rows[0]
            existing.version = spec.version
            existing.name = spec.name
            existing.modality = spec.modality
            existing.model_type = spec.model_type
            existing.provider = spec.provider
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
