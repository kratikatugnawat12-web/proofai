# PROOFAI — Digital Content Authenticity & Forensic Intelligence Platform

> **Trust What You Can Verify.**  
> *Digital Trust. Authenticity. Intelligence.*

PROOFAI is a commercial-grade, multi-modal digital content authenticity and forensic intelligence platform built for journalists, cybersecurity teams, enterprises, researchers, and digital forensic investigators.

---

## Core Epistemic Principles

1. **No Black-Box Truth Scores**: PROOFAI separates **Detection Evidence**, **Metadata Evidence**, **Provenance Evidence**, and **Contextual Evidence** rather than blindly averaging scores.
2. **Synthetic ≠ Automatically False**: AI-generated or AI-assisted media is clearly distinguished from misleading or factually contradicted content.
3. **Missing Provenance ≠ Fake**: Absence of C2PA Content Credentials is recorded neutrally (`no_credentials_found`) and never penalized as manipulation.
4. **Zero Fabricated ML Predictions**: Optional neural classifiers (ViT/EfficientNet, Xception, Wav2Vec2, Transformer text detectors) run strictly when real model weights are loaded and transparently report `model_unavailable` otherwise.

---

## Architecture Overview

PROOFAI is structured as an independently deployable monorepo under `d:\project\proofai`:

- **`apps/web`** — Next.js 15 (App Router, React 19, TypeScript, Tailwind CSS v4, Framer Motion, Recharts, Lucide React) marketing site + dark intelligence application dashboard.
- **`services/api`** — FastAPI + SQLAlchemy 2.0 (async) + PostgreSQL/Alembic + Celery/Redis worker + modular Python forensic & ML pipelines + ReportLab PDF report engine.
- **`infra/postgres`** — PostgreSQL 16 initialization scripts.
- **`docker-compose.yml`** — Local and full-stack orchestration (PostgreSQL 16, Redis 7, MinIO S3, optional ClamAV, API, Worker, Web).

---

## Quick Start (Local Development)

### 1. Configure Environment Variables

```bash
cp .env.example .env
# Edit .env and replace JWT_SECRET and any optional credentials
```

### 2. Start Backend API

```bash
cd services/api
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

> By default in local dev (when PostgreSQL is not configured), PROOFAI falls back cleanly to local SQLite (`proofai_dev.db`) and local isolated object storage (`./storage_data`). For production PostgreSQL + Redis + MinIO, see [DEPLOYMENT.md](./DEPLOYMENT.md).

### 3. Start Frontend Web App

```bash
cd apps/web
npm install
npm run dev
```

Open **http://localhost:3000** for the marketing website, or register an account at **http://localhost:3000/auth/register** to launch the dark intelligence dashboard.

---

## Running Tests

```bash
# Backend end-to-end API & forensic pipeline tests
cd services/api
pytest -v

# Frontend TypeScript & production build check
cd apps/web
npm run typecheck
npm run build
```

---

## Documentation Index

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture, data model, and Unified Evidence Engine design.
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) — Complete REST API reference.
- [MODEL_DOCUMENTATION.md](./MODEL_DOCUMENTATION.md) — Forensic pipelines, neural contracts, and methodological limitations.
- [SECURITY.md](./SECURITY.md) — Threat model, upload hardening, auth/RBAC, and privacy controls.
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Docker Compose, environment configuration, migrations, and production deployment.
