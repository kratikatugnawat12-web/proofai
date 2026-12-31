import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { EditorialReveal, HairlineRule } from "@/components/editorial/MotionPrimitives";

const SECTORS = [
  {
    code: "01",
    accent: "text-[#FF1F8F]",
    name: "Journalism & Newsrooms",
    summary:
      "Verify breaking-news photography, eyewitness video, and leaked PDFs before publication with C2PA checks and hashed editorial dossiers.",
  },
  {
    code: "02",
    accent: "text-[#2563FF]",
    name: "Cybersecurity & Fraud Teams",
    summary:
      "Investigate voice-cloning audio, synthetic media, and forged documents involved in impersonation or social-engineering attacks.",
  },
  {
    code: "03",
    accent: "text-[#8B5CF6]",
    name: "Enterprise Trust & Risk",
    summary:
      "Audit incoming visual evidence and high-stakes digital assets inside isolated workspaces with complete audit trails.",
  },
  {
    code: "04",
    accent: "text-[#B8FF00]",
    name: "Research & Digital Forensics",
    summary:
      "Inspect raw heatmaps, spectrograms, provenance assertions, and transparent evidence without opaque black-box verdicts.",
  },
];

export default function UseCasesPage() {
  return (
    <div className="min-h-screen bg-[#050508] text-[#F4F4F8]">
      <Navbar />

      <main className="mx-auto max-w-[1400px] px-5 pb-24 pt-28 sm:px-8 md:pt-36">
        <div className="max-w-3xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#8B5CF6]">
            USE CASES
          </div>
          <h1 className="mt-4 font-display text-5xl uppercase leading-[0.9] text-chrome sm:text-7xl">
            WHERE TRUTH
            <br />
            MATTERS MOST.
          </h1>
        </div>

        <HairlineRule className="my-14" />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {SECTORS.map((s, idx) => (
            <EditorialReveal key={s.code} delay={idx * 0.05} className="chrome-surface p-7">
              <div className={`font-display text-4xl ${s.accent}`}>{s.code}</div>
              <h2 className="mt-3 font-syne text-xl font-extrabold uppercase text-white">
                {s.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#B4B9CC]">{s.summary}</p>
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
