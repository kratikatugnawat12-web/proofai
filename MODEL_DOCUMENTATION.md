# PROOFAI Forensic & ML Model Documentation

PROOFAI enforces strict input/output contracts (`ForensicModuleResult`) across every forensic and machine learning module. Every execution records `model_name`, `model_version`, `execution_status`, `duration_ms`, structured `observations`, and explicit `limitations`.

---

## 1. Deterministic Forensic Modules (Active Out-of-the-Box)

| Key | Modality | Version | Techniques Implemented |
|---|---|---|---|
| `image_forensic_ela_fft_v1` | Image | `1.0.0` | EXIF & container chunk extraction; JPEG Q=90 Error Level Analysis (ELA) with 8×8 hotspot detection & heatmap PNG; 2D-FFT Hann-windowed radial power spectrum & periodic peak ratio + spectrum PNG; block-wise Laplacian noise variance CV |
| `video_temporal_opencv_v1` | Video | `1.0.0` | OpenCV container telemetry (resolution, FPS, codec, duration); uniform sampling up to 16 keyframes + PNG thumbnails; frame-to-frame luminance delta discontinuity detection; Haar cascade frontal face sharpness ratio vs scene baseline |
| `audio_spectral_forensics_v1` | Audio | `1.0.0` | Mutagen ID3/RIFF metadata extraction; native WAV PCM & optional librosa MP3 decoding; STFT spectrogram PNG render; spectral centroid, flatness, high-frequency cutoff dropoff (dB), dynamic range & sterile digital silence floor audit |
| `text_stylometry_claims_v1` | Text | `1.0.0` | Sentence-length burstiness (CV), windowed lexical diversity (MATTR), 3-gram repetition ratio, Shannon word entropy, boilerplate transition phrase audit, deterministic factual claim extraction, and inline URL/DOI citation parsing |
| `document_pdf_forensics_v1` | Document | `1.0.0` | `pypdf` metadata inspection, `%%EOF` incremental revision trailer counting, `/JavaScript` & `/Sig` marker detection, embedded image SHA-256 hashing, and chained text/claim extraction |
| `provenance_c2pa_inspector_v1` | Provenance | `1.0.0` | Full cryptographic verification via `c2pa-python` when installed; otherwise structural binary JUMBF (`jumb`/`c2pa`/`caBX`), IPTC `DigitalSourceType`, and XMP `CreatorTool` / `stEvt` history extraction |

---

## 2. Optional Neural Classifier Contracts (Pluggable)

To activate neural detectors, install `services/api/requirements-ml.txt` (recommended on Python 3.11/3.12 or inside the Docker worker image) and configure local or permitted Hugging Face weights in `.env`:

| Key | Modality | Environment Variable | Target Architecture |
|---|---|---|---|
| `image_neural_ai_classifier` | Image | `IMAGE_DETECTOR_MODEL_ID` | PyTorch ViT / EfficientNet (`AutoModelForImageClassification`) |
| `video_neural_deepfake_classifier` | Video | `VIDEO_FRAME_DETECTOR_MODEL_ID` | Xception / ViT frame-level deepfake classifier |
| `audio_neural_voice_classifier` | Audio | `AUDIO_DETECTOR_MODEL_ID` | Wav2Vec2 / ASVspoof synthetic speech classifier |
| `text_neural_ai_classifier` | Text | `TEXT_DETECTOR_MODEL_ID` | Hugging Face sequence classifier (`AutoModelForSequenceClassification`) |

### Transparency Guarantee
If PyTorch/Transformers are not installed or model weights are absent from `ML_CACHE_DIR` (with `ML_ALLOW_REMOTE_DOWNLOAD=false`), PROOFAI sets `execution_status="model_unavailable"`, `prediction_label=null`, and `confidence_score=null`. **No placeholder scores are ever fabricated.**

---

## 3. Contextual Verification Connectors

Configure one or more real provider keys in `.env` to enable automated claim source lookup:
- `GOOGLE_FACT_CHECK_API_KEY` — Google Fact Check Tools API
- `TAVILY_API_KEY` — Tavily Search API
- `BRAVE_SEARCH_API_KEY` — Brave Search API

When no external API keys are configured, extracted claims remain transparently marked `unable_to_verify` and analysts can attach primary reference URLs manually inside the investigation detail workbench.
