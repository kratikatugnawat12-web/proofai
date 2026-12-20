"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  AudioLines,
  FileSearch,
  Film,
  Fingerprint,
  Image as ImageIcon,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { apiFetch, DetectionModelInfo } from "@/lib/api";

type LayerId = "image" | "video" | "audio" | "provenance" | "context";

interface LayerSpec {
  id: LayerId;
  label: string;
  short: string;
  icon: React.ComponentType<{ className?: string }>;
  moduleName: string;
  pipelineStage: string;
  statusTag: string;
  accentHex: string;
  secondaryHex: string;
  summary: string;
  metrics: { label: string; value: string; note: string }[];
  observations: string[];
  waveFreq: number;
  wavePhase: number;
}

const LAYERS: LayerSpec[] = [
  {
    id: "image",
    label: "Image Signal Forensics",
    short: "IMAGE",
    icon: ImageIcon,
    moduleName: "image_forensic_ela_fft_v1",
    pipelineStage: "ELA Residual + 2D FFT + Noise Profile",
    statusTag: "SIGNAL LAYER",
    accentHex: "#FF168C",
    secondaryHex: "#142DFF",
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
    waveFreq: 3.2,
    wavePhase: 0.4,
  },
  {
    id: "video",
    label: "Video Temporal & Facial Layer",
    short: "VIDEO",
    icon: Film,
    moduleName: "video_temporal_opencv_v1",
    pipelineStage: "Keyframe Sampling + Temporal Delta + Face Sharpness",
    statusTag: "TEMPORAL LAYER",
    accentHex: "#142DFF",
    secondaryHex: "#B5FF00",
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
    waveFreq: 5.1,
    wavePhase: 1.2,
  },
  {
    id: "audio",
    label: "Audio Spectral Forensics",
    short: "AUDIO",
    icon: AudioLines,
    moduleName: "audio_spectral_forensics_v1",
    pipelineStage: "Mutagen Metadata + STFT Spectrogram + Rolloff",
    statusTag: "ACOUSTIC LAYER",
    accentHex: "#B5FF00",
    secondaryHex: "#FF168C",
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
    waveFreq: 7.4,
    wavePhase: 2.1,
  },
  {
    id: "provenance",
    label: "C2PA & XMP Provenance",
    short: "PROVENANCE",
    icon: Fingerprint,
    moduleName: "provenance_c2pa_inspector_v1",
    pipelineStage: "JUMBF Manifest + Cryptographic Signature + XMP History",
    statusTag: "PROVENANCE LAYER",
    accentHex: "#FFE600",
    secondaryHex: "#FF168C",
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
    waveFreq: 2.4,
    wavePhase: 0.9,
  },
  {
    id: "context",
    label: "Contextual Claims & Sources",
    short: "CONTEXT",
    icon: FileSearch,
    moduleName: "context_verification_connector_v1",
    pipelineStage: "Claim Extraction + Linked Evidence + Stance Audit",
    statusTag: "CONTEXT LAYER",
    accentHex: "#E51B32",
    secondaryHex: "#FFE600",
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
    waveFreq: 4.3,
    wavePhase: 1.7,
  },
];

