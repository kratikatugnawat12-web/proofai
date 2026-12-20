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
  ShieldCheck,
} from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { SparkStar, TapeStrip, TornPaperEdge } from "@/components/y2k/ZineGraphics";
import { apiFetch, DetectionModelInfo } from "@/lib/api";

const MODULES = [
  {
    code: "01",
    icon: ImageIcon,
    name: "Image Intelligence Pipeline",
    tag: "JPG / PNG / WEBP",
    accent: "#FF168C",
    desc: "Extracts EXIF & container metadata, computes JPEG Q=90 Error Level Analysis (ELA) heatmaps with 8x8 hotspot localization, profiles 2D-FFT spectra, and runs optional ViT/EfficientNet neural detectors.",
    outputs: ["ELA Residual Heatmap PNG", "2D-FFT Radial Spectrum PNG", "Block Laplacian Noise CV", "Generator & Editing Markers"],
  },
  {
    code: "02",
    icon: Film,
    name: "Video Intelligence Pipeline",
    tag: "MP4 / MOV",
    accent: "#142DFF",
    desc: "Decodes container telemetry via OpenCV, samples uniform keyframes across the timeline, detects abrupt temporal discontinuities, and inspects frontal facial sharpness ratios.",
    outputs: ["Uniform Keyframe Thumbnails", "Temporal Luminance Delta", "Facial Sharpness Ratio", "Pluggable Xception Contract"],
  },
  {
    code: "03",
    icon: AudioLines,
    name: "Audio & Voice Pipeline",
    tag: "WAV / MP3",
    accent: "#B5FF00",
    desc: "Extracts Mutagen codec and ID3/RIFF metadata, decodes waveforms into STFT spectrograms, measures high-frequency vocoder dropoff, spectral flatness, and sterile silence floors.",
    outputs: ["STFT Forensic Spectrogram", "HF Cutoff Dropoff (dB)", "Dynamic Range & Noise Floor", "Pluggable Wav2Vec2 Contract"],
  },
  {
    code: "04",
    icon: FileText,
    name: "Text & PDF Document Pipeline",
    tag: "PDF / TXT",
    accent: "#FFE600",
    desc: "Audits PDF Creator/Producer metadata, incremental revision trailers (%%EOF), embedded images, and JavaScript markers. Runs sentence burstiness, MATTR diversity, and claim extraction.",
    outputs: ["PDF Revision & Image Audit", "Burstiness & Entropy Profile", "Candidate Factual Claims", "Inline URL & DOI Citations"],
  },
  {
    code: "05",
    icon: Fingerprint,
    name: "C2PA Content Credentials",
    tag: "C2PA / JUMBF / XMP",
    accent: "#E51B32",
    desc: "Inspects binary JUMBF/C2PA boxes, runs cryptographic verification when c2pa-python is installed, parses IPTC DigitalSourceType declarations, and extracts XMP edit histories.",
    outputs: ["Signature Verification", "JUMBF / caBX Detection", "XMP stEvt Action Log", "Non-Penalty Missing Rule"],
  },
  {
    code: "06",
    icon: FileSearch,
    name: "Unified Evidence Engine",
    tag: "4-PILLAR ENGINE",
    accent: "#F1EEE8",
    desc: "Combines Detection, Metadata, Provenance, and Contextual source evidence without blindly averaging model scores. Every assessment includes confidence bands and explicit limitations.",
    outputs: ["7 Honest Assessment States", "Fact Check / Tavily Hooks", "Analyst Source Linking", "SHA-256 PDF & JSON Reports"],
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
    <div className="min-h-screen bg-[#080808] text-[#F1EEE8]">
      <Navbar />

      <section className="xerox-noise border-b-2 border-[#FF168C] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <TapeStrip label="01 // PRODUCT ARCHITECTURE" className="-rotate-1" />
            <SparkStar className="h-7 w-7" fill="#FFE600" />
          </div>
          <h1 className="mt-5 font-display text-5xl uppercase leading-[0.9] text-[#F1EEE8] text-misregister sm:text-7xl">
            FORENSIC INTELLIGENCE ACROSS EVERY MODALITY.
          </h1>
          <p className="mt-4 max-w-2xl border-l-4 border-[#B5FF00] pl-4 text-base text-[#D2CEC8]">
            Deterministic signal forensics, cryptographic provenance inspection, replaceable ML
            contracts, and source-linked claim verification—zero black boxes.
          </p>

          <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {MODULES.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.name}
                  className="border-2 border-[#F1EEE8]/25 bg-[#0E0E11] p-6 transition-all hover:border-[#F1EEE8] hover:shadow-[7px_7px_0px_#FF168C]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="inline-flex h-10 w-10 items-center justify-center border-2 border-[#080808] text-[#080808]"
                        style={{ backgroundColor: m.accent }}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs font-bold uppercase text-[#A8A5A2]">
                        MOD-{m.code}
                      </span>
                    </div>
                    <span className="border border-[#B5FF00] bg-[#B5FF00]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#B5FF00]">
                      {m.tag}
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-2xl uppercase tracking-wide text-[#F1EEE8]">
                    {m.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#A8A5A2]">{m.desc}</p>
                  <div className="mt-5 border-t border-white/15 pt-4">
                    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {m.outputs.map((o) => (
                        <li key={o} className="flex items-center gap-2 font-mono text-[11px] text-[#F1EEE8]">
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#B5FF00]" />
                          <span>{o}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live Model Registry Table on Vintage Paper */}
      <section className="paper-grain text-[#080808]">
        <TornPaperEdge fill="#080808" flip className="h-6 w-full" />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#142DFF]">
                <Cpu className="h-4 w-4" /> LIVE BACKEND REGISTRY // /API/V1/MODELS
              </div>
              <h2 className="mt-2 font-display text-4xl uppercase text-[#080808] sm:text-5xl">
                TRANSPARENT MODEL &amp; MODULE STATUS
              </h2>
              <p className="mt-2 max-w-2xl text-sm font-medium text-[#080808]/80">
                Queried live from the PROOFAI API. Modules without neural weights explicitly report{" "}
                <span className="bg-[#FFE600] px-1.5 py-0.5 font-mono font-bold">
                  weights_unavailable
                </span>{" "}
                instead of fabricating scores.
              </p>
            </div>
            <Link
              href="/auth/register"
              className="punk-shadow-pink inline-flex items-center gap-2 border-2 border-[#080808] bg-[#B5FF00] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#080808]"
            >
              Launch Workbench <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 overflow-x-auto border-2 border-[#080808] bg-[#080808] text-[#F1EEE8] shadow-[8px_8px_0px_#142DFF]">
            <table className="w-full text-left text-xs">
              <thead className="border-b-2 border-[#FF168C] bg-[#111115] font-mono text-[10px] uppercase tracking-[0.14em] text-[#FFE600]">
                <tr>
                  <th className="px-4 py-3">Module / Model</th>
                  <th className="px-4 py-3">Modality</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Ver</th>
                  <th className="px-4 py-3">Runtime Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {models.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center font-mono text-[#A8A5A2]">
                      Loading live model registry from /api/v1/models...
                    </td>
                  </tr>
                ) : (
                  models.map((m) => (
                    <tr key={m.key} className="hover:bg-white/[0.04]">
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-[#F1EEE8]">{m.name}</div>
                        <div className="mt-0.5 text-[11px] text-[#A8A5A2]">{m.limitations_summary}</div>
                      </td>
                      <td className="px-4 py-3.5 font-mono uppercase text-[#FFE600]">{m.modality}</td>
                      <td className="px-4 py-3.5 font-mono text-[#A8A5A2]">{m.model_type}</td>
                      <td className="px-4 py-3.5 font-mono text-[#A8A5A2]">v{m.version}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                            m.status === "ready"
                              ? "border-[#080808] bg-[#B5FF00] text-[#080808]"
                              : m.status === "baseline_only"
                              ? "border-[#080808] bg-[#142DFF] text-[#F1EEE8]"
                              : "border-[#080808] bg-[#FFE600] text-[#080808]"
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
        </div>
      </section>

      <Footer />
    </div>
  );
}
