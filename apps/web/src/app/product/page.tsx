"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { HeroForensicVisual } from "@/components/marketing/HeroForensicVisual";
import {
  EditorialReveal,
  HairlineRule,
  HeadlineMask,
} from "@/components/editorial/MotionPrimitives";
import { apiFetch, DetectionModelInfo } from "@/lib/api";

const PILLARS = [
  {
    code: "01",
    title: "Image & Manipulation Forensics",
    summary:
      "EXIF & container inspection, JPEG Error Level Analysis heatmaps, 2D-FFT spectral periodicity, Laplacian noise variance, and an 8-feature calibrated physical ML classifier.",
  },
  {
    code: "02",
    title: "Video & Audio Signal Analysis",
    summary:
      "Uniform keyframe extraction, facial sharpness drift, frame-to-frame luminance continuity, FFmpeg MP3/WAV PCM decoding, STFT spectrograms, and 13-band DCT cepstral scoring.",
  },
  {
    code: "03",
    title: "Text, PDF & Contextual Claims",
    summary:
      "Sentence burstiness, lexical diversity, zlib compression-entropy scoring, PDF revision auditing, and zero-key Wikipedia & Crossref scholarly reference lookup.",
  },
  {
    code: "04",
    title: "C2PA Provenance & Signed Dossiers",
    summary:
      "Cryptographic X.509 C2PA credential validation via c2pa-python, XMP edit history extraction, SHA-256 hashed PDF & JSON exports, and direct Gmail report delivery.",
  },
];

export default function ProductPage() {
  const [models, setModels] = useState<DetectionModelInfo[]>([]);

  useEffect(() => {
    apiFetch<DetectionModelInfo[]>("/models")
      .then((res) => {
        if (Array.isArray(res)) setModels(res);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar theme="dark" />

      <main className="mx-auto max-w-[1360px] px-6 py-20 sm:px-10 md:py-28">
        <div className="max-w-3xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#71717A]">
            Platform Architecture
          </div>
          <h1 className="mt-4 font-display text-4xl font-medium leading-[1.02] tracking-[-0.03em] sm:text-6xl">
            <HeadlineMask>Evidence-first digital forensics across five modalities.</HeadlineMask>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A1A1AA]">
            PROOFAI separates signal detection, metadata integrity, cryptographic provenance, and
            contextual verification—never conflating synthetic generation with falsehood or missing
            provenance with forgery.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard/new"
              className="inline-flex items-center gap-2 border border-[#FAFAFA] bg-[#FAFAFA] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090B] transition-colors hover:bg-transparent hover:text-[#FAFAFA]"
            >
              Start Investigation <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2 border border-white/15 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAFAFA] transition-colors hover:border-[#FAFAFA]"
            >
              Pipeline Architecture
            </Link>
          </div>
        </div>

        {/* Interactive Forensic Pipeline Inspector */}
        <EditorialReveal className="mt-16">
          <HeroForensicVisual />
        </EditorialReveal>

        <HairlineRule className="my-20" />

        {/* 4 Core Pillars */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          {PILLARS.map((p, idx) => (
            <EditorialReveal key={p.code} delay={idx * 0.06} className="border-t border-white/[0.1] pt-6">
              <div className="font-mono text-[11px] text-[#71717A]">{p.code}</div>
              <h2 className="mt-3 font-display text-xl font-medium tracking-[-0.01em] text-[#FAFAFA]">
                {p.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">{p.summary}</p>
            </EditorialReveal>
          ))}
        </div>

        {/* Live Detection Model Registry Table */}
        {models.length > 0 && (
          <EditorialReveal className="mt-24">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.1] pb-5">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#71717A]">
                  Live Backend Registry
                </div>
                <h2 className="mt-2 font-display text-2xl font-medium tracking-[-0.02em]">
                  Active Detection Models ({models.length})
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[#71717A]">
                GET /api/v1/models
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.08] font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717A]">
                  <tr>
                    <th className="py-4 pr-4">Model</th>
                    <th className="py-4 pr-4">Modality</th>
                    <th className="py-4 pr-4">Version</th>
                    <th className="py-4 pr-4">Provider</th>
                    <th className="py-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {models.map((m) => (
                    <tr key={m.key} className="hover:bg-white/[0.02]">
                      <td className="py-4 pr-4">
                        <div className="font-medium text-[#FAFAFA]">{m.name}</div>
                        <div className="mt-0.5 font-mono text-[11px] text-[#71717A]">{m.key}</div>
                      </td>
                      <td className="py-4 pr-4 font-mono uppercase text-[#A1A1AA]">
                        {m.modality}
                      </td>
                      <td className="py-4 pr-4 font-mono text-[#A1A1AA]">v{m.version}</td>
                      <td className="py-4 pr-4 text-[#A1A1AA]">{m.provider}</td>
                      <td className="py-4 text-right font-mono uppercase">
                        <span
                          className={
                            m.status === "ready" ? "text-emerald-400" : "text-[#A1A1AA]"
                          }
                        >
                          {m.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </EditorialReveal>
        )}
      </main>

      <Footer theme="dark" />
    </div>
  );
}
