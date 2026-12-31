"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { AudioLines, FileSearch, Film, Fingerprint, Image as ImageIcon } from "lucide-react";

const TABS = [
  {
    id: "image",
    label: "Image",
    icon: ImageIcon,
    accent: "#FF1F8F",
    headline: "Detect visual edits, synthetic textures & frequency artifacts",
    highlights: [
      { label: "Error Level Heatmaps", value: "Pinpoint re-saved or spliced image zones" },
      { label: "Frequency Spectrum", value: "Reveal periodic upsampling & generation traces" },
      { label: "Noise Consistency", value: "Measure local sensor-grain uniformity" },
      { label: "Metadata Audit", value: "Inspect EXIF camera and software history" },
    ],
    waveform: [22, 34, 28, 46, 68, 54, 78, 66, 48, 39, 52, 72, 58, 42, 31, 36, 56, 44],
  },
  {
    id: "video",
    label: "Video",
    icon: Film,
    accent: "#2563FF",
    headline: "Trace frame-level anomalies & facial boundary shifts",
    highlights: [
      { label: "Keyframe Extraction", value: "Sample frames uniformly across the timeline" },
      { label: "Temporal Continuity", value: "Spot abrupt luminance or splice jumps" },
      { label: "Facial Sharpness", value: "Compare face detail against surrounding scene" },
      { label: "Timeline Evidence", value: "Inspect frame thumbnails with timestamps" },
    ],
    waveform: [30, 32, 35, 31, 64, 68, 34, 33, 36, 40, 76, 70, 38, 35, 33, 31, 34, 32],
  },
  {
    id: "audio",
    label: "Audio",
    icon: AudioLines,
    accent: "#8B5CF6",
    headline: "Inspect voice recordings for synthetic speech cues",
    highlights: [
      { label: "Spectrogram Render", value: "Visual time-frequency acoustic breakdown" },
      { label: "High-Band Rolloff", value: "Flag vocoder cutoffs and compression artifacts" },
      { label: "Silence Floor", value: "Evaluate ambient room-tone consistency" },
      { label: "Cepstral Analysis", value: "Measure acoustic naturalness across bands" },
    ],
    waveform: [18, 44, 72, 52, 82, 62, 38, 55, 86, 66, 42, 58, 76, 49, 36, 51, 40, 24],
  },
  {
    id: "provenance",
    label: "Provenance",
    icon: Fingerprint,
    accent: "#B8FF00",
    headline: "Verify cryptographic C2PA Content Credentials & edit history",
    highlights: [
      { label: "Signature Verification", value: "Validate embedded C2PA cryptographic signatures" },
      { label: "Creator Lineage", value: "Surface issuer, signing time & editing tools" },
      { label: "Source Assertions", value: "Read IPTC DigitalSourceType declarations" },
      { label: "Fair Interpretation", value: "Missing credentials never imply forgery" },
    ],
    waveform: [42, 42, 42, 66, 66, 66, 42, 42, 78, 78, 42, 42, 60, 60, 42, 42, 42, 42],
  },
  {
    id: "context",
    label: "Context",
    icon: FileSearch,
    accent: "#FF1F8F",
    headline: "Extract claims & link independent primary sources",
    highlights: [
      { label: "Claim Extraction", value: "Isolate verifiable factual statements automatically" },
      { label: "Reference Lookup", value: "Surface public encyclopedic & scholarly links" },
      { label: "Analyst Sources", value: "Attach supporting or contradicting citations" },
      { label: "Signed Dossiers", value: "Export hashed PDF reports & email via Gmail" },
    ],
    waveform: [26, 38, 44, 54, 48, 62, 70, 55, 47, 56, 68, 58, 46, 40, 52, 60, 43, 35],
  },
] as const;

export function HeroForensicVisual() {
  const [activeId, setActiveId] = useState<(typeof TABS)[number]["id"]>("image");
  const current = TABS.find((t) => t.id === activeId) || TABS[0];

  return (
    <div className="chrome-surface overflow-hidden bg-[#08080F]/90">
      <div className="flex flex-wrap items-center justify-between border-b border-white/[0.1] px-4 sm:px-6">
        <div className="flex flex-wrap">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === activeId;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveId(tab.id)}
                className={`relative inline-flex items-center gap-2 px-4 py-4 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                  active ? "text-white" : "text-[#7A8094] hover:text-[#D0D4E2]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" style={{ color: active ? tab.accent : undefined }} />
                <span>{tab.label}</span>
                {active && (
                  <motion.span
                    layoutId="cyber-tab-line"
                    className="absolute bottom-0 left-0 right-0 h-[2px]"
                    style={{ backgroundColor: tab.accent }}
                    transition={{ duration: 0.25 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-white/[0.08] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="p-6 sm:p-8 lg:col-span-7">
          <div
            className="font-mono text-[10px] uppercase tracking-[0.2em]"
            style={{ color: current.accent }}
          >
            {current.label} Intelligence
          </div>
          <h3 className="mt-2 font-syne text-xl font-bold text-white sm:text-2xl">
            {current.headline}
          </h3>

          <div className="mt-8 border border-white/[0.08] bg-[#050508] p-5">
            <div className="flex h-24 items-end gap-1.5">
              {current.waveform.map((val, idx) => (
                <motion.div
                  key={`${current.id}-${idx}`}
                  initial={{ height: "12%" }}
                  animate={{ height: `${val}%` }}
                  transition={{ duration: 0.45, delay: idx * 0.015 }}
                  className="flex-1"
                  style={{
                    background: `linear-gradient(180deg, ${current.accent}, rgba(255,255,255,0.18))`,
                    opacity: 0.35 + (val / 100) * 0.65,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="divide-y divide-white/[0.08] lg:col-span-5">
          {current.highlights.map((m) => (
            <div key={m.label} className="p-5 sm:px-6">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9499AD]">
                {m.label}
              </div>
              <div className="mt-1.5 text-sm text-white">{m.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
