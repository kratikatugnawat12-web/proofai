from __future__ import annotations

import contextlib
import io
import os
import tempfile
import time
import wave
from typing import Any

import numpy as np
from mutagen import File as MutagenFile
from PIL import Image
from scipy import signal

from app.config import get_settings
from app.forensics.contracts import EvidenceObservation, ForensicModuleResult


def _decode_wav_pcm(data: bytes) -> tuple[np.ndarray, int, int]:
    with wave.open(io.BytesIO(data), "rb") as wf:
        channels = wf.getnchannels()
        sample_rate = wf.getframerate()
        sampwidth = wf.getsampwidth()
        n_frames = wf.getnframes()
        raw = wf.readframes(min(n_frames, sample_rate * 60))  # analyze up to first 60s

    if sampwidth == 1:
        arr = (np.frombuffer(raw, dtype=np.uint8).astype(np.float32) - 128.0) / 128.0
    elif sampwidth == 2:
        arr = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    elif sampwidth == 4:
        arr = np.frombuffer(raw, dtype=np.int32).astype(np.float32) / 2147483648.0
    else:
        raise ValueError(f"Unsupported WAV sample width: {sampwidth} bytes")

    if channels > 1:
        arr = arr.reshape(-1, channels).mean(axis=1)
    return arr, sample_rate, channels


def _decode_audio_samples(data: bytes, ext: str) -> tuple[np.ndarray | None, int | None, int | None, str]:
    if ext == ".wav":
        samples, sr, ch = _decode_wav_pcm(data)
        return samples, sr, ch, "native_wave"

    # Try librosa/soundfile if installed for MP3 decoding
    try:
        import librosa

        with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
            tmp.write(data)
            tmp_path = tmp.name
        try:
            y, sr = librosa.load(tmp_path, sr=None, mono=True, duration=60.0)
            return y.astype(np.float32), int(sr), 1, "librosa"
        finally:
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)
    except Exception:
        return None, None, None, "metadata_only"


