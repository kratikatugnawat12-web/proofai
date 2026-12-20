import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Cpu, Database, FileCheck2, Fingerprint, Layers, Shield, Upload } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";

const STAGES = [
  {
    num: "01",
    icon: Upload,
    title: "Ingestion, Magic-Byte Validation & Hashing",
    desc: "Uploaded files are validated against binary headers (never trusting client MIME labels), scanned via optional ClamAV INSTREAM hooks, hashed with SHA-256 and SHA-512, and stored in tenant-isolated object storage.",
    details: ["Rejects PE/ELF/Mach-O executables", "Strict size limits per subscription tier", "Randomized private storage keys"],
  },
  {
    num: "02",
    icon: Cpu,
    title: "Modality Identification & Pipeline Dispatch",
    desc: "The orchestrator identifies whether the payload is an image, video, audio file, PDF document, or plain text, recording explicit AnalysisJob execution stages with latency tracking.",
    details: ["Image: EXIF + ELA + 2D-FFT + Noise + Neural", "Video: OpenCV Keyframes + Temporal + Facial", "Audio: Mutagen + STFT Spectrogram + Rolloff"],
  },
  {
    num: "03",
    icon: Fingerprint,
    title: "C2PA & XMP Provenance Inspection",
    desc: "Independently scans for JUMBF C2PA Content Credentials, IPTC DigitalSourceType assertions, and XMP edit histories. Validates cryptographic signatures where c2pa-python is enabled.",
    details: ["Separates provenance from manipulation", "Never penalizes absent C2PA as fake", "Preserves CreatorTool & stEvt timeline"],
  },
  {
    num: "04",
    icon: Database,
    title: "Contextual Claim Extraction & Source Linking",
    desc: "For text and PDFs, deterministic NLP extracts quantitative, temporal, and attributed claims along with URL/DOI citations. Queries configured fact-check APIs or accepts analyst-linked primary references.",
    details: ["Supports Google Fact Check, Tavily, Brave", "Marks unverified claims UNABLE_TO_VERIFY", "Every conclusion links directly to sources"],
  },
  {
    num: "05",
    icon: Layers,
    title: "4-Pillar Unified Evidence Aggregation",
    desc: "Rather than blindly averaging incompatible model scores, PROOFAI evaluates Detection, Metadata, Provenance, and Contextual pillars via transparent epistemic rules.",
    details: ["7 distinct assessment states", "Explicit confidence bands & reasoning", "Logs UNAVAILABLE neural models honestly"],
  },
  {
    num: "06",
    icon: FileCheck2,
    title: "Cryptographically Hashed Forensic Report",
    desc: "Generates structured PDF dossiers and machine-readable JSON snapshots containing file hashes, module versions, inference durations, evidence observations, and methodological limitations.",
    details: ["SHA-256 hashed PDF & JSON exports", "Versioned report archive per case", "Full organization audit log trail"],
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[#07090D] text-[#EEF1F7]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="font-mono text-xs uppercase tracking-[0.16em] text-[#3B82F6]">
            Technical Methodology
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            How PROOFAI investigates digital content.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#98A2B3]">
            Every investigation executes a deterministic, auditable 6-stage pipeline designed to
            produce defensible forensic evidence rather than opaque probability guesses.
          </p>
        </div>

        {/* Architectural Diagram Flow */}
        <div className="mt-12 rounded-xl border border-white/[0.08] bg-[#0B0E15] p-6">
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7C6BFF]">
            End-to-End Pipeline Architecture
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-6">
            {[
              "1. Upload & Hash",
              "2. Modality Router",
              "3. Signal Forensics",
              "4. C2PA Provenance",
              "5. Claim Context",
              "6. Unified Report",
            ].map((node, i) => (
              <div
                key={node}
                className="relative rounded-lg border border-white/[0.08] bg-[#101522] px-3 py-4 text-center"
              >
                <div className="font-mono text-[10px] text-[#7C6BFF]">STEP 0{i + 1}</div>
                <div className="mt-1 text-xs font-semibold text-white">{node.slice(3)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Stage Deep Dive */}
        <div className="mt-12 space-y-5">
          {STAGES.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.num}
                className="surface-card grid grid-cols-1 gap-6 rounded-xl p-6 lg:grid-cols-12"
              >
                <div className="lg:col-span-7">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#7C6BFF]/30 bg-[#7C6BFF]/10 text-[#7C6BFF]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-xs text-[#667085]">STAGE {stage.num}</span>
                  </div>
                  <h2 className="mt-3 text-lg font-semibold text-white">{stage.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#98A2B3]">{stage.desc}</p>
                </div>
                <div className="flex flex-col justify-center rounded-lg border border-white/[0.06] bg-[#080B10] p-4 lg:col-span-5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#667085]">
                    Engineering Controls
                  </div>
                  <ul className="mt-3 space-y-2 text-xs text-[#CBD5E1]">
                    {stage.details.map((d) => (
                      <li key={d} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#0D1017] p-6">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-emerald-400" />
            <span className="text-sm text-[#CBD5E1]">
              Every stage records execution duration, model version, and explicit limitations in PostgreSQL.
            </span>
          </div>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 rounded-md bg-[#7C6BFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#6B58F5]"
          >
            Run a Live Investigation <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
