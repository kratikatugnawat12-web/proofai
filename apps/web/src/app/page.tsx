"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { HeadlineMask, HairlineRule } from "@/components/editorial/MotionPrimitives";
import { apiFetch, DetectionModelInfo } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

const SWISS_EASE = [0.16, 1, 0.3, 1] as const;

const MODALITIES = [
  { index: "01", name: "Image", spec: "ELA · 2D-FFT · EXIF · Forensic ML" },
  { index: "02", name: "Video", spec: "Temporal Continuity · Face Sharpness" },
  { index: "03", name: "Audio", spec: "STFT Spectrogram · 13-Band Cepstral" },
  { index: "04", name: "Document", spec: "PDF Revisions · Embedded Media · Claims" },
  { index: "05", name: "Provenance", spec: "C2PA Cryptographic Credentials · XMP" },
];

export default function HomePage() {
  const { session } = useAuth();
  const [readyCount, setReadyCount] = useState<number | null>(null);

  useEffect(() => {
    apiFetch<DetectionModelInfo[]>("/models")
      .then((list) => {
        if (Array.isArray(list)) {
          setReadyCount(list.filter((m) => m.status === "ready").length);
        }
      })
      .catch(() => {});
  }, []);

  const primaryHref = session ? "/dashboard/new" : "/auth/register";

  return (
    <div className="flex min-h-screen flex-col bg-[#09090B] text-[#FAFAFA]">
      <Navbar theme="dark" />

      <main className="swiss-grid-dark flex flex-1 flex-col justify-between">
        {/* Commanding Swiss Editorial Hero */}
        <section className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-center px-6 py-20 sm:px-10 md:py-28 lg:py-32">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:items-end">
            {/* Left Primary Editorial Statement */}
            <div className="lg:col-span-8">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: SWISS_EASE }}
                className="mb-8 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#A1A1AA]"
              >
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                <span>PROOFAI</span>
                <span className="text-white/20">/</span>
                <span>
                  {readyCount !== null
                    ? `${readyCount} Forensic Engines Active`
                    : "Forensic Intelligence Platform"}
                </span>
              </motion.div>

              <h1 className="font-display text-[clamp(3.25rem,8.4vw,7.5rem)] font-medium leading-[0.94] tracking-[-0.04em] text-[#FAFAFA]">
                <HeadlineMask delay={0.04}>PROOFAI</HeadlineMask>
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.16, ease: SWISS_EASE }}
                className="mt-6 font-display text-2xl font-normal tracking-[-0.02em] text-[#E4E4E7] sm:text-3xl md:text-4xl"
              >
                Digital authenticity. Verified intelligence.
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.24, ease: SWISS_EASE }}
                className="mt-6 max-w-xl text-base leading-relaxed text-[#A1A1AA] sm:text-[17px]"
              >
                Investigate images, video, audio, documents, and text for potential manipulation,
                cryptographic C2PA provenance, and verifiable evidence—with transparent confidence
                and zero fabricated scores.
              </motion.p>

              {/* Prominent Primary + Secondary CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.32, ease: SWISS_EASE }}
                className="mt-10 flex flex-col gap-3.5 sm:flex-row sm:items-center"
              >
                <Link
                  href={primaryHref}
                  className="group inline-flex items-center justify-center gap-3 border border-[#FAFAFA] bg-[#FAFAFA] px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#09090B] transition-colors hover:bg-transparent hover:text-[#FAFAFA]"
                >
                  <span>START INVESTIGATION</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/product"
                  className="group inline-flex items-center justify-center gap-3 border border-white/20 bg-transparent px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAFAFA] transition-colors hover:border-[#FAFAFA]"
                >
                  <span>EXPLORE PLATFORM</span>
                  <ArrowUpRight className="h-4 w-4 text-[#A1A1AA] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#FAFAFA]" />
                </Link>
              </motion.div>
            </div>

            {/* Right Minimalist Forensic Index Column */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.28, ease: SWISS_EASE }}
              className="lg:col-span-4"
            >
              <div className="border-t border-white/[0.12] pt-6">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#71717A]">
                  <span>Verification Scope</span>
                  <span>5 Pipelines</span>
                </div>

                <ul className="mt-5 divide-y divide-white/[0.08]">
                  {MODALITIES.map((item) => (
                    <li
                      key={item.index}
                      className="flex items-baseline justify-between gap-4 py-3.5"
                    >
                      <div className="flex items-baseline gap-3.5">
                        <span className="font-mono text-[11px] text-[#71717A]">
                          {item.index}
                        </span>
                        <span className="text-sm font-medium text-[#FAFAFA]">
                          {item.name}
                        </span>
                      </div>
                      <span className="text-right font-mono text-[11px] text-[#A1A1AA]">
                        {item.spec}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-5 font-mono text-[11px] text-[#71717A]">
                  <span>Hashed PDF &amp; JSON Dossiers</span>
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-1 text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
                  >
                    By Kratika Tugnawat
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>

          <HairlineRule className="mt-20" />
        </section>
      </main>

      <Footer theme="dark" />
    </div>
  );
}
