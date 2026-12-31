import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { EditorialReveal, HairlineRule } from "@/components/editorial/MotionPrimitives";

const SECTORS = [
  {
    code: "01",
    name: "Journalism & Editorial Desks",
    summary:
      "Verify user-submitted imagery, breaking-news video, and leaked PDFs before publication with C2PA signature checks and SHA-256 hashed editorial records.",
  },
  {
    code: "02",
    name: "Cybersecurity & Fraud Response",
    summary:
      "Inspect voice-cloning audio clips, spoofed documents, and synthetic media used in executive impersonation or social-engineering incidents.",
  },
  {
    code: "03",
    name: "Enterprise Trust & Compliance",
    summary:
      "Audit incoming claims photography, onboarding artifacts, and external communications inside tenant-isolated workspaces with full audit trails.",
  },
  {
    code: "04",
    name: "Academic Research & Forensics",
    summary:
      "Inspect raw 2D-FFT spectra, ELA heatmaps, cepstral telemetry, and explicit model versions without opaque black-box scoring.",
  },
];

export default function UseCasesPage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar theme="dark" />

      <main className="mx-auto max-w-[1360px] px-6 py-20 sm:px-10 md:py-28">
        <div className="max-w-3xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#71717A]">
            Applications
          </div>
          <h1 className="mt-4 font-display text-4xl font-medium leading-[1.02] tracking-[-0.03em] sm:text-6xl">
            Built for teams where accuracy is non-negotiable.
          </h1>
        </div>

        <HairlineRule className="my-16" />

        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          {SECTORS.map((s, idx) => (
            <EditorialReveal
              key={s.code}
              delay={idx * 0.05}
              className="border-t border-white/[0.1] pt-6"
            >
              <div className="font-mono text-[11px] text-[#71717A]">{s.code}</div>
              <h2 className="mt-3 font-display text-2xl font-medium text-[#FAFAFA]">{s.name}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">{s.summary}</p>
            </EditorialReveal>
          ))}
        </div>

        <div className="mt-16">
          <Link
            href="/dashboard/new"
            className="inline-flex items-center gap-2 border border-[#FAFAFA] bg-[#FAFAFA] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090B] transition-colors hover:bg-transparent hover:text-[#FAFAFA]"
          >
            Start Investigation <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </main>

      <Footer theme="dark" />
    </div>
  );
}
