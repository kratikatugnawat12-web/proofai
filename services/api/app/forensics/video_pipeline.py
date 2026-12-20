from __future__ import annotations

import contextlib
import os
import tempfile
import time
from typing import Any

import cv2
import numpy as np

from app.config import get_settings
from app.forensics.contracts import EvidenceObservation, ForensicModuleResult


def _laplacian_sharpness(gray: np.ndarray) -> float:
    return float(cv2.Laplacian(gray, cv2.CV_64F).var())


def run_video_forensics(data: bytes, filename: str) -> list[ForensicModuleResult]:
    """Real OpenCV video forensics: metadata, uniform keyframe sampling, temporal continuity, facial sharpness ratio."""
    t0 = time.perf_counter()
    results: list[ForensicModuleResult] = []
    suffix = os.path.splitext(filename)[1] or ".mp4"
    tmp_path = None

    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(data)
            tmp_path = tmp.name

        cap = cv2.VideoCapture(tmp_path)
        if not cap.isOpened():
            raise ValueError("OpenCV could not decode video container or codec.")

        fps = float(cap.get(cv2.CAP_PROP_FPS) or 0.0)
        frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 0)
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0)
        fourcc_int = int(cap.get(cv2.CAP_PROP_FOURCC) or 0)
        codec = "".join(chr((fourcc_int >> (8 * i)) & 0xFF) for i in range(4)).strip("\x00 ")
        duration_sec = round(frame_count / fps, 2) if (fps > 0 and frame_count > 0) else 0.0

        # Sample up to 16 evenly spaced keyframes
        max_samples = 16
        if frame_count > 0:
            indices = np.linspace(0, max(0, frame_count - 1), num=min(max_samples, frame_count), dtype=int)
            indices = sorted(set(int(i) for i in indices))
        else:
            indices = list(range(max_samples))

        cascade_path = os.path.join(cv2.data.haarcascades, "haarcascade_frontalface_default.xml")
        face_cascade = cv2.CascadeClassifier(cascade_path) if os.path.exists(cascade_path) else None

        timeline: list[dict[str, Any]] = []
        generated_blobs: dict[str, tuple[bytes, str]] = {}
        frame_artifacts: list[dict[str, Any]] = []
        prev_gray_small: np.ndarray | None = None
        temporal_diffs: list[float] = []
        face_ratios: list[float] = []
        faces_detected_frames = 0

        for sample_idx, f_idx in enumerate(indices):
            if frame_count > 0:
                cap.set(cv2.CAP_PROP_POS_FRAMES, f_idx)
            ok, frame = cap.read()
            if not ok or frame is None:
                continue

            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            small = cv2.resize(gray, (160, 90))
            sharpness = _laplacian_sharpness(gray)
            mean_luma = float(gray.mean())

            frame_diff = 0.0
            if prev_gray_small is not None:
                frame_diff = float(np.abs(small.astype(np.float32) - prev_gray_small.astype(np.float32)).mean())
                temporal_diffs.append(frame_diff)
            prev_gray_small = small

            face_count = 0
            face_sharpness_ratio = None
            if face_cascade is not None and not face_cascade.empty():
                faces = face_cascade.detectMultiScale(gray, scaleFactor=1.15, minNeighbors=5, minSize=(36, 36))
                face_count = int(len(faces))
                if face_count > 0:
                    faces_detected_frames += 1
                    x, y, fw, fh = max(faces, key=lambda b: b[2] * b[3])
                    face_roi = gray[y : y + fh, x : x + fw]
                    face_sharp = _laplacian_sharpness(face_roi)
                    face_sharpness_ratio = round(face_sharp / max(sharpness, 1.0), 3)
                    face_ratios.append(face_sharpness_ratio)

            timestamp_sec = round(f_idx / fps, 2) if fps > 0 else float(sample_idx)
            entry = {
                "frame_index": f_idx,
                "timestamp_sec": timestamp_sec,
                "mean_luminance": round(mean_luma, 2),
                "sharpness": round(sharpness, 2),
                "temporal_delta": round(frame_diff, 2),
                "faces_detected": face_count,
                "face_sharpness_ratio": face_sharpness_ratio,
            }
            timeline.append(entry)

            # Save up to 4 representative frame thumbnails for visual evidence inspection
            if len(frame_artifacts) < 4 and (sample_idx in (0, len(indices) // 3, (2 * len(indices)) // 3, len(indices) - 1)):
                thumb = cv2.resize(frame, (384, max(120, int(384 * height / max(width, 1)))))
                ok_enc, png_buf = cv2.imencode(".png", thumb)
                if ok_enc:
                    blob_name = f"frame_{f_idx}.png"
                    generated_blobs[blob_name] = (png_buf.tobytes(), "image/png")
                    frame_artifacts.append({"frame_index": f_idx, "timestamp_sec": timestamp_sec, "artifact": blob_name})

        cap.release()

        if not timeline:
            raise ValueError("No decodable frames extracted from video stream.")

        avg_delta = float(np.mean(temporal_diffs)) if temporal_diffs else 0.0
        max_delta = float(np.max(temporal_diffs)) if temporal_diffs else 0.0
        std_delta = float(np.std(temporal_diffs)) if temporal_diffs else 0.0
        jump_threshold = max(avg_delta + 2.5 * std_delta, 32.0)
        temporal_jumps = [t for t in timeline if t["temporal_delta"] >= jump_threshold]

        face_ratio_std = float(np.std(face_ratios)) if len(face_ratios) >= 2 else 0.0
        face_ratio_mean = float(np.mean(face_ratios)) if face_ratios else None

        evidence: list[EvidenceObservation] = [
            EvidenceObservation(
                category="metadata",
                severity="info",
                title="Video container & stream telemetry extracted",
                detail=(
                    f"Resolution {width}x{height}, codec '{codec or 'unknown'}', "
                    f"{round(fps, 2)} FPS, {frame_count} frames ({duration_sec}s). Sampled {len(timeline)} keyframes."
                ),
                metric_value=f"{width}x{height} @ {round(fps, 1)}fps",
            )
        ]

        if temporal_jumps:
            evidence.append(
                EvidenceObservation(
                    category="temporal",
                    severity="medium",
                    title="Sharp temporal frame discontinuities detected",
                    detail=(
                        f"Identified {len(temporal_jumps)} abrupt frame delta spike(s) (max delta {round(max_delta, 2)} vs mean {round(avg_delta, 2)}). "
                        "Abrupt discontinuities can represent legitimate scene cuts, splice edits, or dropped/inserted frames."
                    ),
                    metric_value=f"{len(temporal_jumps)} jumps",
                    location_json={"timestamps_sec": [j["timestamp_sec"] for j in temporal_jumps]},
                )
            )
        else:
            evidence.append(
                EvidenceObservation(
                    category="temporal",
                    severity="info",
                    title="Temporal continuity profiled across sampled frames",
                    detail=f"Mean frame-to-frame luminance delta is {round(avg_delta, 2)} (max {round(max_delta, 2)}).",
                    metric_value=f"avg delta {round(avg_delta, 2)}",
                )
            )

        if face_ratio_mean is not None:
            if face_ratio_mean < 0.35 or face_ratio_std > 0.65:
                evidence.append(
                    EvidenceObservation(
                        category="artifact",
                        severity="medium",
                        title="Facial region sharpness / temporal consistency anomaly",
                        detail=(
                            f"Faces detected in {faces_detected_frames}/{len(timeline)} sampled frames. "
                            f"Mean face-to-frame sharpness ratio is {round(face_ratio_mean, 3)} (std {round(face_ratio_std, 3)}). "
                            "Persistent over-smoothing or flicker in facial regions warrants closer deepfake review."
                        ),
                        metric_value=f"ratio {round(face_ratio_mean, 2)}",
                    )
                )
            else:
                evidence.append(
                    EvidenceObservation(
                        category="artifact",
                        severity="info",
                        title="Facial regions inspected across keyframes",
                        detail=(
                            f"Faces detected in {faces_detected_frames}/{len(timeline)} frames with consistent "
                            f"sharpness ratio {round(face_ratio_mean, 3)} (std {round(face_ratio_std, 3)})."
                        ),
                        metric_value=f"{faces_detected_frames} face frames",
                    )
                )
        else:
            evidence.append(
                EvidenceObservation(
                    category="artifact",
                    severity="info",
                    title="No frontal faces detected in sampled keyframes",
                    detail="Frontal facial manipulation consistency metrics could not be evaluated on this clip.",
                    metric_value="0 faces",
                )
            )

        pred_label = (
            "temporal_or_facial_anomalies_detected"
            if (temporal_jumps or (face_ratio_mean is not None and (face_ratio_mean < 0.35 or face_ratio_std > 0.65)))
            else "no_strong_temporal_anomalies"
        )

        results.append(
            ForensicModuleResult(
                module_name="video_forensics",
                model_key="video_temporal_opencv_v1",
                model_name="PROOFAI Video Temporal & Facial Consistency Forensics",
                model_version="1.0.0",
                execution_status="completed",
                prediction_label=pred_label,
                confidence_score=None,
                confidence_band="moderate" if pred_label != "no_strong_temporal_anomalies" else "low",
                observations={
                    "video_metadata": {
                        "width": width,
                        "height": height,
                        "fps": round(fps, 3),
                        "frame_count": frame_count,
                        "duration_seconds": duration_sec,
                        "codec": codec or "unknown",
                    },
                    "temporal_summary": {
                        "sampled_frames": len(timeline),
                        "mean_delta": round(avg_delta, 3),
                        "max_delta": round(max_delta, 3),
                        "jump_count": len(temporal_jumps),
                    },
                    "facial_summary": {
                        "frames_with_faces": faces_detected_frames,
                        "mean_face_sharpness_ratio": round(face_ratio_mean, 3) if face_ratio_mean is not None else None,
                        "face_sharpness_ratio_std": round(face_ratio_std, 3),
                    },
                    "frame_timeline": timeline,
                },
                technical_explanation=(
                    f"Decoded video stream ({width}x{height}, {duration_sec}s) and analyzed {len(timeline)} keyframes "
                    "for temporal luminance discontinuities and facial-region sharpness drift."
                ),
                limitations=[
                    "Scene cuts, fast camera pans, and low-bitrate re-encoding can trigger temporal delta spikes.",
                    "OpenCV Haar cascade detects primarily frontal faces and does not perform full 3D landmark tracking.",
                    "Audio-video lip-sync verification requires an active audio track decoder and ASR alignment model.",
                ],
                evidence_items=evidence,
                artifacts={"keyframes": frame_artifacts},
                generated_blobs=generated_blobs,
                duration_ms=int((time.perf_counter() - t0) * 1000),
            )
        )
    except Exception as exc:
        results.append(
            ForensicModuleResult(
                module_name="video_forensics",
                model_key="video_temporal_opencv_v1",
                model_name="PROOFAI Video Temporal & Facial Consistency Forensics",
                model_version="1.0.0",
                execution_status="failed",
                prediction_label=None,
                confidence_score=None,
                confidence_band=None,
                observations={"error": str(exc)},
                technical_explanation=f"Video decoding failed: {exc}",
                limitations=["Ensure the uploaded video uses a standard MP4 (H.264/MP4V) or MOV container."],
                duration_ms=int((time.perf_counter() - t0) * 1000),
            )
        )
    finally:
        if tmp_path and os.path.exists(tmp_path):
            with contextlib.suppress(OSError):
                os.unlink(tmp_path)

    # Optional Neural Deepfake Frame Classifier (transparent UNAVAILABLE when unconfigured)
    settings = get_settings()
    results.append(
        ForensicModuleResult(
            module_name="video_neural_classifier",
            model_key="video_neural_deepfake_classifier",
            model_name=f"Neural Deepfake Frame Classifier ({settings.video_frame_detector_model_id or 'unconfigured'})",
            model_version="1.0.0",
            execution_status="model_unavailable",
            prediction_label=None,
            confidence_score=None,
            confidence_band=None,
            observations={
                "reason": "No neural deepfake weights configured or loaded in current runtime.",
                "model_id": settings.video_frame_detector_model_id or None,
            },
            technical_explanation=(
                "Neural Xception/ViT deepfake classification is currently UNAVAILABLE because pretrained weights "
                "are not configured. Deterministic temporal and facial forensics were executed above."
            ),
            limitations=[
                "Configure VIDEO_FRAME_DETECTOR_MODEL_ID and install requirements-ml.txt to enable neural frame deepfake scoring."
            ],
            duration_ms=0,
        )
    )
    return results
