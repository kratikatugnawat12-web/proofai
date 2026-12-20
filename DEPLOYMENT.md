# PROOFAI Production Deployment Guide

## 1. Prerequisites

- Docker 24+ & Docker Compose v2
- (Optional for local dev without Docker) Node.js 20+, Python 3.11/3.12+, PostgreSQL 16, Redis 7

---

## 2. Environment Configuration

Copy `.env.example` to `.env` and populate all production values (never commit `.env`):

```bash
cp .env.example .env
```

### Required Production Secrets
| Variable | Purpose |
|---|---|
| `APP_ENV=production` | Enables HSTS, hides Swagger docs, suppresses dev verification tokens |
| `JWT_SECRET` | Generate via `python -c "import secrets; print(secrets.token_urlsafe(48))"` |
| `POSTGRES_PASSWORD` & `DATABASE_URL` / `SYNC_DATABASE_URL` | PostgreSQL 16 connection credentials |
| `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_ENDPOINT_URL`, `S3_BUCKET` | Private S3 / MinIO / R2 bucket credentials |
| `COOKIE_SECURE=true` | Enforce HTTPS-only session cookies |
| `WEB_ORIGIN` & `NEXT_PUBLIC_API_URL` | Public HTTPS origin of your PROOFAI web domain |

### Optional Integrations (Provide Only If Needed)
- **Malware Scanning**: `CLAMAV_ENABLED=true`, `CLAMAV_HOST`, `CLAMAV_PORT`
- **Neural Detectors**: `ML_ALLOW_REMOTE_DOWNLOAD=true` (or mount `ML_CACHE_DIR`) + `IMAGE_DETECTOR_MODEL_ID`, `VIDEO_FRAME_DETECTOR_MODEL_ID`, `AUDIO_DETECTOR_MODEL_ID`, `TEXT_DETECTOR_MODEL_ID`
- **Contextual Fact-Check Connectors**: `GOOGLE_FACT_CHECK_API_KEY`, `TAVILY_API_KEY`, `BRAVE_SEARCH_API_KEY`
- **Live Billing (Stripe)**: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO`, `STRIPE_PRICE_BUSINESS`, `STRIPE_PRICE_ENTERPRISE`

---

## 3. Full-Stack Docker Deployment

Start PostgreSQL, Redis, MinIO, FastAPI API, Celery Worker, and Next.js Web frontend:

```bash
docker compose --profile full up --build -d
```

To include ClamAV malware scanning:

```bash
docker compose --profile full --profile security up --build -d
```

---

## 4. Database Migrations (Alembic)

```bash
docker compose exec api alembic upgrade head
```

---

## 5. Health Checks & Monitoring

- **API Liveness**: `GET http://localhost:8000/api/v1/health`
- **API Readiness**: `GET http://localhost:8000/api/v1/health/ready`
- **Structured JSON Logs**: Emitted to `stdout` with `request_id`, `investigation_id`, and `level` for direct ingestion into Datadog, Loki, or CloudWatch.
- **Error Monitoring**: Plug Sentry or OpenTelemetry instrumentation into `services/api/app/main.py` via standard ASGI middleware.
