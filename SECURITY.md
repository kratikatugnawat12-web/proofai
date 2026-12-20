# PROOFAI Security & Privacy Documentation

## 1. Upload & Content Handling Security

- **Magic-Byte Verification**: Server-side ingestion inspects binary headers (`JPEG`, `PNG`, `WEBP`, `MP4`, `MOV`, `MP3`, `WAV`, `PDF`, UTF-8/Latin-1 `TXT`) and rejects extension/header mismatches.
- **Executable Rejection**: Binaries carrying PE (`MZ`), ELF (`\x7fELF`), or Mach-O headers—as well as NUL-injected `.txt` payloads—are blocked with HTTP `400`.
- **Non-Execution Guarantee**: Uploaded media and PDFs are parsed strictly as data bytes and never executed or rendered unsafely server-side. PDF `/JavaScript` markers are flagged as high-severity forensic artifacts.
- **Optional Malware Scanning**: Set `CLAMAV_ENABLED=true` (and run `docker compose --profile security up -d clamav`) to scan every upload via ClamAV `INSTREAM`. Infected uploads are rejected immediately. When disabled, files are honestly stamped `scanner_unavailable`.
- **Path-Traversal Protection**: Storage keys use randomized UUID paths (`uploads/{org_id}/{inv_id}/{uuid}{ext}`) and canonical path resolution blocks any `..` escape attempt.

---

## 2. Authentication, Sessions & Authorization

- **Password Hashing**: Argon2id (`time_cost=3`, `memory_cost=65536`, `parallelism=2`).
- **Session Tokens**: Short-lived JWT access tokens (`HttpOnly`, `SameSite=Lax`, `Secure` in production) paired with opaque SHA-256 hashed rotating refresh tokens stored in `refresh_sessions`.
- **Token Reuse Detection**: Presenting a previously rotated/revoked refresh token immediately revokes the entire token `family_id`.
- **Tenant Scoping & RBAC**: Every investigation, media stream, forensic artifact PNG, and report download enforces `organization_id` ownership verification. Administrative and billing routes require `owner` or `admin` role.
- **HTTP Security Headers & Rate Limiting**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, production `HSTS`, and sliding-window IP rate limiting (`RATE_LIMIT_REQUESTS_PER_MINUTE`, `AUTH_RATE_LIMIT_PER_MINUTE`).

---

## 3. Data Retention, Deletion & Audit Logging

- Organization admins configure retention windows (7–730 days) via `PATCH /api/v1/admin/retention`.
- Deleting an investigation (`DELETE /api/v1/investigations/{id}`) purges the uploaded binary, generated ELA/FFT/spectrogram/keyframe artifacts, and stored PDF/JSON reports from object storage.
- Security-relevant events (registrations, logins, password resets, uploads, report exports, deletions, retention updates) are recorded in `audit_logs`.

---

## 4. Honest Compliance Disclosure

PROOFAI does **not** claim third-party certifications (SOC 2, ISO 27001, HIPAA, FedRAMP) that have not been formally audited. Organizations with strict compliance mandates can deploy PROOFAI inside their own isolated VPC or air-gapped Docker infrastructure using the provided Dockerfiles and PostgreSQL/MinIO/Redis stack.
