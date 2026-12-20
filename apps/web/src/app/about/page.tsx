import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";

const PRINCIPLES = [
  {
    title: "1. Synthetic does not automatically mean false",
    body: "Generative tools are widely used in legitimate design, visualization, accessibility, and editorial production. PROOFAI separates synthetic generation indicators from factual truthfulness.",
  },
  {
    title: "2. Missing provenance never proves manipulation",
    body: "The vast majority of authentic camera photos and recordings do not yet carry C2PA manifests—and most social platforms strip metadata on upload. PROOFAI records missing provenance neutrally.",
  },
  {
    title: "3. Zero fabricated probabilities or silent fallbacks",
    body: "When an optional neural classifier weight is absent or an external fact-check connector is unconfigured, PROOFAI explicitly marks that module UNAVAILABLE instead of fabricating a score.",
  },
  {
    title: "4. Every conclusion requires traceable evidence & limitations",
    body: "Forensic conclusions are structured into Detection, Metadata, Provenance, and Contextual pillars, accompanied by model versions, raw metrics, and documented edge cases.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#07090D] text-[#EEF1F7]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C6BFF]">
          Mission &amp; Epistemic Standard
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
          Building verifiable infrastructure for digital trust.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[#98A2B3]">
          PROOFAI was founded on a direct engineering conviction: as synthetic media becomes
          indistinguishable to the naked eye, society does not need another opaque &ldquo;AI
          percentage meter.&rdquo; It needs rigorous, inspectable digital forensic intelligence
          that respects scientific uncertainty and strengthens human judgment.
        </p>

        <div className="mt-12 rounded-xl border border-white/[0.08] bg-[#0D1017] p-7">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#3B82F6]">
            <Compass className="h-4 w-4" /> Core Epistemic Commitments
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="rounded-lg border border-white/[0.06] bg-[#080B10] p-5">
                <h2 className="text-sm font-semibold text-white">{p.title}</h2>
                <p className="mt-2 text-xs leading-relaxed text-[#98A2B3]">{p.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="surface-card rounded-xl p-6">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            <h3 className="mt-3 text-base font-semibold text-white">Open-Standards Alignment</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#98A2B3]">
              PROOFAI aligns with emerging Coalition for Content Provenance and Authenticity (C2PA)
              and IPTC DigitalSourceType standards while remaining realistic about legacy media
              ecosystems where provenance is routinely stripped.
            </p>
          </div>
          <div className="surface-card rounded-xl p-6">
            <CheckCircle2 className="h-5 w-5 text-[#7C6BFF]" />
            <h3 className="mt-3 text-base font-semibold text-white">Modular, Replaceable ML</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#98A2B3]">
              Generative architectures evolve rapidly. PROOFAI decouples deterministic signal
              forensics from versioned neural classifier contracts so enterprises can plug in new
              vision, audio, or language weights without rewriting investigation workflows.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-8">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#7C6BFF]">
            Trust What You Can Verify.
          </p>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 rounded-md bg-[#7C6BFF] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#6B58F5]"
          >
            Start an Investigation <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
