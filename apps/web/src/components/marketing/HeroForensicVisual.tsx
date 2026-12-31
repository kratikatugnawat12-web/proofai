"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  AudioLines,
  FileSearch,
  Film,
  Fingerprint,
  Image as ImageIcon,
} from "lucide-react";
import { apiFetch, DetectionModelInfo } from "@/lib/api";

const TABS = [
  {
    id: "image",
    label: "Image",
    icon: ImageIcon,
    moduleKey: "image_forensic_ela_fft_v1",
    headline: "Error Level Analysis, 2D-FFT Spectrum & Calibrated ML",
    metrics: [
      { label: "Error Level Analysis", value: "JPEG Q=90 · 8×8 grid" },
      { label: "Frequency Domain", value: "2D-FFT radial peak ratio" },
      { label: "Noise Consistency", value: "Laplacian block variance CV" },
      { label: "Forensic Classifier", value: "8-feature PRNU / FFT / ELA" },
    ],
    waveform: [22, 34, 28, 46, 62, 54, 71, 66, 48, 39, 52, 64, 58, 42, 31, 36, 49, 44],
  },
  {
    id: "video",
    label: "Video",
    icon: Film,
    moduleKey: "video_temporal_opencv_v1",
    headline: "Keyframe Extraction, Temporal Continuity & Facial Drift",
    metrics: [
      { label: "Keyframe Sampling", value: "Up to 16 uniform keyframes" },
      { label: "Luminance Continuity", value: "Frame-to-frame delta audit" },
      { label: "Facial Boundary", value: "Face vs background sharpness" },
      { label: "Deepfake Classifier", value: "Multi-frame temporal scorer" },
    ],
    waveform: [30, 32, 35, 31, 58, 61, 34, 33, 36, 40, 68, 64, 38, 35, 33, 31, 34, 32],
  },
  {
    id: "audio",
    label: "Audio",
    icon: AudioLines,
    moduleKey: "audio_spectral_forensics_v1",
    headline: "STFT Spectrogram, High-Frequency Rolloff & Cepstral ML",
    metrics: [
      { label: "Decoder Pipeline", value: "Native WAV + FFmpeg MP3 PCM" },
      { label: "Time-Frequency", value: "STFT spectrogram artifact PNG" },
      { label: "Vocoder Audit", value: "High-band cutoff & silence floor" },
      { label: "Speech Classifier", value: "13-band DCT cepstral variance" },
    ],
    waveform: [18, 44, 68, 52, 74, 62, 38, 55, 78, 66, 42, 58, 70, 49, 36, 51, 40, 24],
  },
  {
    id: "provenance",
    label: "Provenance",
    icon: Fingerprint,
    moduleKey: "provenance_c2pa_inspector_v1",
    headline: "Cryptographic C2PA Content Credentials & XMP History",
    metrics: [
      { label: "Signature Engine", value: "c2pa-python X.509 validator" },
      { label: "Container Scan", value: "JPEG APP11 · PNG caBX · JUMBF" },
      { label: "Edit Lineage", value: "XMP CreatorTool & stEvt actions" },
      { label: "IPTC Assertions", value: "DigitalSourceType parsing" },
    ],
    waveform: [42, 42, 42, 60, 60, 60, 42, 42, 72, 72, 42, 42, 56, 56, 42, 42, 42, 42],
  },
  {
    id: "context",
    label: "Context",
    icon: FileSearch,
    moduleKey: "context_verification_connector_v1",
    headline: "Claim Extraction & Independent Reference Verification",
    metrics: [
      { label: "Claim Parser", value: "Deterministic factual extraction" },
      { label: "Public Connectors", value: "Wikipedia + Crossref Scholarly" },
      { label: "Fact-Check APIs", value: "Google Fact Check / Tavily / Brave" },
      { label: "Epistemic Policy", value: "Unverified never marked false" },
    ],
    waveform: [26, 38, 44, 51, 48, 59, 63, 55, 47, 53, 61, 58, 46, 40, 49, 54, 43, 35],
  },
] as const;

export function HeroForensicVisual() {
  const [activeId, setActiveId] = useState<(typeof TABS)[number]["id"]>("image");
  const [models, setModels] = useState<DetectionModelInfo[]>([]);

  useEffect(() => {
    apiFetch<DetectionModelInfo[]>("/models")
      .then((res) => {
        if (Array.isArray(res)) setModels(res);
      })
      .catch(() => {});
  }, []);

  const current = TABS.find((t) => t.id === activeId) || TABS[0];
  const liveModel = models.find((m) => m.key === current.moduleKey);

  return (
    <div className="border border-white/[0.1] bg-[#0D0D10]">
      {/* Tab Strip */}
      <div className="flex flex-wrap items-center justify-between border-b border-white/[0.08] px-4 sm:px-6">
        <div className="flex flex-wrap">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === activeId;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveId(tab.id)}
                className={`relative inline-flex items-center gap-2 px-4 py-4 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                  active ? "text-[#FAFAFA]" : "text-[#71717A] hover:text-[#D4D4D8]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {active && (
                  <motion.span
                    layoutId="inspector-tab-underline"
                    className="absolute bottom-0 left-0 right-0 h-px bg-[#FAFAFA]"
                    transition={{ duration: 0.25 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717A] md:flex">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>{liveModel ? `${liveModel.key} · ${liveModel.status}` : current.moduleKey}</span>
        </div>
      </div>

      {/* Body */}
      <div className="grid grid-cols-1 divide-y divide-white/[0.08] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="p-6 sm:p-8 lg:col-span-7">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
            Active Pipeline Specification
          </div>
          <h3 className="mt-2 font-display text-xl font-medium tracking-[-0.02em] text-[#FAFAFA] sm:text-2xl">
            {current.headline}
          </h3>

          {/* Restrained Monochrome Signal Visualization */}
          <div className="mt-8 border border-white/[0.08] bg-[#09090B] p-5">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717A]">
              <span>Signal Profile Preview</span>
              <span>{current.moduleKey}</span>
            </div>
            <div className="mt-5 flex h-24 items-end gap-1.5">
              {current.waveform.map((val, idx) => (
                <motion.div
                  key={`${current.id}-${idx}`}
                  initial={{ height: "12%" }}
                  animate={{ height: `${val}%` }}
                  transition={{ duration: 0.45, delay: idx * 0.015 }}
                  className="flex-1 bg-white/80"
                  style={{ opacity: 0.25 + (val / 100) * 0.75 }}
                />
              ))}
            </div>
          </div>

          {liveModel && (
            <p className="mt-5 text-xs leading-relaxed text-[#A1A1AA]">
              <span className="font-mono text-[11px] text-[#FAFAFA]">
                v{liveModel.version} · {liveModel.provider}:
              </span>{" "}
              {liveModel.limitations_summary}
            </p>
          )}
        </div>

        <div className="divide-y divide-white/[0.08] lg:col-span-5">
          {current.metrics.map((m) => (
            <div key={m.label} className="p-5 sm:px-6">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
                {m.label}
              </div>
              <div className="mt-1.5 text-sm font-medium text-[#FAFAFA]">{m.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
