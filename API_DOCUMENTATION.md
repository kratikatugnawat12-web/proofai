# PROOFAI REST API Documentation

Base URL: `/api/v1`  
Interactive OpenAPI Swagger UI (non-production): `GET /api/docs`

All authenticated routes accept either HttpOnly session cookies (`proofai_access_token`) or `Authorization: Bearer <token>`.

---

## 1. Health & Readiness

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/health` | Public | Liveness check (`status: "ok"`) |
| `GET` | `/api/v1/health/ready` | Public | Database connectivity + runtime ML/forensic capability probe |

---

## 2. Authentication, Profile & Sessions

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register user, default organization, workspace, Free subscription, and issue verification token |
| `POST` | `/api/v1/auth/login` | Public | Authenticate with Argon2id verification; issue access + rotating refresh cookies |
| `POST` | `/api/v1/auth/refresh` | Cookie | Rotate refresh session (with replay/family revocation detection) |
| `POST` | `/api/v1/auth/logout` | Optional | Revoke current refresh token and clear session cookies |
| `GET` | `/api/v1/auth/me` | Required | Return authenticated user, profile, organization, workspace, and subscription |
| `PATCH` | `/api/v1/auth/profile` | Required | Update name, job title, department, timezone, notification & retention preferences |
| `POST` | `/api/v1/auth/change-password` | Required | Verify current password and update Argon2id hash |
| `POST` | `/api/v1/auth/forgot-password` | Public | Issue time-limited password reset token |
| `POST` | `/api/v1/auth/reset-password` | Public | Consume reset token, update password, and revoke active sessions |
| `POST` | `/api/v1/auth/verify-email` | Public | Consume email verification token |
| `POST` | `/api/v1/auth/resend-verification` | Required | Reissue email verification token |
| `GET` | `/api/v1/auth/sessions` | Required | List recent refresh sessions with IP & User-Agent |
| `DELETE` | `/api/v1/auth/sessions/{id}` | Required | Revoke a specific session |

---

## 3. Investigations, Artifacts, Claims & Reports

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/investigations` | Required | Multipart file upload (`file`, optional `title`, `description`, `run_sync`). Enforces magic-byte validation, size caps, and monthly quota. |
| `POST` | `/api/v1/investigations/text` | Required | Submit direct text/article JSON (`title`, `text_content`, `description`) for stylometry & claim extraction |
| `GET` | `/api/v1/investigations` | Required | Search (`q`), filter (`modality`, `status`, `assessment`), sort (`sort_by`, `sort_dir`), and paginate (`page`, `page_size`) |
| `GET` | `/api/v1/investigations/{id}` | Required | Full forensic dossier: file hashes, jobs, module results, evidence items, provenance, claims, citations, reports |
| `GET` | `/api/v1/investigations/{id}/media` | Required | Authenticated private streaming of original uploaded file |
| `GET` | `/api/v1/investigations/{id}/artifacts/{name}` | Required | Authenticated streaming of generated forensic PNG visualizations (`ela_heatmap.png`, `fft_spectrum.png`, `spectrogram.png`, `frame_*.png`) |
| `POST` | `/api/v1/investigations/{id}/claims/{claim_id}/sources` | Required | Attach an analyst-verified primary source (`title`, `url`, `stance`, `publisher`, `credibility_notes`) and recompute claim verification status |
| `POST` | `/api/v1/investigations/{id}/reports?format=pdf\|json` | Required | Generate and archive a versioned SHA-256 hashed PDF or JSON report |
| `GET` | `/api/v1/reports` | Required | List all exported reports for the organization |
| `GET` | `/api/v1/reports/{report_id}/download` | Required | Download archived PDF or JSON report |
| `GET` | `/api/v1/provenance` | Required | List C2PA & XMP provenance inspection records across the organization |
| `DELETE` | `/api/v1/investigations/{id}` | Required | Soft-delete record and hard-delete uploaded file, forensic artifacts, and report blobs from object storage |

---

## 4. Dashboard, Models, Billing & Administration

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/dashboard/overview` | Required | Live DB KPIs, modality/assessment breakdowns, recent activity, monthly quota usage, and live model registry |
| `GET` | `/api/v1/models` | Public | Live runtime detection model & forensic module registry |
| `GET` | `/api/v1/billing/plans` | Public | Configurable SaaS subscription tiers |
| `GET` | `/api/v1/billing/subscription` | Required | Current organization subscription & usage metering |
| `POST` | `/api/v1/billing/checkout` | Owner/Admin | Initiate live Stripe Checkout session (returns HTTP 503 if Stripe credentials are unconfigured; never fakes payment) |
| `GET` | `/api/v1/admin/overview` | Owner/Admin | Organization stats, member roster, and latest 40 security audit logs |
| `PATCH` | `/api/v1/admin/retention` | Owner/Admin | Update organization retention window (7–730 days) |