def _render_spectrogram_png(Sxx_db: np.ndarray) -> bytes:
    """Render an obsidian-cobalt-violet STFT spectrogram PNG."""
    # Flip vertically so low frequencies are at bottom
    arr = np.flipud(Sxx_db)
    lo = float(np.percentile(arr, 5))
    hi = float(np.percentile(arr, 99.5))
    norm = np.clip((arr - lo) / max(hi - lo, 1e-5), 0.0, 1.0)

    h, w = norm.shape
    rgb = np.zeros((h, w, 3), dtype=np.uint8)
    rgb[..., 0] = np.clip((norm ** 1.6) * 215, 0, 255).astype(np.uint8)
    rgb[..., 1] = np.clip(np.sin(norm * np.pi) * 145 + norm * 65, 0, 255).astype(np.uint8)
    rgb[..., 2] = np.clip((norm ** 0.7) * 245, 0, 255).astype(np.uint8)

    img = Image.fromarray(rgb, mode="RGB").resize((640, 260), Image.Resampling.BILINEAR)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def run_audio_forensics(data: bytes, filename: str) -> list[ForensicModuleResult]:
    t0 = time.perf_counter()
    results: list[ForensicModuleResult] = []
    ext = os.path.splitext(filename)[1].lower() or ".wav"

    # 1. Container & ID3/RIFF metadata extraction via mutagen
    meta: dict[str, Any] = {"extension": ext, "tags": {}}
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
            tmp.write(data)
            tmp_path = tmp.name
        mf = MutagenFile(tmp_path)
        if mf is not None:
            if getattr(mf, "info", None):
                info = mf.info
                meta["duration_seconds"] = round(float(getattr(info, "length", 0.0) or 0.0), 3)
                meta["sample_rate_hz"] = int(getattr(info, "sample_rate", 0) or 0)
                meta["bitrate_bps"] = int(getattr(info, "bitrate", 0) or 0)
                meta["channels"] = int(getattr(info, "channels", 0) or 0)
            if mf.tags:
                for k, v in list(mf.tags.items())[:25]:
                    meta["tags"][str(k)] = str(v)[:200]
    except Exception as exc:
        meta["metadata_warning"] = str(exc)
    finally:
        if tmp_path and os.path.exists(tmp_path):
            with contextlib.suppress(OSError):
                os.unlink(tmp_path)

    # 2. Waveform & STFT spectral forensics
    samples, sr, ch, decoder_used = _decode_audio_samples(data, ext)
    evidence: list[EvidenceObservation] = [
        EvidenceObservation(
            category="metadata",
            severity="info",
            title="Audio container metadata extracted",
            detail=(
                f"Duration: {meta.get('duration_seconds', 'unknown')}s, "
                f"Sample rate: {meta.get('sample_rate_hz') or sr or 'unknown'} Hz, "
                f"Bitrate: {meta.get('bitrate_bps', 'unknown')} bps, Tags: {len(meta['tags'])}."
            ),
            metric_value=f"{meta.get('sample_rate_hz') or sr or '?'} Hz",
        )
    ]

    spectral_obs: dict[str, Any] = {"decoder": decoder_used}
    generated_blobs: dict[str, tuple[bytes, str]] = {}
    artifacts: dict[str, Any] = {}
    pred_label = "audio_metadata_inspected"
    confidence_band = "low"

    if samples is not None and sr and len(samples) >= 512:
        duration_actual = round(len(samples) / sr, 3)
        meta.setdefault("duration_seconds", duration_actual)
        meta.setdefault("sample_rate_hz", sr)
        meta.setdefault("channels", ch or 1)

        nperseg = min(1024, len(samples))
        freqs, times, Sxx = signal.spectrogram(samples, fs=sr, nperseg=nperseg, noverlap=nperseg // 2)
        Sxx_safe = np.maximum(Sxx, 1e-12)
        Sxx_db = 10.0 * np.log10(Sxx_safe)

        spec_png = _render_spectrogram_png(Sxx_db)
        generated_blobs["spectrogram.png"] = (spec_png, "image/png")
        artifacts["spectrogram"] = "spectrogram.png"

        # Spectral centroid, flatness, high-frequency energy ratio, and silence-floor analysis
        power_sum = Sxx_safe.sum(axis=0) + 1e-12
        centroid_hz = float(np.mean((freqs[:, None] * Sxx_safe).sum(axis=0) / power_sum))
        geo_mean = np.exp(np.mean(np.log(Sxx_safe), axis=0))
        arith_mean = np.mean(Sxx_safe, axis=0)
        flatness = float(np.mean(geo_mean / np.maximum(arith_mean, 1e-12)))

        nyquist = sr / 2.0
        hf_cutoff_hz = min(8000.0, nyquist * 0.72)
        hf_mask = freqs >= hf_cutoff_hz
        lf_mask = (freqs >= 100.0) & (freqs < hf_cutoff_hz)
        hf_db = float(Sxx_db[hf_mask].mean()) if np.any(hf_mask) else -120.0
        lf_db = float(Sxx_db[lf_mask].mean()) if np.any(lf_mask) else -60.0
        hf_dropoff_db = round(lf_db - hf_db, 2)

        # RMS frame energy and noise-floor flatness (neural TTS often has unnaturally sterile silence)
        frame_len = max(256, sr // 50)
        n_frames = len(samples) // frame_len
        if n_frames > 0:
            frames = samples[: n_frames * frame_len].reshape(n_frames, frame_len)
            rms = np.sqrt(np.mean(frames ** 2, axis=1) + 1e-12)
            noise_floor_rms = float(np.percentile(rms, 10))
            peak_rms = float(np.percentile(rms, 98))
            dynamic_range_db = round(20.0 * np.log10(max(peak_rms, 1e-6) / max(noise_floor_rms, 1e-7)), 2)
            near_zero_ratio = float((rms < 1e-4).mean())
        else:
            noise_floor_rms = 0.0
            dynamic_range_db = 0.0
            near_zero_ratio = 0.0

        # Zero-crossing rate variance
        zcr = float(np.mean(np.abs(np.diff(np.signbit(samples).astype(np.float32)))))

        spectral_obs.update(
            {
                "spectral_centroid_hz": round(centroid_hz, 2),
                "spectral_flatness": round(flatness, 5),
                "hf_cutoff_check_hz": round(hf_cutoff_hz, 1),
                "hf_dropoff_db": hf_dropoff_db,
                "dynamic_range_db": dynamic_range_db,
                "near_zero_silence_ratio": round(near_zero_ratio, 4),
                "zero_crossing_rate": round(zcr, 5),
            }
        )

        anomalies = 0
        if sr >= 16000 and hf_dropoff_db > 36.0:
            anomalies += 1
            evidence.append(
                EvidenceObservation(
                    category="acoustic",
                    severity="medium",
                    title="Steep high-frequency spectral rolloff detected",
                    detail=(
                        f"Energy above {int(hf_cutoff_hz)} Hz drops by {hf_dropoff_db} dB relative to lower speech bands. "
                        "Sharp bandlimited cutoffs occur in neural vocoders as well as low-bitrate codecs or telephony recordings."
                    ),
                    metric_value=f"-{hf_dropoff_db} dB",
                )
            )
        if near_zero_ratio > 0.18 and dynamic_range_db > 55.0:
            anomalies += 1
            evidence.append(
                EvidenceObservation(
                    category="acoustic",
                    severity="medium",
                    title="Unusually sterile digital silence floor",
                    detail=(
                        f"{near_zero_ratio:.1%} of audio frames sit below -80 dBFS with {dynamic_range_db} dB dynamic range. "
                        "Digital-zero silence segments often indicate studio gating, splice editing, or synthetic TTS pauses."
                    ),
                    metric_value=f"{near_zero_ratio:.1%} digital silence",
                )
            )
        if anomalies == 0:
            evidence.append(
                EvidenceObservation(
                    category="acoustic",
                    severity="info",
                    title="STFT spectrogram & acoustic envelope profiled",
                    detail=(
                        f"Spectral centroid {round(centroid_hz, 1)} Hz, flatness {round(flatness, 4)}, "
                        f"HF dropoff {hf_dropoff_db} dB, dynamic range {dynamic_range_db} dB."
                    ),
                    metric_value=f"{round(centroid_hz, 0)} Hz centroid",
                )
            )

        pred_label = "acoustic_anomalies_detected" if anomalies > 0 else "no_strong_acoustic_anomalies"
        confidence_band = "moderate" if anomalies > 0 else "low"
        exec_status = "completed"
    else:
        exec_status = "baseline_only"
        evidence.append(
            EvidenceObservation(
                category="acoustic",
                severity="info",
                title="PCM waveform decoder unavailable for compressed MP3 stream",
                detail=(
                    "Container metadata was extracted with Mutagen, but full MP3 PCM spectrogram decoding requires "
                    "librosa + ffmpeg/soundfile (install requirements-ml.txt). WAV files decode natively."
                ),
                metric_value="metadata only",
            )
        )

    results.append(
        ForensicModuleResult(
            module_name="audio_forensics",
            model_key="audio_spectral_forensics_v1",
            model_name="PROOFAI Audio Spectral & Metadata Forensics",
            model_version="1.0.0",
            execution_status=exec_status,
            prediction_label=pred_label,
            confidence_score=None,
            confidence_band=confidence_band,
            observations={"audio_metadata": meta, "spectral_analysis": spectral_obs},
            technical_explanation=(
                f"Inspected audio container metadata and ran STFT spectral analysis using '{decoder_used}' decoder."
            ),
            limitations=[
                "Telephony, Bluetooth, and aggressive MP3/AAC codecs introduce bandlimited spectral cutoffs similar to neural vocoders.",
                "Studio noise gates can produce near-zero silence floors in authentic human recordings.",
            ],
            evidence_items=evidence,
            artifacts=artifacts,
            generated_blobs=generated_blobs,
            duration_ms=int((time.perf_counter() - t0) * 1000),
        )
    )

    # Optional Neural Synthetic Speech Detector (Wav2Vec2 contract)
    settings = get_settings()
    results.append(
        ForensicModuleResult(
            module_name="audio_neural_classifier",
            model_key="audio_neural_voice_classifier",
            model_name=f"Neural Synthetic Speech Classifier ({settings.audio_detector_model_id or 'unconfigured'})",
            model_version="1.0.0",
            execution_status="model_unavailable",
            prediction_label=None,
            confidence_score=None,
            confidence_band=None,
            observations={
                "reason": "Wav2Vec2 / ASVspoof pretrained weights are not configured or loaded in current runtime.",
                "model_id": settings.audio_detector_model_id or None,
            },
            technical_explanation=(
                "Neural voice-cloning detection is UNAVAILABLE without configured Wav2Vec2 weights. "
                "PROOFAI does not emit fabricated synthetic speech probabilities."
            ),
            limitations=["Configure AUDIO_DETECTOR_MODEL_ID and install requirements-ml.txt to activate neural voice detection."],
            duration_ms=0,
        )
    )
    return results
