import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Cpu, Database, FileCheck2, Fingerprint, Layers, Upload } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { SparkStar, TapeStrip } from "@/components/y2k/ZineGraphics";

const STAGES = [
  {
    num: "01",
    icon: Upload,
    accent: "#FF168C",
    title: "Ingestion, Magic-Byte Validation & Hashing",
    desc: "Uploaded files are validated against binary headers (never trusting client MIME labels), scanned via optional ClamAV INSTREAM hooks, hashed with SHA-256 and SHA-512, and stored privately per organization.",
    details: ["Rejects PE/ELF/Mach-O executables", "Strict size limits per tier", "Randomized private storage keys"],
  },
  {
    num: "02",
    icon: Cpu,
    accent: "#B5FF00",
    title: "Modality Identification & Pipeline Dispatch",
    desc: "Automatically routes image, video, audio, PDF document, or plain text payloads into dedicated forensic pipelines while recording explicit AnalysisJob execution latency.",
    details: ["Image: EXIF + ELA + 2D-FFT + Noise", "Video: OpenCV Keyframes + Temporal", "Audio: Mutagen + STFT Spectrogram"],
  },
  {
    num: "03",
    icon: Fingerprint,
    accent: "#142DFF",
    title: "C2PA & XMP Provenance Inspection",
    desc: "Independently scans JUMBF C2PA Content Credentials, IPTC DigitalSourceType assertions, and XMP CreatorTool edit histories. Validates cryptographic signatures where c2pa-python is enabled.",
    details: ["Separates provenance from tampering", "Missing C2PA never equals fake", "Preserves XMP stEvt edit history"],
  },
  {
    num: "04",
    icon: Database,
    accent: "#FFE600",
    title: "Contextual Claim Extraction & Source Linking",
    desc: "Deterministic NLP extracts quantitative, temporal, and attributed claims along with URL/DOI citations. Queries configured fact-check APIs or accepts analyst-linked primary references.",
    details: ["Google Fact Check / Tavily / Brave", "Unverified claims stay UNABLE_TO_VERIFY", "Every conclusion links to sources"],
  },
  {
    num: "05",
    icon: Layers,
    accent: "#E51B32",
    title: "4-Pillar Unified Evidence Aggregation",
    desc: "Evaluates Detection, Metadata, Provenance, and Contextual pillars via transparent epistemic rules rather than blindly averaging incompatible probabilities.",
    details: ["7 distinct epistemic states", "Confidence bands & structured reasoning", "Logs UNAVAILABLE neural models honestly"],
  },
  {
    num: "06",
    icon: FileCheck2,
    accent: "#F1EEE8",
    title: "Cryptographically Hashed Forensic Report",
    desc: "Generates structured ReportLab PDF dossiers and JSON snapshots containing file hashes, model versions, timings, observations, and methodological limitations.",
    details: ["SHA-256 hashed PDF & JSON exports", "Versioned report archive per case", "Full organization audit log trail"],
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[#080808] text-[#F1EEE8]">
      <Navbar />

      <main className="xerox-noise mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <TapeStrip label="02 // TECHNICAL METHODOLOGY" className="-rotate-1" />
          <SparkStar className="h-7 w-7" fill="#B5FF00" />
        </div>
        <h1 className="mt-5 font-display text-5xl uppercase leading-[0.9] text-[#F1EEE8] text-misregister sm:text-7xl">
          HOW PROOFAI INVESTIGATES DIGITAL CONTENT.
        </h1>
        <p className="mt-4 max-w-2xl border-l-4 border-[#FF168C] pl-4 text-base text-[#D2CEC8]">
          An auditable 6-stage forensic pipeline engineered to produce defensible digital evidence
          instead of opaque probability guesses.
        </p>

        {/* Schematic Ribbon */}
        <div className="mt-10 border-2 border-[#B5FF00] bg-[#0D0E0A] p-5 shadow-[7px_7px_0px_#142DFF]">
          <div className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#B5FF00]">
            END-TO-END SIGNAL FLOW
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-6">
            {[
              "Upload & Hash",
              "Modality Router",
              "Signal Forensics",
              "C2PA Provenance",
              "Claim Context",
              "Unified Report",
            ].map((node, i) => (
              <div
                key={node}
                className="border-2 border-[#F1EEE8]/20 bg-[#080808] px-3 py-4 text-center"
              >
                <div className="font-mono text-[10px] font-bold text-[#FF168C]">STAGE 0{i + 1}</div>
                <div className="mt-1 font-display text-lg uppercase text-[#F1EEE8]">{node}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 space-y-6">
          {STAGES.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.num}
                className="grid grid-cols-1 gap-6 border-2 border-[#F1EEE8]/25 bg-[#0E0E11] p-6 lg:grid-cols-12 hover:border-[#F1EEE8]"
              >
                <div className="lg:col-span-7">
                  <div className="flex items-center gap-3">
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center border-2 border-[#080808] text-[#080808]"
                      style={{ backgroundColor: stage.accent }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs font-bold uppercase text-[#FFE600]">
                      STAGE {stage.num}
                    </span>
                  </div>
                  <h2 className="mt-3 font-display text-2xl uppercase tracking-wide text-[#F1EEE8] sm:text-3xl">
                    {stage.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#A8A5A2]">{stage.desc}</p>
                </div>
                <div className="flex flex-col justify-center border-2 border-white/10 bg-[#080808] p-4 lg:col-span-5">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#B5FF00]">
                    ENGINEERING CONTROLS
                  </div>
                  <ul className="mt-3 space-y-2 font-mono text-xs text-[#F1EEE8]">
                    {stage.details.map((d) => (
                      <li key={d} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF168C]" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-2 border-[#080808] bg-[#FFE600] p-6 text-[#080808] shadow-[8px_8px_0px_#FF168C]">
          <span className="font-mono text-xs font-bold uppercase tracking-[0.12em]">
            EVERY STAGE LOGS EXECUTION LATENCY, MODEL VERSION &amp; LIMITATIONS IN POSTGRESQL.
          </span>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 border-2 border-[#080808] bg-[#080808] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#B5FF00] hover:bg-[#142DFF] hover:text-[#F1EEE8]"
          >
            Run a Live Investigation <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
