import React from "react";
import { AlertTriangle, Database, FileLock2, KeyRound, Lock, Server, Shield, Trash2 } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";

const CONTROLS = [
  {
    icon: FileLock2,
    title: "Strict Upload Validation & Non-Execution",
    desc: "All uploaded files are inspected for binary magic headers, MIME consistency, and size caps before storage. PE/ELF/Mach-O executables and binary NUL-injected text payloads are rejected outright. Uploaded media is never executed.",
  },
  {
    icon: Shield,
    title: "Optional Malware Scanning Integration",
    desc: "Built-in ClamAV INSTREAM daemon hooks scan incoming files when CLAMAV_ENABLED=true. When disabled, PROOFAI transparently logs 'scanner_unavailable' instead of faking a 'clean' badge.",
  },
  {
    icon: Lock,
    title: "Private Tenant-Scoped Object Storage",
    desc: "Files, generated ELA/FFT/spectrogram visualizations, and PDF reports are stored under randomized UUID keys in private S3/MinIO or isolated local buckets—never exposed via public URLs.",
  },
  {
    icon: KeyRound,
    title: "Argon2id Auth, Refresh Rotation & RBAC",
    desc: "User passwords are hashed with Argon2id. Sessions use HttpOnly cookies with rotating refresh token families and automatic reuse detection. Administrative endpoints enforce owner/admin RBAC.",
  },
  {
    icon: Database,
    title: "Cryptographic Custody & Audit Logging",
    desc: "Every uploaded artifact receives SHA-256 and SHA-512 hashes upon ingestion. Authentication, uploads, report exports, deletions, and retention updates are recorded in organization audit logs.",
  },
  {
    icon: Trash2,
    title: "Configurable Retention & Immediate Deletion",
    desc: "Organization administrators can configure retention windows (7 to 730 days) and delete any investigation at any time, removing original uploads, forensic artifacts, and stored reports from object storage.",
  },
];

export default function SecurityPage() {
  return (
    <div className="min-h-screen bg-[#07090D] text-[#EEF1F7]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="font-mono text-xs uppercase tracking-[0.16em] text-emerald-400">
            Security &amp; Privacy Architecture
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Engineered to protect sensitive investigative evidence.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#98A2B3]">
            Digital authenticity investigations frequently involve confidential leaks, unreleased
            journalism, legal evidence, or security incidents. PROOFAI enforces defense-in-depth
            controls from ingestion through deletion.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CONTROLS.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="surface-card rounded-xl p-6">
                <Icon className="h-5 w-5 text-emerald-400" />
                <h2 className="mt-4 text-base font-semibold text-white">{c.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#98A2B3]">{c.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Honest Compliance & Certification Disclosure */}
        <div className="mt-12 rounded-xl border border-amber-500/25 bg-amber-500/[0.05] p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <h3 className="text-sm font-semibold text-white">
                Transparent Compliance Disclosure
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#CBD5E1]">
                PROOFAI does not claim third-party certifications (such as SOC 2 Type II, ISO 27001,
                HIPAA, or FedRAMP) that have not been formally audited and attained. The platform
                provides the technical security controls, RBAC, audit trails, and self-hosted Docker
                deployment architecture needed to operate inside your organization&apos;s own
                compliant VPC or air-gapped environment.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-white/[0.08] bg-[#0D1017] p-6">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#7C6BFF]">
            <Server className="h-4 w-4" /> HTTP &amp; Infrastructure Hardening
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 text-xs text-[#98A2B3] sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-white/[0.06] bg-[#080B10] p-3.5">
              <div className="font-mono text-white">Security Headers</div>
              <div className="mt-1">X-Content-Type-Options, X-Frame-Options DENY, Referrer-Policy, HSTS in production.</div>
            </div>
            <div className="rounded-lg border border-white/[0.06] bg-[#080B10] p-3.5">
              <div className="font-mono text-white">Rate Limiting</div>
              <div className="mt-1">Sliding-window IP throttling across authentication and API routes with Retry-After headers.</div>
            </div>
            <div className="rounded-lg border border-white/[0.06] bg-[#080B10] p-3.5">
              <div className="font-mono text-white">Zero Client Secrets</div>
              <div className="mt-1">Storage credentials, JWT secrets, and provider API keys remain strictly server-side.</div>
            </div>
            <div className="rounded-lg border border-white/[0.06] bg-[#080B10] p-3.5">
              <div className="font-mono text-white">Path-Traversal Defense</div>
              <div className="mt-1">Canonical path resolution blocks directory escapes on both uploads and forensic artifacts.</div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
