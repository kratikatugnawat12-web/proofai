from __future__ import annotations

import io
import time
from typing import Any

import numpy as np
from PIL import ExifTags, Image, ImageChops, ImageEnhance

from app.config import get_settings
from app.forensics.contracts import EvidenceObservation, ForensicModuleResult

AI_GENERATOR_SOFTWARE_MARKERS = (
    "midjourney",
    "dall-e",
    "stable diffusion",
    "comfyui",
    "automatic1111",
    "invokeai",
    "firefly",
    "adobe firefly",
    "ideogram",
    "flux",
    "leonardo",
    "runway",
    "novelai",
    "bing image creator",
    "imagen",
)

EDITING_SOFTWARE_MARKERS = (
    "photoshop",
    "lightroom",
    "gimp",
    "affinity",
    "pixelmator",
    "canva",
    "snapseed",
    "facetune",
    "darktable",
    "capture one",
    "paint.net",
)


def _extract_exif_and_info(img: Image.Image) -> tuple[dict[str, Any], list[str]]:
    metadata: dict[str, Any] = {
        "format": img.format,
        "mode": img.mode,
        "width": img.width,
        "height": img.height,
        "aspect_ratio": round(img.width / max(img.height, 1), 4),
        "megapixels": round((img.width * img.height) / 1_000_000, 3),
        "exif": {},
        "text_chunks": {},
    }
    software_strings: list[str] = []

    raw_exif = img.getexif()
    if raw_exif:
        for tag_id, value in raw_exif.items():
            tag_name = str(ExifTags.TAGS.get(tag_id, tag_id))
            if isinstance(value, bytes):
                val_str = value[:120].decode("utf-8", errors="replace")
            else:
                val_str = str(value)[:300]
            metadata["exif"][tag_name] = val_str
            if tag_name.lower() in ("software", "processingsoftware", "imagedescription", "artist", "make", "model"):
                software_strings.append(f"{tag_name}: {val_str}")

    for k, v in (img.info or {}).items():
        if k in ("exif", "icc_profile"):
            metadata[f"has_{k}"] = True
            continue
        if isinstance(v, (str, int, float, bool)):
            val_str = str(v)[:500]
            metadata["text_chunks"][str(k)] = val_str
            software_strings.append(f"{k}: {val_str}")
        elif isinstance(v, bytes) and len(v) < 2048:
            val_str = v.decode("utf-8", errors="replace")[:500]
            metadata["text_chunks"][str(k)] = val_str
            software_strings.append(f"{k}: {val_str}")

    return metadata, software_strings


