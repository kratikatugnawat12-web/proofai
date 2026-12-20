import React from "react";
import { AlertTriangle, Database, FileLock2, KeyRound, Lock, Server, Shield, Trash2 } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { SparkStar, TapeStrip } from "@/components/y2k/ZineGraphics";

const CONTROLS = [
  {
    accent: "#FF168C",
    icon: FileLock2,
    title: "Strict Upload Validation & Non-Execution",
    desc: "All uploaded files are inspected for binary magic headers, MIME consistency, and size caps. PE/ELF/Mach-O executables and binary NUL-injected text payloads are rejected outright. Uploaded media is never executed.",
  },
  {
    accent: "#B5FF00",
    icon: Shield,
    title: "Optional Malware Scanning Hooks",
    desc: "ClamAV INSTREAM daemon hooks scan incoming files when CLAMAV_ENABLED=true. When disabled, PROOFAI transparently logs 'scanner_unavailable' instead of faking a 'clean' badge.",
  },
  {
    accent: "#142DFF",
    icon: Lock,
    title: "Private Tenant-Scoped Object Storage",
    desc: "Files, ELA/FFT/spectrogram visualizations, and PDF reports are stored privately per organization (PostgreSQL persistent blobs, S3/R2/MinIO, or isolated storage) under randomized UUID keys.",
  },
  {
    accent: "#FFE600",
    icon: KeyRound,
    title: "Argon2id Auth, Refresh Rotation & RBAC",
    desc: "Passwords use Argon2id. Sessions use HttpOnly cookies with rotating refresh token families and automatic reuse detection. Admin and billing endpoints enforce owner/admin RBAC.",
  },
  {
    accent: "#E51B32",
    icon: Database,
    title: "Cryptographic Custody & Audit Trails",
    desc: "Every uploaded file receives SHA-256 and SHA-512 hashes on ingestion. Logins, uploads, report exports, deletions, and retention updates are written to organization audit logs.",
  },
  {
    accent: "#F1EEE8",
    icon: Trash2,
    title: "Configurable Retention & Hard Deletion",
    desc: "Organization admins configure retention windows (7 to 730 days) and can delete any investigation immediately, purging original uploads, forensic artifacts, and reports from storage.",
  },
];

export default function SecurityPage() {
  return (
    <div className="min-h-screen bg-[#080808] text-[#F1EEE8]">
      <Navbar />

      <main className="xerox-noise mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <TapeStrip label="04 // SECURITY & EVIDENCE CUSTODY" className="-rotate-1" />
          <SparkStar className="h-7 w-7" fill="#E51B32" />
        </div>
        <h1 className="mt-5 font-display text-5xl uppercase leading-[0.9] text-[#F1EEE8] text-misregister sm:text-7xl">
          ENGINEERED TO PROTECT SENSITIVE EVIDENCE.
        </h1>
        <p className="mt-4 max-w-2xl border-l-4 border-[#B5FF00] pl-4 text-base text-[#D2CEC8]">
          Digital investigations handle confidential leaks, unreleased journalism, and incident
          evidence. PROOFAI enforces defense-in-depth from ingestion through permanent purge.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {CONTROLS.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.title}
                className="border-2 border-[#F1EEE8]/25 bg-[#0E0E11] p-6 hover:border-[#F1EEE8] hover:shadow-[6px_6px_0px_#FF168C]"
              >
                <span
                  className="inline-flex h-10 w-10 items-center justify-center border-2 border-[#080808] text-[#080808]"
                  style={{ backgroundColor: c.accent }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-display text-xl uppercase tracking-wide text-[#F1EEE8]">
                  {c.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#A8A5A2]">{c.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Honest Compliance Disclosure */}
        <div className="mt-12 border-2 border-[#080808] bg-[#FFE600] p-6 text-[#080808] shadow-[8px_8px_0px_#E51B32]">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-[#E51B32]" />
            <div>
              <h3 className="font-display text-2xl uppercase">
                Transparent Compliance Disclosure
              </h3>
              <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#080808]/90">
                PROOFAI does not claim third-party certifications (SOC 2 Type II, ISO 27001, HIPAA,
                FedRAMP) that have not been formally audited and attained. The platform provides the
                technical controls, RBAC, audit logs, and self-hosted Docker architecture to run
                inside your own compliant VPC or air-gapped environment.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-2 border-[#B5FF00] bg-[#0C0E09] p-6">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#B5FF00]">
            <Server className="h-4 w-4" /> HTTP &amp; INFRASTRUCTURE HARDENING
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 font-mono text-xs text-[#D2CEC8] sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-white/15 bg-[#080808] p-3.5">
              <div className="font-bold text-[#FF168C]">SECURITY HEADERS</div>
              <div className="mt-1 font-sans text-[#A8A5A2]">X-Content-Type-Options, X-Frame-Options DENY, Referrer-Policy, production HSTS.</div>
            </div>
            <div className="border border-white/15 bg-[#080808] p-3.5">
              <div className="font-bold text-[#B5FF00]">RATE LIMITING</div>
              <div className="mt-1 font-sans text-[#A8A5A2]">Sliding-window IP throttling across auth and API routes with Retry-After headers.</div>
            </div>
            <div className="border border-white/15 bg-[#080808] p-3.5">
              <div className="font-bold text-[#FFE600]">ZERO CLIENT SECRETS</div>
              <div className="mt-1 font-sans text-[#A8A5A2]">Storage keys, JWT secrets, and provider API keys remain strictly server-side.</div>
            </div>
            <div className="border border-white/15 bg-[#080808] p-3.5">
              <div className="font-bold text-[#142DFF] sm:text-[#6B8AFF]">PATH DEFENSE</div>
              <div className="mt-1 font-sans text-[#A8A5A2]">Canonical path validation blocks directory escapes on uploads and artifacts.</div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
