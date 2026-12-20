"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  AudioLines,
  FileSearch,
  Film,
  Fingerprint,
  Image as ImageIcon,
  Layers,
  ShieldCheck,
} from "lucide-react";

type LayerId = "image" | "video" | "audio" | "provenance" | "context";

interface LayerSpec {
  id: LayerId;
  label: string;
  short: string;
  icon: React.ComponentType<{ className?: string }>;
  moduleName: string;
  pipelineStage: string;
  statusTag: string;
  statusTone: string;
  summary: string;
  metrics: { label: string; value: string; note: string }[];
  observations: string[];
}

const LAYERS: LayerSpec[] = [
  {
    id: "image",
    label: "Image Signal Forensics",
    short: "Image",
    icon: ImageIcon,
    moduleName: "image_forensic_ela_fft_v1",
    pipelineStage: "ELA Residual + 2D FFT + Noise Profile",
    statusTag: "SIGNAL LAYER",
    statusTone: "text-[#7C6BFF] border-[#7C6BFF]/35 bg-[#7C6BFF]/10",
    summary:
      "Inspects JPEG Q=90 Error Level residuals, 2D radial power spectrum peaks, and block-wise Laplacian sensor noise consistency alongside EXIF container telemetry.",
    metrics: [
      { label: "ELA Block Grid", value: "8 x 8 ROI", note: "Localized compression residual mapping" },
      { label: "Frequency Analysis", value: "2D FFT", note: "Radial HF/LF energy & periodic spike ratio" },
      { label: "EXIF & XMP", value: "Parsed", note: "Camera make, software tags, chunk audit" },
    ],
    observations: [
      "Separates localized recompression hotspots from global social-media compression.",
      "Flags explicit generative metadata markers when present without inventing neural scores.",
    ],
  },
  {
    id: "video",
    label: "Video Temporal & Facial Layer",
    short: "Video",
    icon: Film,
    moduleName: "video_temporal_opencv_v1",
    pipelineStage: "Keyframe Sampling + Temporal Delta + Face Sharpness",
    statusTag: "TEMPORAL LAYER",
    statusTone: "text-blue-300 border-blue-500/35 bg-blue-500/10",
    summary:
      "Extracts uniform keyframes via OpenCV, profiles frame-to-frame luminance discontinuities, and compares frontal facial sharpness ratios against scene background noise.",
    metrics: [
      { label: "Frame Sampling", value: "16 Keyframes", note: "Uniform timeline extraction & thumbnails" },
      { label: "Temporal Delta", value: "Continuity", note: "Detects abrupt splice jumps & drops" },
      { label: "Facial Ratio", value: "ROI vs Frame", note: "Monitors over-smoothing & flicker" },
    ],
    observations: [
      "Distinguishes legitimate editorial cuts from localized facial smoothing anomalies.",
      "Pluggable Xception/ViT deepfake classifier contract reports UNAVAILABLE when weights are absent.",
    ],
  },
  {
    id: "audio",
    label: "Audio Spectral Forensics",
    short: "Audio",
    icon: AudioLines,
    moduleName: "audio_spectral_forensics_v1",
    pipelineStage: "Mutagen Metadata + STFT Spectrogram + Rolloff",
    statusTag: "ACOUSTIC LAYER",
    statusTone: "text-cyan-300 border-cyan-500/35 bg-cyan-500/10",
    summary:
      "Computes real STFT spectrograms, inspects bandlimited high-frequency vocoder cutoffs, measures spectral flatness, and profiles digital silence floor uniformity.",
    metrics: [
      { label: "Spectrogram", value: "STFT PNG", note: "Full time-frequency forensic render" },
      { label: "HF Rolloff", value: "Band Audit", note: "Checks steep neural vocoder dropoffs" },
      { label: "Noise Floor", value: "Dynamic dB", note: "Flags sterile digital-zero pauses" },
    ],
    observations: [
      "Explicitly notes when telephony or low-bitrate MP3 codecs mimic vocoder cutoffs.",
      "WAV PCM decodes natively; Wav2Vec2 synthetic speech contract loads optionally.",
    ],
  },
  {
    id: "provenance",
    label: "C2PA & XMP Provenance",
    short: "Provenance",
    icon: Fingerprint,
    moduleName: "provenance_c2pa_inspector_v1",
    pipelineStage: "JUMBF Manifest + Cryptographic Signature + XMP History",
    statusTag: "PROVENANCE LAYER",
    statusTone: "text-emerald-300 border-emerald-500/35 bg-emerald-500/10",
    summary:
      "Scans binary JUMBF/C2PA boxes, IPTC DigitalSourceType declarations, and XMP CreatorTool edit history. Cryptographically verifies signatures when c2pa-python is enabled.",
    metrics: [
      { label: "Standard", value: "C2PA / JUMBF", note: "Content Credentials & caBX detection" },
      { label: "XMP History", value: "stEvt Log", note: "Creator software & action timeline" },
      { label: "Epistemic Rule", value: "Non-Penalty", note: "Missing C2PA never equals fake" },
    ],
    observations: [
      "Separates cryptographic provenance verification from visual manipulation detection.",
      "Preserves chain-of-custody SHA-256 and SHA-512 digests on every uploaded file.",
    ],
  },
  {
    id: "context",
    label: "Contextual Claims & Sources",
    short: "Context",
    icon: FileSearch,
    moduleName: "context_verification_connector_v1",
    pipelineStage: "Claim Extraction + Linked Evidence + Stance Audit",
    statusTag: "CONTEXT LAYER",
    statusTone: "text-amber-300 border-amber-500/35 bg-amber-500/10",
    summary:
      "Extracts quantitative, temporal, and attributed factual claims from text and PDFs, links configured fact-check connectors or analyst primary sources, and audits stance.",
    metrics: [
      { label: "Claim Parser", value: "Deterministic", note: "Extracts verifiable factual assertions" },
      { label: "Citation Audit", value: "URL & DOI", note: "Captures inline references automatically" },
      { label: "Unverified Rule", value: "Transparent", note: "Never marks missing sources as false" },
    ],
    observations: [
      "Every factual conclusion links directly to supporting, contradicting, or contextual sources.",
      "Distinguishes synthetic authorship from factual accuracy at the evidence layer.",
    ],
  },
];

