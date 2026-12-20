# PROOFAI System Architecture

## 1. High-Level Topology

PROOFAI separates public presentation, authenticated API orchestration, background forensic execution, relational persistence, and private binary object storage into independently deployable services:

```
┌───────────────────────────┐        ┌──────────────────────────────────────────┐
│  Next.js 15 Web Frontend  │ ─────▶ │  FastAPI Application Server (services/api)│
│  Marketing + Dark Console │ /api/v1│  Auth, RBAC, Quotas, Validation, Reports │
└───────────────────────────┘        └────────────────────┬─────────────────────┘
                                                          │
                         ┌────────────────────────────────┼────────────────────────────────┐
                         ▼                                ▼                                ▼
            ┌────────────────────────┐      ┌───────────────────────────┐     ┌───────────────────────┐
            │    PostgreSQL 16 DB    │      │   Redis + Celery Worker   │     │ S3 / MinIO / Isolated │
            │ 16 Normalized Tables   │      │ Forensic & ML Pipelines   │     │ Private Object Storage│
            └────────────────────────┘      └───────────────────────────┘     └───────────────────────┘
```

---

## 2. Database Schema (PostgreSQL 16 + Alembic)

All tables use UUID primary keys, timezone-aware UTC timestamps, organization-scoped foreign keys, and composite indexes for tenant queries:

| Table | Responsibility |
|---|---|
| `users` | Core identity, Argon2id `password_hash`, email verification, MFA flag |
| `user_profiles` | Job title, department, timezone, retention & notification preferences |
| `auth_tokens` | SHA-256 hashed single-use email verification & password reset tokens |
| `refresh_sessions` | Rotating refresh token families with reuse detection and IP/UA tracking |
| `organizations` | Multi-tenant root entity, active `plan_tier`, `retention_days` |
| `organization_memberships` | RBAC roles (`owner`, `admin`, `analyst`, `viewer`) |
| `workspaces` | Logical grouping of investigations inside an organization |
| `investigations` | Reference code (`PRF-YYYY-XXXXXX`), modality, status, `overall_assessment`, `evidence_summary_json` |
| `uploaded_files` | Sanitized filename, magic-byte MIME, SHA-256 & SHA-512 digests, private `storage_key`, malware scan status |
| `analysis_jobs` | Per-stage execution audit (`image_forensics`, `provenance_inspection`, `contextual_verification`), latency & errors |
| `model_registry` | Versioned catalog of deterministic forensic modules, ML classifiers, and live runtime availability |
| `analysis_results` | Individual module outputs, predictions, confidence bands, JSON observations, generated artifact keys, limitations |
| `evidence_items` | Granular categorized findings (`metadata`, `artifact`, `signal`, `temporal`, `acoustic`, `linguistic`, `provenance`, `claim`) |
| `provenance_records` | C2PA / JUMBF detection, cryptographic signature status, ClaimGenerator, Issuer, XMP editing history |
| `extracted_claims` | Candidate verifiable factual assertions with status (`supported`, `contradicted`, `disputed`, `insufficient_evidence`, `unable_to_verify`) |
| `evidence_sources` | Linked external fact-check, search connector, inline citation, or analyst-submitted primary sources |
| `reports` | Versioned PDF & JSON forensic report snapshots with SHA-256 integrity hashes |
| `subscriptions` & `usage_records` | Configurable plan quotas, monthly investigation counts, and bytes ingested metering |
| `audit_logs` | Security-critical organization event trail |

---

## 3. Unified Evidence Aggregation Engine

Located in `services/api/app/forensics/evidence_engine.py`, the Unified Evidence Engine aggregates findings across four explicit pillars without blindly averaging model scores:

1. **Detection Evidence**: Signal anomalies (ELA, 2D FFT, noise variance, temporal jumps, facial ratio, STFT spectral rolloff, stylometric uniformity) and active neural classifier outputs.
2. **Metadata Evidence**: EXIF tags, generator software strings, PDF incremental trailers, container codecs.
3. **Provenance Evidence**: C2PA signature validation, JUMBF presence, IPTC `DigitalSourceType`, XMP `stEvt` history.
4. **Contextual Evidence**: Extracted claims reconciled against linked supporting or contradicting sources.

### Assessment States
- `provenance_verified`
- `ai_generated_indicators`
- `potentially_manipulated`
- `contextually_disputed`
- `potentially_misleading`
- `authenticity_unverified`
- `insufficient_evidence`
