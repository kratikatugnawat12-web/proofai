"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { HeroForensicVisual } from "@/components/marketing/HeroForensicVisual";
import { EditorialReveal, HairlineRule } from "@/components/editorial/MotionPrimitives";

const PILLARS = [
  {
    code: "01",
    accent: "text-[#FF1F8F]",
    title: "Visual & Manipulation Forensics",
    summary:
      "Inspect photographs and generated imagery through Error Level Analysis heatmaps, frequency spectra, local noise patterns, and metadata audits.",
  },
  {
    code: "02",
    accent: "text-[#2563FF]",
    title: "Video & Voice Verification",
    summary:
      "Examine video keyframes for temporal splicing or facial drift, and inspect audio clips through spectrograms and vocal signal indicators.",
  },
  {
    code: "03",
    accent: "text-[#8B5CF6]",
    title: "Documents & Contextual Claims",
    summary:
      "Audit PDF structure, extract embedded images and factual claims, and link independent reference sources without jumping to conclusions.",
  },
  {
    code: "04",
    accent: "text-[#B8FF00]",
    title: "Cryptographic Provenance & Reports",
    summary:
      "Verify C2PA Content Credentials, preserve full evidence reasoning, export SHA-256 hashed PDF dossiers, and share reports directly via Gmail.",
  },
];

export default function ProductPage() {
  return (
    <div className="min-h-screen bg-[#050508] text-[#F4F4F8]">
      <Navbar />

      <main className="mx-auto max-w-[1400px] px-5 pb-24 pt-28 sm:px-8 md:pt-36">
        <div className="max-w-4xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF1F8F]">
            EXPLORE PROOFAI
          </div>
          <h1 className="mt-4 font-display text-5xl uppercase leading-[0.9] text-chrome sm:text-7xl md:text-8xl">
            BUILT TO VERIFY
            <br />
            DIGITAL REALITY.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#B4B9CC]">
            Every investigation separates signal detection, metadata, provenance, and context—so
            you always see the real evidence behind a conclusion.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard/new"
              className="chrome-btn inline-flex items-center gap-2 px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.18em]"
            >
              Start Investigation <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2 border border-white/20 px-7 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.18em] text-white transition-colors hover:border-[#FF1F8F]"
            >
              How It Works
            </Link>
          </div>
        </div>

        <EditorialReveal className="mt-16">
          <HeroForensicVisual />
        </EditorialReveal>

        <HairlineRule className="my-20" />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {PILLARS.map((p, idx) => (
            <EditorialReveal
              key={p.code}
              delay={idx * 0.06}
              className="chrome-surface p-7"
            >
              <div className={`font-display text-4xl ${p.accent}`}>{p.code}</div>
              <h2 className="mt-3 font-syne text-xl font-extrabold uppercase text-white">
                {p.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#B4B9CC]">{p.summary}</p>
            </EditorialReveal>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
