"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { SpatialUniverseCanvas } from "@/components/cyber/SpatialUniverseCanvas";
import { EditorialReveal } from "@/components/editorial/MotionPrimitives";
import { useAuth } from "@/lib/auth-context";

const EASE = [0.16, 1, 0.3, 1] as const;

const CAPABILITY_PLATES = [
  {
    num: "01",
    title: "IMAGE",
    accent: "text-[#FF1F8F]",
    borderHover: "hover:border-[#FF1F8F]/60",
    tagline: "Pixel anomalies, frequency artifacts & visual manipulation.",
    href: "/dashboard/image",
  },
  {
    num: "02",
    title: "VIDEO",
    accent: "text-[#2563FF]",
    borderHover: "hover:border-[#2563FF]/60",
    tagline: "Temporal frame continuity & facial boundary drift.",
    href: "/dashboard/video",
  },
  {
    num: "03",
    title: "AUDIO",
    accent: "text-[#8B5CF6]",
    borderHover: "hover:border-[#8B5CF6]/60",
    tagline: "Spectral rolloffs, cepstral patterns & synthetic speech.",
    href: "/dashboard/audio",
  },
  {
    num: "04",
    title: "PROVENANCE",
    accent: "text-[#B8FF00]",
    borderHover: "hover:border-[#B8FF00]/60",
    tagline: "Cryptographic C2PA credentials, documents & verified claims.",
    href: "/dashboard/provenance",
  },
];