function buildWavePath(freq: number, phase: number, amp: number, yMid: number): string {
  const pts: string[] = [];
  for (let x = 0; x <= 420; x += 6) {
    const t = (x / 420) * Math.PI * 2;
    const env = Math.sin((x / 420) * Math.PI);
    const y =
      yMid +
      Math.sin(t * freq + phase) * amp * (0.45 + 0.55 * env) +
      Math.cos(t * (freq * 1.9) - phase) * (amp * 0.28);
    pts.push(`${x === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

export function HeroForensicVisual() {
  const [activeId, setActiveId] = useState<LayerId>("image");
  const [liveModels, setLiveModels] = useState<Record<string, DetectionModelInfo>>({});
  const active = LAYERS.find((l) => l.id === activeId) ?? LAYERS[0]!;

  useEffect(() => {
    apiFetch<DetectionModelInfo[]>("/models")
      .then((list) => {
        const map: Record<string, DetectionModelInfo> = {};
        for (const m of list) {
          map[m.key] = m;
        }
        setLiveModels(map);
      })
      .catch(() => {});
  }, []);

  const liveMatch = liveModels[active.moduleName];
  const blueWave = buildWavePath(active.waveFreq, active.wavePhase, 22, 46);
  const pinkWave = buildWavePath(active.waveFreq * 1.35, active.wavePhase + 1.4, 15, 46);

  return (
    <div className="relative border-2 border-[#F1EEE8] bg-[#080808] shadow-[10px_10px_0px_#FF168C]">
      {/* Synth Rack Top Bezel */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#F1EEE8] bg-[#101014] px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-2.5 w-2.5 animate-pulse bg-[#B5FF00]" />
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#F1EEE8]">
            PROOFAI // SYNTH-FORENSIC WORKSTATION MK-01
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em]">
          <span className="inline-flex items-center gap-1 text-[#B5FF00]">
            <Radio className="h-3 w-3" />
            {liveMatch ? `RUNTIME: ${liveMatch.status.toUpperCase()}` : "4-PILLAR ENGINE"}
          </span>
          <span className="border border-[#FF168C] bg-[#FF168C]/15 px-1.5 py-0.5 text-[#FF168C]">
            CH-0{LAYERS.findIndex((l) => l.id === activeId) + 1}
          </span>
        </div>
      </div>

      {/* Modality Patchbay Tabs (Preserving exact IMAGE / VIDEO / AUDIO / PROVENANCE / CONTEXT) */}
      <div className="grid grid-cols-2 border-b-2 border-[#F1EEE8] bg-[#080808] sm:grid-cols-5">
        {LAYERS.map((layer, idx) => {
          const Icon = layer.icon;
          const isSelected = layer.id === activeId;
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => setActiveId(layer.id)}
              className={`relative flex items-center justify-center gap-1.5 border-b border-r border-white/15 px-3 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.12em] transition-all sm:border-b-0 ${
                isSelected
                  ? "bg-[#B5FF00] text-[#080808]"
                  : "bg-[#0B0B0E] text-[#F1EEE8] hover:bg-[#FF168C] hover:text-[#080808]"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{layer.short}</span>
              <span className="hidden text-[9px] opacity-60 xl:inline">0{idx + 1}</span>
            </button>
          );
        })}
      </div>

      {/* Experimental Y2K Oscilloscope & Signal Layer Telemetry */}
      <div className="synth-grid relative border-b-2 border-white/15 bg-[#06070A] px-5 py-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
          <span className="flex items-center gap-2">
            <span
              className="border border-[#080808] px-2 py-0.5 font-bold text-[#080808]"
              style={{ backgroundColor: active.accentHex }}
            >
              {active.statusTag}
            </span>
            <span className="text-[#B5FF00]">{active.moduleName}</span>
          </span>
          <span className="text-[#A8A5A2]">
            {liveMatch ? `v${liveMatch.version} // ${liveMatch.provider}` : active.pipelineStage}
          </span>
        </div>

        {/* Live Animated Dual-Trace Oscilloscope SVG */}
        <div className="relative h-24 w-full overflow-hidden border border-[#B5FF00]/30 bg-[#050608]">
          {/* Horizontal calibration center line */}
          <div className="absolute inset-x-0 top-1/2 h-[1px] bg-[#B5FF00]/20" />
          {/* Vertical animated scanning laser */}
          <div className="animate-scanline pointer-events-none absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-[#B5FF00]/25 to-transparent" />

          <svg
            viewBox="0 0 420 92"
            preserveAspectRatio="none"
            className="h-full w-full"
            aria-label={`Signal trace visualization for ${active.label}`}
          >
            {/* Electric-blue primary carrier wave */}
            <motion.path
              key={`blue-${active.id}`}
              d={blueWave}
              fill="none"
              stroke="#142DFF"
              strokeWidth="2.6"
              initial={{ pathLength: 0.15, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
            />
            {/* Hot-pink secondary harmonic / residual trace */}
            <motion.path
              key={`pink-${active.id}`}
              d={pinkWave}
              fill="none"
              stroke="#FF168C"
              strokeWidth="2"
              strokeDasharray="6 3"
              initial={{ pathLength: 0.1, opacity: 0.3 }}
              animate={{ pathLength: 1, opacity: 0.95 }}
              transition={{ duration: 0.65, ease: "easeOut" }}
            />
          </svg>

          {/* Measurement ruler ticks */}
          <div className="pointer-events-none absolute bottom-1 left-2 right-2 flex justify-between font-mono text-[9px] text-[#B5FF00]/75">
            <span>0.00 Hz</span>
            <span>FFT-RADIAL</span>
            <span className="text-[#FF168C]">RESIDUAL TRACE</span>
            <span>NYQUIST</span>
          </div>
        </div>
      </div>

      {/* Active Modality Forensic Readout */}
      <div className="p-5 sm:p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.16 }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl uppercase tracking-wide text-[#F1EEE8] sm:text-3xl">
                  {active.label}
                </h3>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#FFE600]">
                  {active.pipelineStage}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 border border-[#142DFF] bg-[#142DFF]/20 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#F1EEE8]">
                <Activity className="h-3.5 w-3.5 text-[#B5FF00]" />
                <span>DETERMINISTIC + PLUGGABLE ML</span>
              </div>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#D2CEC8]">{active.summary}</p>

            {/* 3 Technical Instrument Cards */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {active.metrics.map((m) => (
                <div
                  key={m.label}
                  className="border-2 border-white/15 bg-[#0D0D10] p-3.5 transition-colors hover:border-[#B5FF00]"
                >
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A8A5A2]">
                    {m.label}
                  </div>
                  <div className="mt-1.5 font-display text-xl uppercase tracking-wide text-[#B5FF00]">
                    {m.value}
                  </div>
                  <div className="mt-1 text-[11px] leading-snug text-[#D2CEC8]">{m.note}</div>
                </div>
              ))}
            </div>

            {/* Epistemic Verification Box */}
            <div className="mt-5 border-2 border-[#FF168C]/50 bg-[#120A10] p-3.5">
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#FF168C]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#B5FF00]" />
                <span>Epistemic Verification Guarantees (Zero Fabricated Scores)</span>
              </div>
              <ul className="mt-2 space-y-1.5 text-xs text-[#F1EEE8]">
                {active.observations.map((obs) => (
                  <li key={obs} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#B5FF00]" />
                    <span>{obs}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom 4-Pillar Bus Strip */}
      <div className="grid grid-cols-2 divide-x divide-y divide-white/15 border-t-2 border-[#F1EEE8] bg-[#0B0B0E] text-center font-mono text-[10px] font-bold uppercase tracking-[0.14em] sm:grid-cols-4 sm:divide-y-0">
        <div className="py-2.5 text-[#FF168C]">01. DETECTION</div>
        <div className="py-2.5 text-[#FFE600]">02. METADATA</div>
        <div className="py-2.5 text-[#B5FF00]">03. PROVENANCE</div>
        <div className="py-2.5 text-[#142DFF] sm:text-[#6B8AFF]">04. CONTEXT</div>
      </div>
    </div>
  );
}