export function HeroForensicVisual() {
  const [activeId, setActiveId] = useState<LayerId>("image");
  const active = LAYERS.find((l) => l.id === activeId) ?? LAYERS[0]!;

  return (
    <div className="surface-panel relative overflow-hidden rounded-xl shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
      {/* Top forensic console chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0B0E15] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#CBD5E1]">
            PROOFAI // MULTI-LAYER FORENSIC INSPECTOR
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-[#667085]">
          <Layers className="h-3.5 w-3.5 text-[#7C6BFF]" />
          <span>4-PILLAR UNIFIED EVIDENCE ENGINE</span>
        </div>
      </div>

      {/* Interactive Layer Switcher */}
      <div className="flex flex-wrap gap-1.5 border-b border-white/[0.06] bg-[#090C12] px-4 py-2.5">
        {LAYERS.map((layer) => {
          const Icon = layer.icon;
          const isSelected = layer.id === activeId;
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => setActiveId(layer.id)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-all ${
                isSelected
                  ? "border-[#7C6BFF]/50 bg-[#7C6BFF]/15 text-white"
                  : "border-white/[0.06] bg-white/[0.02] text-[#98A2B3] hover:border-white/15 hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{layer.short}</span>
            </button>
          );
        })}
      </div>

      {/* Animated Layer Body */}
      <div className="p-5 sm:p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.12em] ${active.statusTone}`}
                  >
                    {active.statusTag}
                  </span>
                  <span className="font-mono text-[11px] text-[#667085]">
                    {active.moduleName}
                  </span>
                </div>
                <h3 className="mt-2.5 text-lg font-semibold text-white">
                  {active.label}
                </h3>
                <p className="mt-1 text-xs font-mono text-[#7C6BFF]">
                  {active.pipelineStage}
                </p>
              </div>

              {/* Architectural signal schematic */}
              <div className="hidden items-center gap-1.5 rounded-md border border-white/[0.07] bg-[#07090D] px-3 py-2 sm:flex">
                <Activity className="h-3.5 w-3.5 text-[#3B82F6]" />
                <div className="flex items-end gap-0.5 h-5">
                  {[35, 62, 48, 84, 56, 72, 40, 68, 90, 52].map((h, i) => (
                    <span
                      key={i}
                      style={{ height: `${h}%` }}
                      className="w-1 rounded-sm bg-gradient-to-t from-[#3B82F6]/60 to-[#7C6BFF]"
                    />
                  ))}
                </div>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#98A2B3]">
              {active.summary}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {active.metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-lg border border-white/[0.07] bg-[#080B10] p-3.5"
                >
                  <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#667085]">
                    {m.label}
                  </div>
                  <div className="mt-1.5 font-mono text-sm font-semibold text-[#EEF1F7]">
                    {m.value}
                  </div>
                  <div className="mt-1 text-[11px] leading-snug text-[#98A2B3]">
                    {m.note}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-lg border border-white/[0.06] bg-[#080B10]/80 p-3.5">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#98A2B3]">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>Epistemic Verification Guarantees</span>
              </div>
              <ul className="mt-2 space-y-1.5 text-xs text-[#CBD5E1]">
                {active.observations.map((obs) => (
                  <li key={obs} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#7C6BFF]" />
                    <span>{obs}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom pipeline bar */}
      <div className="grid grid-cols-4 divide-x divide-white/[0.06] border-t border-white/[0.07] bg-[#080A0F] text-center font-mono text-[10px] uppercase tracking-[0.1em] text-[#667085]">
        <div className="py-2.5 text-[#CBD5E1]">1. Detection</div>
        <div className="py-2.5 text-[#CBD5E1]">2. Metadata</div>
        <div className="py-2.5 text-[#CBD5E1]">3. Provenance</div>
        <div className="py-2.5 text-[#CBD5E1]">4. Context</div>
      </div>
    </div>
  );
}