export default function HomePage() {
  const { session } = useAuth();
  const showcaseRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: showcaseRef,
    offset: ["start end", "end start"],
  });
  const artY = useTransform(scrollYProgress, [0, 1], [40, -50]);
  const floatNumY = useTransform(scrollYProgress, [0, 1], [-25, 45]);

  const startHref = session ? "/dashboard/new" : "/auth/register";

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#050508] text-[#F4F4F8]">
      <Navbar />

      {/* ==================================================
          ACT I — IMMERSIVE 3D SPATIAL HERO
         ================================================== */}
      <section className="relative flex min-h-screen flex-col justify-between overflow-hidden pt-16">
        {/* Real-time Three.js 3D Chrome & Orbital Space */}
        <SpatialUniverseCanvas variant="hero" className="z-0" />

        {/* Atmospheric Halftone + Analog Film Noise Depth Overlays */}
        <div
          aria-hidden="true"
          className="halftone-dots pointer-events-none absolute right-0 top-16 z-[1] h-96 w-96 opacity-30 [mask-image:radial-gradient(circle_at_top_right,black,transparent_72%)]"
        />
        <div
          aria-hidden="true"
          className="analog-noise pointer-events-none absolute inset-0 z-[1]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#050508]/55 via-transparent to-[#050508]"
        />

        {/* Hero Typography & Actions */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-center px-5 py-16 sm:px-8 md:py-24">
          {/* Top Micro-Label + Handwritten Annotation */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="mb-6 flex flex-wrap items-center gap-4"
          >
            <span className="inline-flex items-center gap-2 border border-white/15 bg-[#050508]/70 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-[#E4E8F2] backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B8FF00] shadow-[0_0_10px_#B8FF00]" />
              PROOFAI
            </span>
            <span className="font-hand text-xl text-[#FF1F8F] sm:text-2xl">
              verify what is real ↗
            </span>
          </motion.div>

          {/* Monumental Experimental Display Headline */}
          <h1 className="max-w-[1200px] select-none uppercase leading-[0.86]">
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.85, delay: 0.05, ease: EASE }}
                className="block font-display text-[clamp(4rem,13vw,11.5rem)] tracking-[-0.02em] text-chrome"
              >
                TRUTH
              </motion.span>
            </span>

            <span className="mt-1 flex flex-wrap items-baseline gap-x-4 overflow-hidden sm:gap-x-7">
              <motion.span
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.85, delay: 0.14, ease: EASE }}
                className="font-syne text-[clamp(2rem,5.8vw,5.2rem)] font-extrabold italic tracking-[-0.03em] text-outline-chrome"
              >
                IN A WORLD
              </motion.span>
              <motion.span
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.85, delay: 0.22, ease: EASE }}
                className="font-display text-[clamp(2.8rem,8.4vw,7.4rem)] tracking-[-0.02em] text-[#FF1F8F] drop-shadow-[0_0_32px_rgba(255,31,143,0.4)]"
              >
                OF ARTIFICIAL
              </motion.span>
            </span>

            <span className="mt-1 flex flex-wrap items-end justify-between gap-6 overflow-hidden">
              <motion.span
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
                className="block font-display text-[clamp(4.2rem,13.5vw,12rem)] tracking-[-0.025em] text-white"
              >
                REALITY<span className="text-[#2563FF]">.</span>
              </motion.span>

              {/* Short stark 3-line statement beside REALITY. on desktop */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.42, ease: EASE }}
                className="mb-2 max-w-xs border-l border-[#FF1F8F]/60 pl-4 font-sans text-sm leading-relaxed text-[#D0D4E2] sm:text-base"
              >
                <p>Investigate digital content.</p>
                <p>Detect manipulation.</p>
                <p className="text-white">Verify authenticity.</p>
              </motion.div>
            </span>
          </h1>

          {/* Primary + Secondary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: EASE }}
            className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center"
          >
            <Link
              href={startHref}
              className="chrome-btn group inline-flex items-center justify-center gap-3 px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.2em]"
            >
              <span>START INVESTIGATION</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>

            <Link
              href="/product"
              className="group inline-flex items-center justify-center gap-3 border border-white/25 bg-[#050508]/65 px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.2em] text-white backdrop-blur-sm transition-all hover:border-[#FF1F8F] hover:bg-[#FF1F8F]/10"
            >
              <span>EXPLORE PROOFAI</span>
              <ArrowUpRight className="h-4 w-4 text-[#FF1F8F] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </div>

        {/* Bottom Spatial Horizon Cue */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1400px] items-center justify-between border-t border-white/[0.08] px-5 py-4 font-mono text-[10px] uppercase tracking-[0.22em] text-[#7A8094] sm:px-8">
          <span className="flex items-center gap-2">
            <Sparkles className="h-3 w-3 text-[#8B5CF6]" />
            IMAGE · VIDEO · AUDIO · PDF · PROVENANCE
          </span>
          <a href="#experience" className="text-[#E4E8F2] transition-colors hover:text-[#B8FF00]">
            SCROLL ↓
          </a>
        </div>
      </section>

      {/* ==================================================
          ACT II — UNDERGROUND DIGITAL ART × FORENSIC MODALITIES
         ================================================== */}
      <section
        id="experience"
        ref={showcaseRef}
        className="cyber-grid relative overflow-hidden border-t border-white/[0.08] py-24 md:py-32"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-[#2563FF]/15 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 bottom-12 h-96 w-96 rounded-full bg-[#FF1F8F]/15 blur-[130px]"
        />

        <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
            {/* Left — Parallax Cyber-Anime Chrome Sculpture Frame */}
            <div className="relative lg:col-span-5">
              <motion.div style={{ y: floatNumY }} className="pointer-events-none absolute -left-4 -top-10 z-20 select-none font-display text-8xl text-outline-pink opacity-65 sm:text-9xl">
                01
              </motion.div>

              <motion.div
                style={{ y: artY }}
                className="group relative overflow-hidden border border-white/15 bg-[#0A0A12]"
              >
                <div className="halftone-cobalt pointer-events-none absolute inset-0 z-10 opacity-30 mix-blend-screen" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/art/cyber-editorial.jpg"
                  alt="Liquid chrome futuristic sculpture"
                  className="aspect-[3/4] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between border-t border-white/15 bg-[#050508]/80 px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] backdrop-blur-md">
                  <span className="text-[#E4E8F2]">SIGNAL OVER ILLUSION</span>
                  <span className="text-[#B8FF00]">LIVE LAB</span>
                </div>
              </motion.div>

              <div className="mt-4 flex items-center justify-between px-1">
                <span className="font-hand text-xl text-[#8B5CF6]">
                  built for eyes that question everything
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7A8094]">
                  Y2K {"//"} FORENSICS
                </span>
              </div>
            </div>

            {/* Right — Experimental Editorial Capabilities */}
            <div className="lg:col-span-7">
              <EditorialReveal>
                <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#FF1F8F]">
                  MULTIMODAL VERIFICATION
                </div>
                <h2 className="mt-4 font-display text-5xl uppercase leading-[0.9] tracking-[-0.02em] text-chrome sm:text-7xl">
                  SEE BEYOND
                  <br />
                  THE SURFACE.
                </h2>
              </EditorialReveal>

              <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {CAPABILITY_PLATES.map((plate, idx) => (
                  <EditorialReveal key={plate.num} delay={idx * 0.06}>
                    <Link
                      href={plate.href}
                      className={`group flex h-full flex-col justify-between border border-white/[0.1] bg-[#090910]/90 p-6 transition-all duration-300 hover:-translate-y-1 ${plate.borderHover}`}
                    >
                      <div className="flex items-start justify-between">
                        <span className={`font-display text-4xl leading-none ${plate.accent}`}>
                          {plate.num}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[#7A8094] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                      </div>
                      <div className="mt-8">
                        <h3 className="font-syne text-xl font-extrabold uppercase tracking-[0.04em] text-white">
                          {plate.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-[#9499AD]">
                          {plate.tagline}
                        </p>
                      </div>
                    </Link>
                  </EditorialReveal>
                ))}
              </div>

              {/* Clean Transition Strip to Portfolio & Console */}
              <EditorialReveal delay={0.22} className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.1] pt-7">
                <Link
                  href="/about"
                  className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#D0D4E2] transition-colors hover:text-[#FF1F8F]"
                >
                  <span>CREATED BY KRATIKA TUGNAWAT</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>

                <Link
                  href={startHref}
                  className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#B8FF00] hover:underline"
                >
                  LAUNCH WORKSPACE <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
