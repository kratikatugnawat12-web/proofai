# PROOFAI Forensic & ML Model Documentation

PROOFAI enforces strict input/output contracts (`ForensicModuleResult`) across all **11 modules** in the Detection Model Registry. Every execution records `model_name`, `model_version`, `execution_status`, `duration_ms`, structured `observations` (including the exact active `engine`), and explicit `limitations`.

---

## 1. Deterministic Forensic Modules (Active Out-of-the-Box)

| Key | Modality | Version | Techniques Implemented |
|---|---|---|---|
| `image_forensic_ela_fft_v1` | Image | `1.0.0` | EXIF & container chunk extraction; JPEG Q=90 Error Level Analysis (ELA) with 8×8 hotspot detection & heatmap PNG; 2D-FFT Hann-windowed radial power spectrum & periodic peak ratio + spectrum PNG; block-wise Laplacian noise variance CV |
| `video_temporal_opencv_v1` | Video | `1.0.0` | OpenCV container telemetry (resolution, FPS, codec, duration); uniform sampling up to 16 keyframes + PNG thumbnails; frame-to-frame luminance delta discontinuity detection; Haar cascade frontal face sharpness ratio vs scene baseline |
| `audio_spectral_forensics_v1` | Audio | `1.0.0` | Mutagen ID3/RIFF metadata extraction; native WAV PCM, FFmpeg MP3 PCM decoding, & optional librosa decoding; STFT spectrogram PNG render; spectral centroid, flatness, high-frequency cutoff dropoff (dB), dynamic range & sterile digital silence floor audit |
| `text_stylometry_claims_v1` | Text | `1.0.0` | Sentence-length burstiness (CV), windowed lexical diversity (MATTR), 3-gram repetition ratio, Shannon word entropy, boilerplate transition phrase audit, deterministic factual claim extraction, and inline URL/DOI citation parsing |
| `document_pdf_forensics_v1` | Document | `1.0.0` | `pypdf` metadata inspection, `%%EOF` incremental revision trailer counting, `/JavaScript` & `/Sig` marker detection, embedded image SHA-256 hashing, and chained text/claim extraction |
| `provenance_c2pa_inspector_v1` | Provenance | `1.1.0` | Full cryptographic X.509 C2PA manifest signature validation via `c2pa-python` (installed automatically in Python <3.14 / Docker deployments) plus structural binary JUMBF (`jumb`/`c2pa`/`caBX`), IPTC `DigitalSourceType`, and XMP `CreatorTool` / `stEvt` edit history extraction |

---

## 2. Calibrated Forensic ML Classifiers & Optional Neural Upgrades (Active Out-of-the-Box)

All four modality classifiers are active in standard deployments using mathematically grounded, calibrated physical/statistical feature classifiers that fit comfortably inside a 512 MB RAM container, and automatically upgrade to neural inference when `HF_API_TOKEN` (Hugging Face Inference API) or local PyTorch weights (`services/api/requirements-ml.txt`) are configured:

| Key | Modality | Version | Built-In Calibrated Engine | Optional Neural Upgrade (`HF_API_TOKEN` / PyTorch) |
|---|---|---|---|---|
| `image_neural_ai_classifier` | Image | `1.1.0` | 8-feature physical forensic classifier (RGB high-pass cross-channel correlation, chroma residual std, edge density, 2D-FFT HF/LF ratio & periodic peaks, Laplacian noise median & block CV, ELA dispersion) | `IMAGE_DETECTOR_MODEL_ID` (default: `umm-maybe/AI-image-detector` ViT) |
| `video_neural_deepfake_classifier` | Video | `1.1.0` | Multi-frame facial sharpness ratio, cross-frame facial sharpness jitter, and temporal luminance discontinuity classifier | `VIDEO_FRAME_DETECTOR_MODEL_ID` (default: `dima806/deepfake_vs_real_image_detection`) |
| `audio_neural_voice_classifier` | Audio | `1.1.0` | 13-band DCT log-spectral cepstral temporal variance, high-frequency harmonic rolloff, silence floor gating, and spectral flatness classifier | `AUDIO_DETECTOR_MODEL_ID` (default: `MelodyMachine/Deepfake-audio-detection-V2` Wav2Vec2) |
| `text_neural_ai_classifier` | Text | `1.1.0` | `zlib` compression-entropy redundancy, sentence-length burstiness CV, hapax legomena ratio, and template transition classifier | `TEXT_DETECTOR_MODEL_ID` (default: `roberta-base-openai-detector`) |

### Transparency Guarantee
Every classifier explicitly reports `observations.engine` (`calibrated_forensic_ml`, `calibrated_video_ml`, `calibrated_audio_ml`, `calibrated_text_ml`, `hf_inference_api`, or `local_pytorch` / `local_transformer`) alongside its exact measured feature vector and calibrated index. **No hardcoded or fabricated scores are ever emitted.**

---

## 3. Contextual Verification Connectors (`context_verification_connector_v1`, v1.1.0)

Out of the box, PROOFAI runs two free, public, zero-key reference connectors for extracted factual claims:
- **Wikipedia MediaWiki Search API** — background encyclopedic context (`stance="contextual"`)
- **Crossref Scholarly Works API** — peer-reviewed publication & DOI records (`stance="contextual"`)

Optionally configure one or more API keys in `.env` to layer rated fact-check reviews and broad web retrieval:
- `GOOGLE_FACT_CHECK_API_KEY` — Google Fact Check Tools API (maps ClaimReview ratings to `supporting` / `contradicting` / `contextual`)
- `TAVILY_API_KEY` — Tavily Search API
- `BRAVE_SEARCH_API_KEY` — Brave Search API

Public reference results never auto-assert truth or falsehood, absence of retrieved sources never marks a claim false, and analysts can attach primary reference URLs manually inside the investigation detail workbench.
