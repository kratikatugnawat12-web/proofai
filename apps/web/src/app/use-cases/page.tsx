import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  GraduationCap,
  Microscope,
  Newspaper,
  Scale,
  ShieldAlert,
} from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";

const SECTORS = [
  {
    icon: Newspaper,
    sector: "Journalism & Editorial Verification",
    challenge:
      "Breaking news desks receive citizen imagery, leaked PDFs, and viral video clips under extreme deadline pressure where publishing a single fabricated asset causes lasting reputational damage.",
    workflow:
      "Ingest media into isolated workspaces, inspect ELA heatmaps and EXIF camera markers, check C2PA Content Credentials, extract verifiable claims, and export a versioned PDF sign-off dossier.",
    outcomes: ["Pre-publication provenance checks", "Auditable editorial verification logs", "Clear separation of synthetic vs misleading"],
  },
  {
    icon: ShieldAlert,
    sector: "Cybersecurity & Fraud Response",
    challenge:
      "Threat actors deploy voice-cloned executive audio, manipulated identity documents, and deepfake video calls in business email compromise and social engineering campaigns.",
    workflow:
      "Analyze suspicious audio clips with STFT spectrograms and silence-floor profiling, audit PDF revision markers and embedded scripts without executing files, and preserve SHA-256 hashes.",
    outcomes: ["Zero-execution artifact inspection", "Audio spectral cutoff profiling", "ClamAV & RBAC enterprise integration"],
  },
  {
    icon: Building2,
    sector: "Enterprises & Claims Operations",
    challenge:
      "Insurance carriers, marketplaces, and compliance teams face growing volumes of digitally altered damage photos, synthetic invoices, and forged supporting documents.",
    workflow:
      "Standardize evidence triage across image and PDF pipelines, enforce organization retention policies, and integrate automated ingestion via REST APIs.",
    outcomes: ["Localized ELA splicing triage", "PDF incremental update detection", "Configurable org-level data retention"],
  },
  {
    icon: Scale,
    sector: "Research & Policy Analysis",
    challenge:
      "Disinformation researchers and policy institutes require reproducible, version-pinned forensic pipelines rather than closed commercial black boxes.",
    workflow:
      "Track exact model versions, inference durations, and raw JSON evidence snapshots across multimodal corpora with transparent UNAVAILABLE states for unconfigured weights.",
    outcomes: ["Versioned model registry", "Machine-readable JSON evidence exports", "Methodological limitation tracking"],
  },
  {
    icon: GraduationCap,
    sector: "Education & Media Literacy",
    challenge:
      "Students and educators need practical tools to understand why digital authenticity relies on multiple layers of evidence rather than a single detector score.",
    workflow:
      "Demonstrate real 2D-FFT spectra, EXIF metadata stripping, C2PA manifests, and claim-to-source citation verification in a clean visual workbench.",
    outcomes: ["Interactive forensic visualizations", "Transparent epistemic framework", "Primary source citation practice"],
  },
  {
    icon: Microscope,
    sector: "Digital Forensics & OSINT",
    challenge:
      "Independent OSINT investigators and forensic consultants need repeatable chain-of-custody hashing and structured reporting for clients and legal teams.",
    workflow:
      "Compute SHA-256 & SHA-512 digests on ingestion, cross-check temporal video deltas and facial sharpness ratios, and deliver cryptographically hashed PDF reports.",
    outcomes: ["SHA-256 / SHA-512 custody hashes", "Keyframe & spectrogram artifacts", "Client-ready forensic PDF dossiers"],
  },
];

export default function UseCasesPage() {
  return (
    <div className="min-h-screen bg-[#07090D] text-[#EEF1F7]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C6BFF]">
            Sector Applications
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Engineered for high-stakes authenticity decisions.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#98A2B3]">
            From newsrooms and SOC teams to independent forensic examiners, PROOFAI delivers
            transparent evidence workflows tailored to real operational risk.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {SECTORS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.sector} className="surface-card flex flex-col justify-between rounded-xl p-6">
                <div>
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#121722] text-[#3B82F6]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-lg font-semibold text-white">{s.sector}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#98A2B3]">
                    <strong className="font-medium text-[#CBD5E1]">Challenge: </strong>
                    {s.challenge}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#98A2B3]">
                    <strong className="font-medium text-[#CBD5E1]">PROOFAI Workflow: </strong>
                    {s.workflow}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-white/[0.06] pt-4">
                  {s.outcomes.map((o) => (
                    <span
                      key={o}
                      className="rounded border border-white/[0.08] bg-[#0A0D13] px-2.5 py-1 font-mono text-[11px] text-[#CBD5E1]"
                    >
                      {o}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-14 rounded-xl border border-white/[0.08] bg-[#0D1017] p-8 text-center">
          <h3 className="text-xl font-semibold text-white">
            Evaluate PROOFAI on your own media samples.
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#98A2B3]">
            Start with the Free tier (25 monthly investigations) or configure a self-hosted
            Enterprise Docker deployment.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-2 rounded-md bg-[#7C6BFF] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#6B58F5]"
            >
              Start an Investigation <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pricing"
              className="rounded-md border border-white/12 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/[0.05]"
            >
              View Plans
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
