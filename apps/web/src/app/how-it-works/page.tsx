import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { EditorialReveal, HairlineRule } from "@/components/editorial/MotionPrimitives";

const STAGES = [
  {
    step: "01",
    title: "Validated Ingestion & Hashing",
    detail:
      "Uploaded assets (JPG, PNG, WEBP, MP4, MOV, MP3, WAV, PDF, TXT) are verified against magic bytes, size limits, and optional ClamAV hooks before computing SHA-256 and SHA-512 fingerprints.",
  },
  {
    step: "02",
    title: "Modality Signal Forensics",
    detail:
      "Files route automatically to deterministic and calibrated ML pipelines: ELA + 2D-FFT + Laplacian noise for images, keyframe & facial continuity for video, STFT + 13-band DCT cepstral scoring for audio, and stylometry + PDF revision audits for documents.",
  },
  {
    step: "03",
    title: "Cryptographic Provenance (C2PA)",
    detail:
      "PROOFAI validates embedded C2PA X.509 manifests via c2pa-python alongside binary JUMBF/APP11/caBX container scans, XMP edit history, and IPTC DigitalSourceType assertions.",
  },
  {
    step: "04",
    title: "Contextual Claim Verification",
    detail:
      "Factual claims extracted from text and PDFs are queried against public Wikipedia MediaWiki and Crossref Scholarly APIs plus optional Fact-Check connectors—never assuming unverified claims are false.",
  },
  {
    step: "05",
    title: "Unified Evidence Engine & Signed Export",
    detail:
      "Detection, metadata, provenance, and contextual pillars remain strictly separated rather than blindly averaged, producing auditable SHA-256 PDF & JSON dossiers with direct Gmail delivery.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar theme="dark" />

      <main className="mx-auto max-w-[1360px] px-6 py-20 sm:px-10 md:py-28">
        <div className="max-w-3xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#71717A]">
            Investigation Pipeline
          </div>
          <h1 className="mt-4 font-display text-4xl font-medium leading-[1.02] tracking-[-0.03em] sm:text-6xl">
            Five auditable stages from ingestion to dossier.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#A1A1AA]">
            Every module records its exact model version, runtime duration, structured observations,
            and epistemic limitations.
          </p>
        </div>

        <HairlineRule className="my-16" />

        <div className="divide-y divide-white/[0.08]">
          {STAGES.map((s, idx) => (
            <EditorialReveal
              key={s.step}
              delay={idx * 0.05}
              className="grid grid-cols-1 gap-6 py-10 md:grid-cols-12"
            >
              <div className="font-mono text-xs text-[#71717A] md:col-span-2">{s.step}</div>
              <div className="md:col-span-4">
                <h2 className="font-display text-xl font-medium text-[#FAFAFA]">{s.title}</h2>
              </div>
              <div className="text-sm leading-relaxed text-[#A1A1AA] md:col-span-6">{s.detail}</div>
            </EditorialReveal>
          ))}
        </div>

        <div className="mt-16 flex justify-start">
          <Link
            href="/dashboard/new"
            className="inline-flex items-center gap-2 border border-[#FAFAFA] bg-[#FAFAFA] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090B] transition-colors hover:bg-transparent hover:text-[#FAFAFA]"
          >
            Run an Investigation <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </main>

      <Footer theme="dark" />
    </div>
  );
}
