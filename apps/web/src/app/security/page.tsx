import React from "react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { EditorialReveal, HairlineRule } from "@/components/editorial/MotionPrimitives";

const CONTROLS = [
  {
    code: "01",
    title: "Strict File Ingestion Controls",
    detail:
      "Every upload undergoes backend magic-byte inspection, MIME consistency checks, strict size limits, filename sanitization, and optional ClamAV malware scanning. Uploaded files are never executed.",
  },
  {
    code: "02",
    title: "Authentication & Session Security",
    detail:
      "Passwords are hashed with Argon2id. Sessions use rotating HttpOnly refresh tokens with replay-family revocation, server-side authorization, and full audit trails.",
  },
  {
    code: "03",
    title: "Private Tenant Storage & Deletion",
    detail:
      "Investigations, artifacts, and PDF dossiers are scoped strictly to their authenticated organization. Deleting an investigation purges associated stored blobs immediately.",
  },
  {
    code: "04",
    title: "Honest Compliance Posture",
    detail:
      "PROOFAI does not claim SOC 2, ISO 27001, or third-party certifications that have not been formally audited. All security controls are verifiable directly in the codebase.",
  },
];

export default function SecurityPage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar theme="dark" />

      <main className="mx-auto max-w-[1360px] px-6 py-20 sm:px-10 md:py-28">
        <div className="max-w-3xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#71717A]">
            Security &amp; Privacy
          </div>
          <h1 className="mt-4 font-display text-4xl font-medium leading-[1.02] tracking-[-0.03em] sm:text-6xl">
            Engineered for sensitive forensic evidence.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#A1A1AA]">
            Clear data handling, cryptographic hashing, private access control, and transparent
            limitations—without unverified compliance claims.
          </p>
        </div>

        <HairlineRule className="my-16" />

        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          {CONTROLS.map((c, idx) => (
            <EditorialReveal
              key={c.code}
              delay={idx * 0.05}
              className="border-t border-white/[0.1] pt-6"
            >
              <div className="font-mono text-[11px] text-[#71717A]">{c.code}</div>
              <h2 className="mt-3 font-display text-xl font-medium text-[#FAFAFA]">{c.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">{c.detail}</p>
            </EditorialReveal>
          ))}
        </div>
      </main>

      <Footer theme="dark" />
    </div>
  );
}
