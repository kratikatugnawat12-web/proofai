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
import { SparkStar, TapeStrip } from "@/components/y2k/ZineGraphics";

const SECTORS = [
  {
    code: "01",
    accent: "#FF168C",
    icon: Newspaper,
    sector: "Journalism & Editorial Verification",
    challenge:
      "Breaking news desks receive citizen imagery, leaked PDFs, and viral clips under deadline pressure where publishing a single fabricated asset causes lasting harm.",
    workflow:
      "Inspect ELA heatmaps and EXIF camera markers, check C2PA Content Credentials, extract verifiable claims, and export a versioned PDF sign-off dossier.",
    outcomes: ["Pre-publication provenance", "Auditable editorial logs", "Synthetic vs misleading clarity"],
  },
  {
    code: "02",
    accent: "#B5FF00",
    icon: ShieldAlert,
    sector: "Cybersecurity & Fraud Response",
    challenge:
      "Threat actors deploy voice-cloned executive audio, manipulated identity documents, and deepfake video calls in BEC and social-engineering attacks.",
    workflow:
      "Analyze audio clips with STFT spectrograms and silence-floor profiling, audit PDF revision markers without executing files, and preserve SHA-256 hashes.",
    outcomes: ["Zero-execution inspection", "Spectral cutoff profiling", "ClamAV & RBAC hooks"],
  },
  {
    code: "03",
    accent: "#142DFF",
    icon: Building2,
    sector: "Enterprises & Claims Operations",
    challenge:
      "Insurance carriers, marketplaces, and compliance teams face digitally altered damage photos, synthetic invoices, and forged supporting PDFs.",
    workflow:
      "Standardize evidence triage across image and PDF pipelines, enforce organization retention policies, and automate ingestion via REST APIs.",
    outcomes: ["Localized ELA triage", "PDF %%EOF revision checks", "Configurable retention"],
  },
  {
    code: "04",
    accent: "#FFE600",
    icon: Scale,
    sector: "Research & Policy Analysis",
    challenge:
      "Disinformation researchers and policy labs require reproducible, version-pinned forensic pipelines rather than closed commercial black boxes.",
    workflow:
      "Track exact model versions, inference durations, and machine-readable JSON snapshots with transparent UNAVAILABLE logs.",
    outcomes: ["Versioned model registry", "JSON evidence snapshots", "Explicit limitation logs"],
  },
  {
    code: "05",
    accent: "#E51B32",
    icon: GraduationCap,
    sector: "Education & Media Literacy",
    challenge:
      "Students and educators need practical tools showing why digital authenticity relies on multiple layers of evidence rather than a single detector score.",
    workflow:
      "Demonstrate real 2D-FFT spectra, EXIF stripping, C2PA manifests, and claim-to-source verification in an interactive visual lab.",
    outcomes: ["Visual forensic artifacts", "Epistemic framework", "Primary source linking"],
  },
  {
    code: "06",
    accent: "#F1EEE8",
    icon: Microscope,
    sector: "Digital Forensics & OSINT",
    challenge:
      "Independent OSINT investigators and forensic consultants need repeatable chain-of-custody hashing and structured reporting for clients and counsel.",
    workflow:
      "Compute SHA-256 & SHA-512 digests on ingestion, cross-check temporal video deltas and facial sharpness ratios, and deliver hashed PDF reports.",
    outcomes: ["SHA-256 / SHA-512 custody", "Keyframes & spectrograms", "Client-ready PDF dossiers"],
  },
];

export default function UseCasesPage() {
  return (
    <div className="min-h-screen bg-[#080808] text-[#F1EEE8]">
      <Navbar />

      <main className="xerox-noise mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <TapeStrip label="03 // SECTOR APPLICATIONS" className="-rotate-1" />
          <SparkStar className="h-7 w-7" fill="#FF168C" />
        </div>
        <h1 className="mt-5 font-display text-5xl uppercase leading-[0.9] text-[#F1EEE8] text-misregister sm:text-7xl">
          ENGINEERED FOR HIGH-STAKES DECISIONS.
        </h1>
        <p className="mt-4 max-w-2xl border-l-4 border-[#FFE600] pl-4 text-base text-[#D2CEC8]">
          From newsrooms and SOC analysts to independent forensic examiners, PROOFAI delivers
          transparent evidence workflows built for real operational scrutiny.
        </p>

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {SECTORS.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.sector}
                className="flex flex-col justify-between border-2 border-[#F1EEE8]/25 bg-[#0E0E11] p-6 transition-all hover:border-[#F1EEE8] hover:shadow-[7px_7px_0px_#B5FF00]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center border-2 border-[#080808] text-[#080808]"
                      style={{ backgroundColor: s.accent }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-display text-3xl text-white/15">{s.code}</span>
                  </div>
                  <h2 className="mt-4 font-display text-2xl uppercase tracking-wide text-[#F1EEE8]">
                    {s.sector}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A8A5A2]">
                    <strong className="font-mono text-xs uppercase text-[#FFE600]">CHALLENGE: </strong>
                    {s.challenge}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#D2CEC8]">
                    <strong className="font-mono text-xs uppercase text-[#B5FF00]">WORKFLOW: </strong>
                    {s.workflow}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-white/15 pt-4">
                  {s.outcomes.map((o) => (
                    <span
                      key={o}
                      className="border border-[#FF168C]/50 bg-[#080808] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#F1EEE8]"
                    >
                      {o}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-14 border-2 border-[#080808] bg-[#B5FF00] p-8 text-center text-[#080808] shadow-[8px_8px_0px_#FF168C]">
          <h3 className="font-display text-3xl uppercase sm:text-4xl">
            EVALUATE PROOFAI ON YOUR OWN MEDIA SAMPLES.
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm font-medium text-[#080808]/80">
            Start on the Free tier (25 monthly investigations) or self-host via Docker Compose.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-2 border-2 border-[#080808] bg-[#080808] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#FFE600] hover:bg-[#FF168C] hover:text-[#080808]"
            >
              Start an Investigation <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pricing"
              className="border-2 border-[#080808] bg-[#F1EEE8] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#080808] hover:bg-[#FFE600]"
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
