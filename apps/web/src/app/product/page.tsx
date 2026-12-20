"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  Cpu,
  FileSearch,
  FileText,
  Film,
  Fingerprint,
  Image as ImageIcon,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { apiFetch, DetectionModelInfo } from "@/lib/api";

const MODULES = [
  {
    icon: ImageIcon,
    name: "Image Intelligence Pipeline",
    tag: "JPG / PNG / WEBP",
    desc: "Extracts EXIF and container metadata, computes JPEG Error Level Analysis (ELA) heatmaps with 8x8 hotspot localization, profiles 2D-FFT frequency spectra, and runs optional ViT/EfficientNet neural detectors.",
    outputs: ["ELA Residual Heatmap PNG", "2D-FFT Radial Spectrum PNG", "Block Laplacian Noise CV", "Generator & Editing Software Markers"],
  },
  {
    icon: Film,
    name: "Video Intelligence Pipeline",
    tag: "MP4 / MOV",
    desc: "Decodes container telemetry via OpenCV, samples uniform keyframes across the timeline, detects abrupt temporal discontinuities, and inspects frontal facial sharpness ratios against background texture.",
    outputs: ["Uniform Keyframe Thumbnails", "Temporal Luminance Delta Timeline", "Facial Sharpness Consistency Ratio", "Pluggable Xception/ViT Deepfake Contract"],
  },
  {
    icon: AudioLines,
    name: "Audio & Voice Pipeline",
    tag: "WAV / MP3",
    desc: "Extracts Mutagen codec and ID3/RIFF metadata, decodes waveforms into STFT spectrograms, measures high-frequency vocoder dropoff, spectral flatness, and sterile digital silence floors.",
    outputs: ["STFT Forensic Spectrogram PNG", "High-Frequency Cutoff Dropoff (dB)", "Dynamic Range & Noise Floor Audit", "Pluggable Wav2Vec2 Speech Contract"],
  },
  {
    icon: FileText,
    name: "Text & PDF Document Pipeline",
    tag: "PDF / TXT",
    desc: "Audits PDF Creator/Producer metadata, incremental revision trailers (%%EOF), embedded images, and JavaScript markers. Runs sentence burstiness, MATTR lexical diversity, trigram repetition, and claim extraction.",
    outputs: ["PDF Revision & Embedded Image Audit", "Sentence Burstiness & Entropy Profile", "Automated Candidate Factual Claims", "Inline URL & DOI Citation Extractor"],
  },
  {
    icon: Fingerprint,
    name: "C2PA Content Credentials & Provenance",
    tag: "C2PA / JUMBF / XMP",
    desc: "Inspects binary JUMBF/C2PA boxes, runs cryptographic verification when c2pa-python is installed, parses IPTC DigitalSourceType declarations, and extracts XMP CreatorTool edit history.",
    outputs: ["Cryptographic Signature Verification", "JUMBF / caBX Structural Detection", "XMP stEvt Editing Action Timeline", "Non-Penalty Missing Provenance Rule"],
  },
  {
    icon: FileSearch,
    name: "Contextual Claims & Unified Evidence",
    tag: "4-PILLAR ENGINE",
    desc: "Combines Detection, Metadata, Provenance, and Contextual source evidence without blindly averaging model scores. Every assessment includes confidence bands, reasoning, and methodological limitations.",
    outputs: ["7 Honest Epistemic Assessment States", "Google Fact Check / Tavily / Brave Hooks", "Analyst Source Linking & Stance Audit", "SHA-256 Hashed PDF & JSON Reports"],
  },
];

export default function ProductPage() {
  const [models, setModels] = useState<DetectionModelInfo[]>([]);

  useEffect(() => {
    apiFetch<DetectionModelInfo[]>("/models")
      .then(setModels)
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#07090D] text-[#EEF1F7]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C6BFF]">
            Product Architecture
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Forensic intelligence across every digital modality.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#98A2B3]">
            PROOFAI unifies deterministic signal forensics, cryptographic provenance inspection,
            modular ML classifiers, and source-linked contextual verification in one auditable
            workbench.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.name} className="surface-card rounded-xl p-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#121722] text-[#7C6BFF]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded border border-white/10 bg-[#0A0D14] px-2.5 py-1 font-mono text-[11px] text-[#98A2B3]">
                    {m.tag}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-semibold text-white">{m.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#98A2B3]">{m.desc}</p>
                <div className="mt-5 border-t border-white/[0.06] pt-4">
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#667085]">
                    Verified Outputs
                  </div>
                  <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {m.outputs.map((o) => (
                      <li key={o} className="flex items-center gap-2 text-xs text-[#CBD5E1]">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Model Registry Transparency Table */}
        <section className="mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#3B82F6]">
                <Cpu className="h-3.5 w-3.5" /> Live Runtime Registry
              </div>
              <h2 className="mt-2 text-2xl font-semibold text-white">
                Transparent Model &amp; Module Status
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-[#98A2B3]">
                This table queries the live PROOFAI backend registry. Modules without local neural
                weights explicitly report <span className="font-mono text-amber-300">weights_unavailable</span>{" "}
                instead of returning simulated predictions.
              </p>
            </div>
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-2 rounded-md bg-[#7C6BFF] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#6B58F5]"
            >
              Launch Workbench <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0D1017]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.08] bg-[#0A0D13] font-mono text-[11px] uppercase tracking-[0.1em] text-[#667085]">
                <tr>
                  <th className="px-4 py-3">Module / Model</th>
                  <th className="px-4 py-3">Modality</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Version</th>
                  <th className="px-4 py-3">Runtime Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {models.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[#667085]">
                      Connect the PROOFAI API service to inspect live runtime module availability.
                    </td>
                  </tr>
                ) : (
                  models.map((m) => (
                    <tr key={m.key} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-white">{m.name}</div>
                        <div className="mt-0.5 text-[11px] text-[#667085]">{m.limitations_summary}</div>
                      </td>
                      <td className="px-4 py-3.5 font-mono uppercase text-[#CBD5E1]">{m.modality}</td>
                      <td className="px-4 py-3.5 font-mono text-[#98A2B3]">{m.model_type}</td>
                      <td className="px-4 py-3.5 font-mono text-[#98A2B3]">v{m.version}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${
                            m.status === "ready"
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                              : m.status === "baseline_only"
                              ? "border-blue-500/30 bg-blue-500/10 text-blue-300"
                              : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                          }`}
                        >
                          {m.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-16 rounded-xl border border-white/[0.08] bg-[#0D1017] p-8 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#7C6BFF]">
              <Layers className="h-3.5 w-3.5" /> Ready to Inspect Real Evidence?
            </div>
            <h3 className="mt-2 text-xl font-semibold text-white">
              Create your analyst account and run your first investigation.
            </h3>
          </div>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 rounded-md bg-[#7C6BFF] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#6B58F5]"
          >
            Start Free Account <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