def _compute_ela(img_rgb: Image.Image, quality: int = 90) -> tuple[dict[str, Any], bytes, list[dict[str, Any]]]:
    """Compute real Error Level Analysis (ELA) heatmap and localized residual hotspots."""
    # Downscale very large images for fast deterministic analysis while preserving coordinates
    analysis_img = img_rgb.copy()
    max_dim = 1024
    if max(analysis_img.size) > max_dim:
        analysis_img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)

    buf = io.BytesIO()
    analysis_img.save(buf, format="JPEG", quality=quality)
    buf.seek(0)
    recompressed = Image.open(buf).convert("RGB")

    diff = ImageChops.difference(analysis_img, recompressed)
    diff_arr = np.asarray(diff, dtype=np.float32)
    gray_diff = diff_arr.mean(axis=2)

    mean_err = float(gray_diff.mean())
    std_err = float(gray_diff.std())
    p95_err = float(np.percentile(gray_diff, 95))
    max_err = float(gray_diff.max())

    # Block-wise ELA hotspot detection (8x8 grid)
    h, w = gray_diff.shape
    grid_rows, grid_cols = 8, 8
    bh = max(1, h // grid_rows)
    bc = max(1, w // grid_cols)
    block_means: list[tuple[float, int, int]] = []
    for r in range(grid_rows):
        for c in range(grid_cols):
            patch = gray_diff[r * bh : min(h, (r + 1) * bh), c * bc : min(w, (c + 1) * bc)]
            if patch.size > 0:
                block_means.append((float(patch.mean()), r, c))

    vals = np.array([b[0] for b in block_means], dtype=np.float32)
    block_med = float(np.median(vals)) if vals.size else 0.0
    block_std = float(vals.std()) if vals.size else 0.0
    threshold = max(block_med + 2.2 * block_std, mean_err * 2.1, 6.0)

    hotspots: list[dict[str, Any]] = []
    for val, r, c in sorted(block_means, key=lambda x: x[0], reverse=True):
        if val >= threshold and len(hotspots) < 6:
            hotspots.append(
                {
                    "x_pct": round((c / grid_cols) * 100.0, 1),
                    "y_pct": round((r / grid_rows) * 100.0, 1),
                    "w_pct": round((1 / grid_cols) * 100.0, 1),
                    "h_pct": round((1 / grid_rows) * 100.0, 1),
                    "residual_mean": round(val, 2),
                    "z_score": round((val - block_med) / max(block_std, 0.25), 2),
                }
            )

    # Render enhanced false-color ELA heatmap PNG
    scale = 255.0 / max(p95_err * 1.4, 12.0)
    norm = np.clip(gray_diff * scale, 0, 255).astype(np.uint8)
    # Obsidian-to-cobalt-to-violet-to-amber forensic colormap
    heat = np.zeros((h, w, 3), dtype=np.uint8)
    heat[..., 0] = np.clip((norm.astype(np.float32) - 80) * 1.45, 0, 255).astype(np.uint8)
    heat[..., 1] = np.clip(np.sin(norm.astype(np.float32) / 255.0 * np.pi) * 165, 0, 255).astype(np.uint8)
    heat[..., 2] = np.clip(norm.astype(np.float32) * 1.25, 0, 240).astype(np.uint8)
    heat_img = Image.fromarray(heat, mode="RGB")
    heat_img = ImageEnhance.Contrast(heat_img).enhance(1.15)
    out_buf = io.BytesIO()
    heat_img.save(out_buf, format="PNG")

    metrics = {
        "ela_mean_residual": round(mean_err, 3),
        "ela_std_residual": round(std_err, 3),
        "ela_p95_residual": round(p95_err, 3),
        "ela_max_residual": round(max_err, 3),
        "ela_block_dispersion": round(block_std / max(block_med, 0.5), 3),
        "hotspot_count": len(hotspots),
    }
    return metrics, out_buf.getvalue(), hotspots


def _compute_fft_and_noise(img_rgb: Image.Image) -> tuple[dict[str, Any], bytes]:
    """2D FFT radial spectrum and block-wise Laplacian noise consistency analysis."""
    gray = np.asarray(img_rgb.convert("L"), dtype=np.float32)
    # Resize to 512x512 max square crop/resize for uniform frequency bin comparison
    h, w = gray.shape
    side = min(h, w, 512)
    y0 = (h - side) // 2
    x0 = (w - side) // 2
    crop = gray[y0 : y0 + side, x0 : x0 + side]

    # Hann window to reduce edge leakage
    win = np.outer(np.hanning(side), np.hanning(side))
    spectrum = np.fft.fftshift(np.fft.fft2(crop * win))
    mag = np.log1p(np.abs(spectrum))

    cy, cx = side // 2, side // 2
    yy, xx = np.ogrid[:side, :side]
    rr = np.sqrt((yy - cy) ** 2 + (xx - cx) ** 2)
    max_r = max(1.0, side / 2.0)

    low_mask = (rr >= 2) & (rr < max_r * 0.25)
    mid_mask = (rr >= max_r * 0.25) & (rr < max_r * 0.65)
    high_mask = (rr >= max_r * 0.65) & (rr <= max_r)

    low_energy = float(mag[low_mask].mean()) if np.any(low_mask) else 0.0
    mid_energy = float(mag[mid_mask].mean()) if np.any(mid_mask) else 0.0
    high_energy = float(mag[high_mask].mean()) if np.any(high_mask) else 0.0
    hf_ratio = high_energy / max(low_energy, 1e-5)

    # Detect sharp periodic peaks in mid/high frequencies (common in upsampling / GANs / resizing)
    mh_vals = mag[mid_mask | high_mask]
    peak_threshold = float(mh_vals.mean() + 4.0 * mh_vals.std()) if mh_vals.size else 999.0
    periodic_peak_ratio = float((mh_vals > peak_threshold).mean()) if mh_vals.size else 0.0

    # Block-wise Laplacian variance (noise residual uniformity)
    lap = (
        -4.0 * crop
        + np.roll(crop, 1, axis=0)
        + np.roll(crop, -1, axis=0)
        + np.roll(crop, 1, axis=1)
        + np.roll(crop, -1, axis=1)
    )
    lap_inner = lap[2:-2, 2:-2]
    b_vars = []
    step = max(16, lap_inner.shape[0] // 8)
    for r in range(0, lap_inner.shape[0] - step + 1, step):
        for c in range(0, lap_inner.shape[1] - step + 1, step):
            b_vars.append(float(lap_inner[r : r + step, c : c + step].var()))
    noise_var_median = float(np.median(b_vars)) if b_vars else 0.0
    noise_var_cv = (
        float(np.std(b_vars) / max(np.mean(b_vars), 1e-5)) if b_vars else 0.0
    )

    # Render FFT magnitude visualization PNG
    mag_norm = ((mag - mag.min()) / max(float(mag.max() - mag.min()), 1e-5) * 255.0).astype(np.uint8)
    fft_rgb = np.stack(
        [
            np.clip(mag_norm.astype(np.float32) * 0.72, 0, 255).astype(np.uint8),
            np.clip(mag_norm.astype(np.float32) * 0.85, 0, 255).astype(np.uint8),
            np.clip(mag_norm.astype(np.float32) * 1.15, 0, 255).astype(np.uint8),
        ],
        axis=-1,
    )
    fft_buf = io.BytesIO()
    Image.fromarray(fft_rgb, mode="RGB").save(fft_buf, format="PNG")

    metrics = {
        "fft_low_energy": round(low_energy, 3),
        "fft_mid_energy": round(mid_energy, 3),
        "fft_high_energy": round(high_energy, 3),
        "fft_high_to_low_ratio": round(hf_ratio, 4),
        "fft_periodic_peak_ratio": round(periodic_peak_ratio, 6),
        "noise_laplacian_median_var": round(noise_var_median, 2),
        "noise_block_cv": round(noise_var_cv, 3),
    }
    return metrics, fft_buf.getvalue()


def run_image_forensics(data: bytes, filename: str) -> list[ForensicModuleResult]:
    """Run deterministic image forensics + optional neural AI-image classifier."""
    results: list[ForensicModuleResult] = []
    t0 = time.perf_counter()

    with Image.open(io.BytesIO(data)) as img:
        img.load()
        metadata, software_strings = _extract_exif_and_info(img)
        img_rgb = img.convert("RGB")
        ela_metrics, ela_png, hotspots = _compute_ela(img_rgb)
        fft_metrics, fft_png = _compute_fft_and_noise(img_rgb)

    evidence: list[EvidenceObservation] = []
    combined_meta_text = " | ".join(software_strings).lower()

    # Check explicit AI generator / editing metadata strings
    ai_marker_hits = [m for m in AI_GENERATOR_SOFTWARE_MARKERS if m in combined_meta_text]
    edit_marker_hits = [m for m in EDITING_SOFTWARE_MARKERS if m in combined_meta_text]

    if ai_marker_hits:
        evidence.append(
            EvidenceObservation(
                category="metadata",
                severity="high",
                title="Synthetic generation software marker in image metadata",
                detail=f"Metadata contains generator keyword(s): {', '.join(ai_marker_hits)}.",
                metric_value=", ".join(ai_marker_hits),
            )
        )
    if edit_marker_hits:
        evidence.append(
            EvidenceObservation(
                category="metadata",
                severity="medium",
                title="Image editing software recorded in metadata",
                detail=f"File metadata references post-processing software: {', '.join(edit_marker_hits)}.",
                metric_value=", ".join(edit_marker_hits),
            )
        )

    exif_count = len(metadata.get("exif", {}))
    has_camera_make = bool(metadata.get("exif", {}).get("Make") or metadata.get("exif", {}).get("Model"))
    if exif_count == 0:
        evidence.append(
            EvidenceObservation(
                category="metadata",
                severity="low",
                title="No EXIF camera metadata present",
                detail=(
                    "No EXIF camera tags were found. While common on screenshots, web exports, "
                    "and social media downloads, absence of camera metadata reduces origin traceability."
                ),
                metric_value="0 EXIF tags",
            )
        )
    else:
        evidence.append(
            EvidenceObservation(
                category="metadata",
                severity="info",
                title="EXIF metadata extracted",
                detail=f"Extracted {exif_count} EXIF tag(s). Camera make/model present: {'Yes' if has_camera_make else 'No'}.",
                metric_value=f"{exif_count} tags",
            )
        )

    # Evaluate ELA anomalies
    if ela_metrics["hotspot_count"] >= 2 and ela_metrics["ela_block_dispersion"] >= 0.65:
        evidence.append(
            EvidenceObservation(
                category="artifact",
                severity="medium",
                title="Localized Error Level Analysis (ELA) residual anomalies",
                detail=(
                    f"Detected {ela_metrics['hotspot_count']} localized high-residual region(s) with block dispersion "
                    f"{ela_metrics['ela_block_dispersion']} (mean residual {ela_metrics['ela_mean_residual']}). "
                    "Localized compression inconsistencies can indicate splicing, retouching, or high-contrast overlays."
                ),
                metric_value=f"{ela_metrics['hotspot_count']} hotspots",
                location_json={"hotspots": hotspots},
            )
        )
    else:
        evidence.append(
            EvidenceObservation(
                category="artifact",
                severity="info",
                title="Error Level Analysis (ELA) residual distribution measured",
                detail=(
                    f"Mean ELA residual is {ela_metrics['ela_mean_residual']} (p95: {ela_metrics['ela_p95_residual']}, "
                    f"block dispersion: {ela_metrics['ela_block_dispersion']}). No extreme localized splicing variance exceeded threshold."
                ),
                metric_value=f"mean {ela_metrics['ela_mean_residual']}",
                location_json={"hotspots": hotspots} if hotspots else None,
            )
        )

    # Evaluate 2D FFT & noise metrics
    if fft_metrics["fft_periodic_peak_ratio"] > 0.0045:
        evidence.append(
            EvidenceObservation(
                category="signal",
                severity="medium",
                title="Elevated periodic frequency-domain peaks (2D FFT)",
                detail=(
                    f"Periodic high/mid-frequency peak ratio is {fft_metrics['fft_periodic_peak_ratio']}. "
                    "Periodic spectral spikes can arise from neural upsampling, resampling grids, or repeated JPEG block recompression."
                ),
                metric_value=f"{fft_metrics['fft_periodic_peak_ratio']:.5f}",
            )
        )
    else:
        evidence.append(
            EvidenceObservation(
                category="signal",
                severity="info",
                title="2D FFT radial spectrum evaluated",
                detail=(
                    f"High-to-low frequency ratio: {fft_metrics['fft_high_to_low_ratio']}; "
                    f"noise Laplacian median variance: {fft_metrics['noise_laplacian_median_var']} "
                    f"(block CV: {fft_metrics['noise_block_cv']})."
                ),
                metric_value=f"HF/LF {fft_metrics['fft_high_to_low_ratio']}",
            )
        )

    if fft_metrics["noise_block_cv"] > 1.85:
        evidence.append(
            EvidenceObservation(
                category="signal",
                severity="medium",
                title="Inconsistent local noise variance across image regions",
                detail=(
                    f"Block-wise Laplacian noise coefficient of variation is {fft_metrics['noise_block_cv']}, "
                    "indicating significant disparity in sensor noise or smoothing across regions."
                ),
                metric_value=f"CV {fft_metrics['noise_block_cv']}",
            )
        )

    # Determine transparent forensic label (never fabricates neural probability)
    if ai_marker_hits:
        pred_label = "synthetic_metadata_marker_detected"
        confidence_band = "high"
    elif (ela_metrics["hotspot_count"] >= 2 and ela_metrics["ela_block_dispersion"] >= 0.65) or edit_marker_hits or fft_metrics["noise_block_cv"] > 1.85:
        pred_label = "manipulation_indicators_present"
        confidence_band = "moderate"
    else:
        pred_label = "no_strong_forensic_anomalies"
        confidence_band = "low"

    duration_ms = int((time.perf_counter() - t0) * 1000)
    results.append(
        ForensicModuleResult(
            module_name="image_forensics",
            model_key="image_forensic_ela_fft_v1",
            model_name="PROOFAI Image Signal Forensics (EXIF + ELA + 2D-FFT + Noise)",
            model_version="1.0.0",
            execution_status="completed",
            prediction_label=pred_label,
            confidence_score=None,  # Deterministic signal forensics does not emit a fabricated probability
            confidence_band=confidence_band,
            observations={
                "metadata": metadata,
                "ela": ela_metrics,
                "frequency_and_noise": fft_metrics,
                "suspicious_regions": hotspots,
                "ai_metadata_markers": ai_marker_hits,
                "editing_software_markers": edit_marker_hits,
            },
            technical_explanation=(
                f"Performed EXIF/container metadata inspection, JPEG Q=90 Error Level Analysis, 2D-FFT spectral analysis, "
                f"and block-wise Laplacian noise variance profiling on {metadata['width']}x{metadata['height']} {metadata['format']} image."
            ),
            limitations=[
                "Deterministic signal forensics cannot alone distinguish sophisticated generative diffusion models from camera photos after heavy social-media recompression.",
                "Absence of EXIF metadata is normal for screenshots, messaging apps, and web-optimized exports.",
                "ELA hotspots may highlight high-contrast text, graphics, or sharp edges in unmodified images.",
            ],
            evidence_items=evidence,
            artifacts={
                "ela_heatmap": "ela_heatmap.png",
                "fft_spectrum": "fft_spectrum.png",
            },
            generated_blobs={
                "ela_heatmap.png": (ela_png, "image/png"),
                "fft_spectrum.png": (fft_png, "image/png"),
            },
            duration_ms=duration_ms,
        )
    )

    # Module 2: Optional Neural AI-Image Classifier (never fakes results when unavailable)
    results.append(_run_optional_image_neural_classifier(data))
    return results


def _run_optional_image_neural_classifier(data: bytes) -> ForensicModuleResult:
    settings = get_settings()
    model_id = settings.image_detector_model_id
    t0 = time.perf_counter()

    try:
        import torch  # noqa: F401
        from transformers import AutoImageProcessor, AutoModelForImageClassification
    except ImportError:
        return ForensicModuleResult(
            module_name="image_neural_classifier",
            model_key="image_neural_ai_classifier",
            model_name=f"Neural AI-Image Classifier ({model_id or 'unconfigured'})",
            model_version="1.0.0",
            execution_status="model_unavailable",
            prediction_label=None,
            confidence_score=None,
            confidence_band=None,
            observations={
                "reason": "Optional PyTorch / Hugging Face Transformers runtime is not installed in this environment.",
                "model_id": model_id or None,
            },
            technical_explanation=(
                "Neural AI-generated image classification was not executed because PyTorch and Transformers are not installed. "
                "PROOFAI transparently records UNAVAILABLE rather than emitting a placeholder score."
            ),
            limitations=[
                "Install services/api/requirements-ml.txt and provide cached model weights (or set ML_ALLOW_REMOTE_DOWNLOAD=true) to activate neural classification."
            ],
            duration_ms=int((time.perf_counter() - t0) * 1000),
        )

    if not model_id:
        return ForensicModuleResult(
            module_name="image_neural_classifier",
            model_key="image_neural_ai_classifier",
            model_name="Neural AI-Image Classifier (unconfigured)",
            model_version="1.0.0",
            execution_status="model_unavailable",
            prediction_label=None,
            confidence_score=None,
            confidence_band=None,
            observations={"reason": "IMAGE_DETECTOR_MODEL_ID is not configured."},
            technical_explanation="Neural image detector is unconfigured.",
            limitations=["Set IMAGE_DETECTOR_MODEL_ID to a local or approved Hugging Face model checkpoint."],
            duration_ms=int((time.perf_counter() - t0) * 1000),
        )

    try:
        local_only = not settings.ml_allow_remote_download
        processor = AutoImageProcessor.from_pretrained(
            model_id,
            cache_dir=settings.ml_cache_dir,
            local_files_only=local_only,
        )
        model = AutoModelForImageClassification.from_pretrained(
            model_id,
            cache_dir=settings.ml_cache_dir,
            local_files_only=local_only,
        )
        model.eval()
        with Image.open(io.BytesIO(data)) as img:
            inputs = processor(images=img.convert("RGB"), return_tensors="pt")
        with torch.no_grad():
            logits = model(**inputs).logits
            probs = torch.softmax(logits, dim=-1)[0].tolist()
        id2label = model.config.id2label
        class_scores = {str(id2label[i]): round(float(p), 4) for i, p in enumerate(probs)}
        top_label, top_prob = max(class_scores.items(), key=lambda kv: kv[1])

        return ForensicModuleResult(
            module_name="image_neural_classifier",
            model_key="image_neural_ai_classifier",
            model_name=f"Neural AI-Image Classifier ({model_id})",
            model_version="1.0.0",
            execution_status="completed",
            prediction_label=top_label,
            confidence_score=round(top_prob, 4),
            confidence_band="high" if top_prob >= 0.85 else ("moderate" if top_prob >= 0.65 else "low"),
            observations={"class_probabilities": class_scores, "model_id": model_id},
            technical_explanation=f"Executed neural vision classifier '{model_id}'. Top class: {top_label} ({top_prob:.2%}).",
            limitations=[
                "Neural AI-image detectors can degrade on out-of-distribution generators, heavy cropping, or low-quality recompression.",
                "Class probabilities are model outputs and should be corroborated with metadata and provenance.",
            ],
            evidence_items=[
                EvidenceObservation(
                    category="signal",
                    severity="high" if ("ai" in top_label.lower() or "artificial" in top_label.lower() or "fake" in top_label.lower()) and top_prob >= 0.7 else "info",
                    title=f"Neural image classifier output: {top_label}",
                    detail=f"Model {model_id} assigned {top_prob:.1%} probability to '{top_label}'.",
                    metric_value=f"{top_prob:.1%}",
                )
            ],
            duration_ms=int((time.perf_counter() - t0) * 1000),
        )
    except Exception as exc:
        return ForensicModuleResult(
            module_name="image_neural_classifier",
            model_key="image_neural_ai_classifier",
            model_name=f"Neural AI-Image Classifier ({model_id})",
            model_version="1.0.0",
            execution_status="model_unavailable",
            prediction_label=None,
            confidence_score=None,
            confidence_band=None,
            observations={"reason": f"Model weights unavailable or failed to load: {exc}", "model_id": model_id},
            technical_explanation=(
                f"Neural image classifier '{model_id}' could not load local weights ({exc}). "
                "Marked UNAVAILABLE without fabricating scores."
            ),
            limitations=[
                "Cache model weights in ML_CACHE_DIR or set ML_ALLOW_REMOTE_DOWNLOAD=true to run neural inference."
            ],
            duration_ms=int((time.perf_counter() - t0) * 1000),
        )
