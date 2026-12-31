import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { EditorialReveal, HairlineRule } from "@/components/editorial/MotionPrimitives";

const STAGES = [
  {
    step: "01",
    accent: "text-[#FF1F8F]",
    title: "Secure Ingestion",
    detail:
      "Upload images, videos, audio clips, PDFs, or text. Files are validated and cryptographically fingerprinted without ever being executed.",
  },
  {
    step: "02",
    accent: "text-[#2563FF]",
    title: "Forensic Signal Analysis",
    detail:
      "Each file routes automatically to specialized analysis pipelines that examine pixel residuals, temporal frames, acoustic spectra, or linguistic patterns.",
  },
  {
    step: "03",
    accent: "text-[#8B5CF6]",
    title: "Provenance Verification",
    detail:
      "Inspect cryptographic C2PA Content Credentials, creator lineage, and editing history—never treating missing credentials as proof of forgery.",
  },
  {
    step: "04",
    accent: "text-[#B8FF00]",
    title: "Evidence-Backed Dossier",
    detail:
      "Receive a structured verdict separating detection, metadata, provenance, and context—ready to export as a hashed PDF or share via Gmail.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[#050508] text-[#F4F4F8]">
      <Navbar />

      <main className="mx-auto max-w-[1400px] px-5 pb-24 pt-28 sm:px-8 md:pt-36">
        <div className="max-w-3xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#2563FF]">
            WORKFLOW
          </div>
          <h1 className="mt-4 font-display text-5xl uppercase leading-[0.9] text-chrome sm:text-7xl">
            FROM UPLOAD TO
            <br />
            VERIFIED EVIDENCE.
          </h1>
        </div>

        <HairlineRule className="my-14" />

        <div className="divide-y divide-white/[0.1]">
          {STAGES.map((s, idx) => (
            <EditorialReveal
              key={s.step}
              delay={idx * 0.05}
              className="grid grid-cols-1 gap-6 py-10 md:grid-cols-12 md:items-baseline"
            >
              <div className={`font-display text-5xl md:col-span-2 ${s.accent}`}>{s.step}</div>
              <div className="md:col-span-4">
                <h2 className="font-syne text-2xl font-extrabold uppercase text-white">
                  {s.title}
                </h2>
              </div>
              <div className="text-sm leading-relaxed text-[#B4B9CC] md:col-span-6">{s.detail}</div>
            </EditorialReveal>
          ))}
        </div>

        <div className="mt-14">
          <Link
            href="/dashboard/new"
            className="chrome-btn inline-flex items-center gap-2 px-7 py-4 font-mono text-xs font-bold uppercase tracking-[0.18em]"
          >
            Start Investigation <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
