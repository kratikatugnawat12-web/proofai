"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  Fingerprint,
  GraduationCap,
  Lock,
  Microscope,
  Newspaper,
  Scale,
  ShieldAlert,
} from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { HeroForensicVisual } from "@/components/marketing/HeroForensicVisual";
import { Stage3DCard } from "@/components/y2k/Stage3DCard";
import {
  ComicBurst,
  ForensicStamp,
  HandStarOutline,
  MarkerScribble,
  SparkStar,
  TapeStrip,
  TornPaperEdge,
  ZineMarquee,
} from "@/components/y2k/ZineGraphics";
import { apiFetch, PlanTier } from "@/lib/api";

const SUPPORTED_FORMATS = [
  "JPG",
  "JPEG",
  "PNG",
  "WEBP",
  "MP4",
  "MOV",
  "MP3",
  "WAV",
  "PDF",
  "TXT",
];

const EPISTEMIC_STATES = [
  { label: "PROVENANCE VERIFIED", bg: "bg-[#B5FF00] text-[#080808]" },
  { label: "AI-GENERATED", bg: "bg-[#FFE600] text-[#080808]" },
  { label: "POTENTIALLY MANIPULATED", bg: "bg-[#E51B32] text-[#F1EEE8]" },
  { label: "AUTHENTICITY UNVERIFIED", bg: "bg-[#142DFF] text-[#F1EEE8]" },
  { label: "INSUFFICIENT EVIDENCE", bg: "bg-[#F1EEE8] text-[#080808]" },
  { label: "CONTEXTUALLY DISPUTED", bg: "bg-[#FF168C] text-[#080808]" },
  { label: "POTENTIALLY MISLEADING", bg: "bg-[#080808] text-[#FFE600] border-[#FFE600]" },
];

const USE_CASES = [
  {
    code: "01",
    icon: Newspaper,
    title: "Journalism & Newsrooms",
    desc: "Triage citizen imagery, leaked PDFs, and viral clips before publication with hashed audit dossiers.",
    accent: "#FF168C",
  },
  {
    code: "02",
    icon: ShieldAlert,
    title: "Cybersecurity & Threat Intel",
    desc: "Investigate voice-cloning phishing audio, synthetic executive impersonation, and tampered PDFs.",
    accent: "#B5FF00",
  },
  {
    code: "03",
    icon: Building2,
    title: "Enterprise Compliance",
    desc: "Verify submitted KYC media, claims imagery, and corporate communications without black-box guesses.",
    accent: "#142DFF",
  },
  {
    code: "04",
    icon: Microscope,
    title: "Digital Forensics & OSINT",
    desc: "Inspect real ELA heatmaps, 2D-FFT spectra, PDF %%EOF revision trailers, and SHA-256 digests.",
    accent: "#FFE600",
  },
  {
    code: "05",
    icon: Scale,
    title: "Research & Policy Labs",
    desc: "Audit multimodal synthetic indicators with pinned model versions and explicit UNAVAILABLE logs.",
    accent: "#E51B32",
  },
  {
    code: "06",
    icon: GraduationCap,
    title: "Education & Media Literacy",
    desc: "Teach how signal forensics, C2PA credentials, and primary source verification work together.",
    accent: "#F1EEE8",
  },
];

const FAQS = [
  {
    q: "Does PROOFAI assume AI-generated content is automatically false?",
    a: "No. PROOFAI explicitly separates synthetic generation indicators from factual truthfulness. AI-assisted illustrations, translations, or summaries can be accurate, while unedited camera photos can still be framed misleadingly.",
  },
  {
    q: "What happens when a file has no C2PA Content Credentials?",
    a: "Most smartphones, cameras, and social platforms strip or do not yet emit C2PA manifests. PROOFAI records 'No Credentials Found' neutrally and never penalizes a file as manipulated for lacking credentials.",
  },
  {
    q: "What if a neural detection model is unavailable in a deployment?",
    a: "PROOFAI never fabricates probabilities or hides heuristics behind a fake percentage. Unavailable neural classifiers are logged transparently as UNAVAILABLE while deterministic forensics report exact measurements.",
  },
  {
    q: "Are uploaded files ever executed or exposed publicly?",
    a: "Never. Files are validated by binary magic headers, executables are rejected outright, payloads are stored privately per organization, and deletion purges blobs from storage.",
  },
];

export default function HomePage() {
  const [plans, setPlans] = useState<PlanTier[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    apiFetch<{ plans: PlanTier[] }>("/billing/plans")
      .then((res) => setPlans(res.plans))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#080808] text-[#F1EEE8]">
      <Navbar />

      {/* ========================================================
          01. ASYMMETRIC Y2K PUNK-POSTER HERO + 3D COLLAGE STAGE
          ======================================================== */}
      <section className="xerox-noise relative overflow-hidden border-b-2 border-[#FF168C] bg-[#080808] pb-20 pt-10 lg:pb-28 lg:pt-14">
        {/* Background cropped repeated poster typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-8 top-12 select-none font-display text-[22vw] uppercase leading-[0.8] text-[#FF168C]/[0.06]"
        >
          VERIFY
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 bottom-6 select-none font-display text-[19vw] uppercase leading-[0.8] text-[#142DFF]/[0.08]"
        >
          TRUTH
        </div>

        {/* Vertical underground magazine margin strip */}
        <div
          aria-hidden="true"
          className="vertical-zine pointer-events-none absolute left-2 top-24 hidden select-none font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-[#A8A5A2]/50 xl:block"
        >
          PROOFAI // ISSUE NO.01 // FORENSIC ARCHIVE // 2001—2026
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-8">
            {/* LEFT: Experimental Stacked Punk-Editorial Typography */}
            <div className="relative z-10 lg:col-span-7">
              {/* Festival Sticker Kicker */}
              <motion.div
                initial={{ opacity: 0, rotate: -4, y: -12 }}
                animate={{ opacity: 1, rotate: -2, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex flex-wrap items-center gap-2 border-2 border-[#080808] bg-[#FFE600] px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#080808] shadow-[5px_5px_0px_#FF168C]"
              >
                <span className="h-2 w-2 bg-[#080808]" />
                DIGITAL TRUST &middot; AUTHENTICITY &middot; INTELLIGENCE
              </motion.div>

              {/* Oversized Asymmetric Stacked Display Headline */}
              <div className="relative mt-7">
                <motion.h1
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="font-display uppercase leading-[0.88] tracking-[-0.01em]"
                >
                  <span className="block text-[56px] text-[#F1EEE8] text-misregister sm:text-[78px] xl:text-[94px]">
                    TRUTH
                  </span>
                  <span className="relative -mt-1 inline-block -rotate-1 bg-[#FF168C] px-3 py-0.5 text-[52px] text-[#080808] shadow-[7px_7px_0px_#142DFF] sm:text-[72px] xl:text-[86px]">
                    DESERVES
                  </span>
                  <span className="mt-1 block text-[54px] text-[#B5FF00] sm:pl-6 sm:text-[76px] xl:text-[92px]">
                    BETTER
                  </span>
                  <span className="relative -mt-1 block text-[52px] text-[#F1EEE8] text-misregister sm:text-[74px] xl:text-[88px]">
                    TECHNOLOGY.
                  </span>
                </motion.h1>

                <MarkerScribble className="mt-2 h-5 w-60 sm:w-80" stroke="#FF168C" />

                {/* Floating comic burst annotation */}
                <motion.div
                  initial={{ scale: 0, rotate: -18 }}
                  animate={{ scale: 1, rotate: 10 }}
                  transition={{ delay: 0.25, type: "spring", stiffness: 260, damping: 16 }}
                  className="pointer-events-none absolute -right-2 top-0 hidden sm:block"
                >
                  <ComicBurst
                    className="h-24 w-24"
                    fill="#142DFF"
                    label="ZERO FAKE SCORES!"
                    textColor="#FFE600"
                  />
                </motion.div>
              </div>

              <p className="mt-6 max-w-xl border-l-4 border-[#B5FF00] pl-4 text-base font-medium leading-relaxed text-[#F1EEE8]/90 sm:text-lg">
                Investigate digital content. Detect potential manipulation. Verify provenance.
                Understand the evidence.
              </p>

              {/* Preserved Original CTAs with Tactile Hard-Shadow Physicality */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/auth/register"
                  className="punk-shadow-pink inline-flex items-center gap-2.5 border-2 border-[#080808] bg-[#B5FF00] px-6 py-3.5 font-display text-lg uppercase tracking-[0.06em] text-[#080808]"
                >
                  Start an Investigation
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/product"
                  className="punk-shadow-yellow inline-flex items-center gap-2 border-2 border-[#F1EEE8] bg-[#080808] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#F1EEE8] hover:bg-[#142DFF]"
                >
                  Explore the Platform
                </Link>
              </div>

              {/* Raw Technical Spec Tape Bar */}
              <div className="mt-10 grid grid-cols-1 gap-3 border-t-2 border-white/15 pt-6 sm:grid-cols-3">
                <div className="border border-white/15 bg-[#101014] p-3">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#FF168C]">
                    01 // MODALITIES
                  </div>
                  <div className="mt-1 font-mono text-xs font-bold text-[#F1EEE8]">
                    IMAGE / VIDEO / AUDIO / PDF / TXT
                  </div>
                </div>
                <div className="border border-white/15 bg-[#101014] p-3">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#B5FF00]">
                    02 // PROVENANCE
                  </div>
                  <div className="mt-1 font-mono text-xs font-bold text-[#F1EEE8]">
                    C2PA &amp; XMP CREDENTIALS
                  </div>
                </div>
                <div className="border border-white/15 bg-[#101014] p-3">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#FFE600]">
                    03 // REPORTING
                  </div>
                  <div className="mt-1 font-mono text-xs font-bold text-[#F1EEE8]">
                    HASHED PDF &amp; JSON
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: Interactive 3D Multi-Plane Extruded Collage Centerpiece */}
            <div className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
              <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#A8A5A2]">
                <span className="text-[#FF168C]">INTERACTIVE 3D COLLAGE // MOVE CURSOR</span>
                <span className="text-[#B5FF00]">ELA + FFT + C2PA</span>
              </div>

              <Stage3DCard
                imageSrc="/art/hero-collage.jpg"
                imageAlt="PROOFAI Y2K punk editorial monochrome concert photography inside extruded hot-pink cutout"
                accentBack="#FF168C"
                accentOffset="#142DFF"
                stickerTop="EVIDENCE #001 // SHA-256 VERIFIED"
                stickerBottom="SIGNAL LAYER: ACTIVE"
                aspectClass="aspect-[3/4]"
                cutoutMode="hero"
              >
                {/* Floating handwritten forensic annotation in Z-space */}
                <div className="absolute left-3 bottom-12 -rotate-3 border-2 border-[#080808] bg-[#142DFF] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#F1EEE8] shadow-[3px_3px_0px_#080808]">
                  ELA Q=90 // 2D-FFT
                </div>
                <HandStarOutline
                  className="absolute right-4 bottom-20 h-10 w-10 -rotate-12"
                  stroke="#F1EEE8"
                />
              </Stage3DCard>
            </div>
          </div>
        </div>
      </section>

      {/* RUNNING PUNK MARQUEE */}
      <ZineMarquee
        items={[
          "TRUTH DESERVES BETTER TECHNOLOGY",
          "IMAGE ELA + 2D-FFT",
          "VIDEO TEMPORAL AUDIT",
          "STFT AUDIO SPECTROGRAM",
          "C2PA CONTENT CREDENTIALS",
          "ZERO FABRICATED AI SCORES",
          "HASHED PDF DOSSIERS",
        ]}
        bgClass="bg-[#B5FF00] text-[#080808]"
      />

      {/* ========================================================
          02. Y2K SYNTHESIZER × FORENSIC INSPECTOR WORKSTATION
          ======================================================== */}
      <section className="forensic-grid-bg relative border-b-2 border-[#B5FF00] bg-[#080808] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 border-2 border-[#B5FF00] bg-[#080808] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#B5FF00]">
                LIVE FORENSIC PATCHBAY // INTERACTIVE WORKSTATION
              </div>
              <h2 className="mt-4 font-display text-4xl uppercase leading-[0.94] text-[#F1EEE8] sm:text-6xl">
                INSPECT EVERY LAYER.{" "}
                <span className="bg-[#142DFF] px-2 text-[#FFE600]">TRUST NOTHING BLINDLY.</span>
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-[#A8A5A2]">
                Single-number &ldquo;87% Fake&rdquo; AI badges collapse under scrutiny. Switch
                between live PROOFAI pipelines below to inspect how deterministic signal forensics,
                provenance credentials, and contextual claims operate independently.
              </p>
            </div>
          </div>

          <HeroForensicVisual />

          {/* 7 Honest Epistemic Assessment States Strip */}
          <div className="mt-10">
            <div className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#A8A5A2]">
              SEVEN HONEST EPISTEMIC ASSESSMENT STATES (NEVER REDUCED TO FAKE / REAL):
            </div>
            <div className="flex flex-wrap gap-2">
              {EPISTEMIC_STATES.map((st, idx) => (
                <span
                  key={st.label}
                  className={`border-2 border-[#080808] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] ${st.bg} ${
                    idx % 2 === 0 ? "-rotate-1" : "rotate-1"
                  }`}
                >
                  {st.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          03. THREE EXPERIMENTAL POSTER CAPABILITY SECTIONS
              (Section 07: MODALITIES / PROVENANCE / REPORTING)
          ======================================================== */}

      {/* POSTER 01: MODALITIES — VINTAGE PAPER + CRIMSON + SIGNAL YELLOW */}
      <section className="paper-grain relative overflow-hidden text-[#080808]">
        <TornPaperEdge fill="#080808" flip className="h-7 w-full" />

        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6"
            >
              <Stage3DCard
                imageSrc="/art/modalities-risograph.jpg"
                imageAlt="Y2K signal yellow and crimson duotone risograph film strip and cassette audio collage"
                accentBack="#E51B32"
                accentOffset="#080808"
                stickerTop="POSTER 01 // MULTIMODAL"
                stickerBottom="10 BINARY FORMATS"
                aspectClass="aspect-[4/3]"
                cutoutMode="jagged"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6"
            >
              <div className="inline-flex items-center gap-2 border-2 border-[#080808] bg-[#E51B32] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#F1EEE8] shadow-[4px_4px_0px_#080808]">
                CAPABILITY POSTER // 01
              </div>

              <h2 className="mt-4 font-display text-5xl uppercase leading-[0.88] text-[#080808] sm:text-7xl">
                MODALITIES
              </h2>
              <div className="mt-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#E51B32]">
                IMAGE / VIDEO / AUDIO / PDF / TEXT
              </div>

              <p className="mt-5 text-base font-medium leading-relaxed text-[#080808]/85">
                Every file uploaded is inspected by binary magic bytes—never trusting file
                extensions—then routed to a dedicated signal pipeline: JPEG Q=90 ELA heatmaps and
                2D-FFT spectra for images, OpenCV keyframe temporal deltas for video, STFT
                spectrograms for audio, and PDF revision + stylometric claim extraction for
                documents.
              </p>

              {/* Cutout Format Stickers */}
              <div className="mt-6 flex flex-wrap gap-2">
                {SUPPORTED_FORMATS.map((ext, idx) => (
                  <span
                    key={ext}
                    className={`border-2 border-[#080808] px-3 py-1 font-mono text-xs font-bold uppercase ${
                      idx % 3 === 0
                        ? "bg-[#FFE600] text-[#080808]"
                        : idx % 3 === 1
                        ? "bg-[#080808] text-[#F1EEE8]"
                        : "bg-[#FF168C] text-[#080808]"
                    }`}
                  >
                    .{ext.toLowerCase()}
                  </span>
                ))}
              </div>

              <div className="mt-7">
                <Link
                  href="/product"
                  className="punk-shadow-black inline-flex items-center gap-2 border-2 border-[#080808] bg-[#FFE600] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#080808]"
                >
                  Inspect All Forensic Pipelines <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>

        <TornPaperEdge fill="#080808" className="h-7 w-full" />
      </section>

      {/* POSTER 02: PROVENANCE — BLACK + ELECTRIC BLUE + NEON LIME + HOT PINK */}
      <section className="xerox-noise relative overflow-hidden border-b-2 border-[#142DFF] bg-[#080808] py-24 text-[#F1EEE8]">
        {/* Large halftone electric blue accent block */}
        <div
          aria-hidden="true"
          className="halftone-blue pointer-events-none absolute right-0 top-0 h-full w-1/3 opacity-35"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="border-2 border-[#080808] bg-[#B5FF00] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#080808] shadow-[4px_4px_0px_#142DFF]">
                  CAPABILITY POSTER // 02
                </span>
                <SparkStar className="h-7 w-7" fill="#FF168C" />
              </div>

              <h2 className="mt-4 font-display text-5xl uppercase leading-[0.88] text-[#F1EEE8] text-misregister sm:text-7xl">
                PROVENANCE
              </h2>
              <div className="mt-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#B5FF00]">
                C2PA &amp; XMP INSPECTION // CRYPTOGRAPHIC CREDENTIALS
              </div>

              <p className="mt-5 text-base leading-relaxed text-[#D2CEC8]">
                Scans binary JUMBF/C2PA boxes, cryptographic signature manifests (via{" "}
                <span className="font-mono text-[#B5FF00]">c2pa-python</span> where enabled),
                IPTC <span className="font-mono text-[#FFE600]">DigitalSourceType</span>{" "}
                assertions, and XMP <span className="font-mono text-[#FF168C]">CreatorTool</span>{" "}
                editing histories.
              </p>

              <div className="mt-6 border-2 border-[#B5FF00] bg-[#0F120A] p-4">
                <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#B5FF00]">
                  <Fingerprint className="h-4 w-4" />
                  NON-PENALTY PROVENANCE PRINCIPLE
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#F1EEE8]/90">
                  Absence of C2PA credentials NEVER implies content is fake or tampered. PROOFAI
                  separates cryptographic origin verification from manipulation forensics.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-5">
                <Link
                  href="/how-it-works"
                  className="punk-shadow-pink inline-flex items-center gap-2 border-2 border-[#080808] bg-[#142DFF] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#F1EEE8]"
                >
                  Explore 6-Stage Architecture <ArrowRight className="h-4 w-4" />
                </Link>
                <ForensicStamp
                  topText="C2PA // JUMBF"
                  bottomText="SIGNATURE AUDIT"
                  color="#FF168C"
                  className="h-20 w-20 rotate-6"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5 }}
              className="mx-auto w-full max-w-md lg:col-span-6"
            >
              <Stage3DCard
                imageSrc="/art/provenance-halftone.jpg"
                imageAlt="Coarse Ben-Day halftone risograph editorial portrait in neon yellow, hot pink, and electric blue"
                accentBack="#B5FF00"
                accentOffset="#FF168C"
                stickerTop="C2PA MANIFEST SCANNER"
                stickerBottom="XMP stEvt TIMELINE"
                aspectClass="aspect-[3/4]"
                cutoutMode="hero"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* POSTER 03: REPORTING — SIGNAL YELLOW + BLACK + HOT PINK TECHNICAL ZINE */}
      <section className="relative overflow-hidden bg-[#FFE600] text-[#080808]">
        <div
          aria-hidden="true"
          className="halftone-black pointer-events-none absolute inset-0 opacity-25"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6"
            >
              <Stage3DCard
                imageSrc="/art/reporting-zine.jpg"
                imageAlt="Xerox punk zine collage showing forensic light-table analysis in hot pink and electric blue"
                accentBack="#080808"
                accentOffset="#FF168C"
                stickerTop="DOSSIER // REPORTLAB PDF"
                stickerBottom="SHA-256 + SHA-512 CUSTODY"
                aspectClass="aspect-[4/3]"
                cutoutMode="jagged"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6"
            >
              <div className="inline-flex items-center gap-2 border-2 border-[#080808] bg-[#080808] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#FFE600] shadow-[4px_4px_0px_#FF168C]">
                CAPABILITY POSTER // 03
              </div>

              <h2 className="mt-4 font-display text-5xl uppercase leading-[0.88] text-[#080808] sm:text-7xl">
                REPORTING
              </h2>
              <div className="mt-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#080808]">
                HASHED PDF &amp; JSON // COURT-READY EVIDENCE DOSSIERS
              </div>

              <p className="mt-5 text-base font-medium leading-relaxed text-[#080808]/90">
                Export versioned, cryptographically hashed PDF forensic reports and structured JSON
                snapshots containing original file hashes, exact model versions, inference timings,
                granular evidence items, linked primary sources, and explicit methodological
                limitations.
              </p>

              {/* Printed Manual Spec Specimen */}
              <div className="mt-6 border-2 border-[#080808] bg-[#F1EEE8] p-4 font-mono text-xs text-[#080808] shadow-[6px_6px_0px_#080808]">
                <div className="flex items-center justify-between border-b border-[#080808]/25 pb-2 font-bold">
                  <span className="inline-flex items-center gap-1.5">
                    <FileCheck2 className="h-4 w-4 text-[#E51B32]" />
                    PROOFAI-PRF-2026-DOSSIER.PDF
                  </span>
                  <span className="bg-[#080808] px-1.5 py-0.5 text-[10px] text-[#B5FF00]">
                    VERIFIED EXPORT
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px]">
                  <div>DIGEST: SHA-256 + SHA-512</div>
                  <div>PILLARS: 4 SEPARATED</div>
                  <div>MODELS: VERSION-PINNED</div>
                  <div>STORAGE: PRIVATE TENANT</div>
                </div>
              </div>

              <div className="mt-7">
                <Link
                  href="/auth/register"
                  className="punk-shadow-pink inline-flex items-center gap-2 border-2 border-[#080808] bg-[#080808] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#FFE600]"
                >
                  Generate Your First Report <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>

        <TornPaperEdge fill="#080808" className="h-7 w-full" />
      </section>

      {/* ========================================================
          04. SECTOR USE CASES — UNDERGROUND FLYER GRID
          ======================================================== */}
      <section className="xerox-noise border-b-2 border-[#FF168C] bg-[#080808] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#FF168C]">
                OPERATIONAL SECTORS // WHO RUNS THE LAB
              </span>
              <h2 className="mt-2 font-display text-4xl uppercase leading-[0.94] text-[#F1EEE8] sm:text-6xl">
                BUILT FOR HIGH-STAKES VERIFICATION.
              </h2>
            </div>
            <Link
              href="/use-cases"
              className="border-2 border-[#B5FF00] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#B5FF00] hover:bg-[#B5FF00] hover:text-[#080808]"
            >
              All 6 Sectors &rarr;
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {USE_CASES.map((u, idx) => {
              const Icon = u.icon;
              return (
                <div
                  key={u.title}
                  className={`group relative border-2 border-[#F1EEE8]/25 bg-[#0F0F12] p-6 transition-all duration-150 hover:-translate-y-1 hover:border-[#F1EEE8] ${
                    idx % 2 === 0 ? "hover:shadow-[7px_7px_0px_#FF168C]" : "hover:shadow-[7px_7px_0px_#B5FF00]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center border-2 border-[#080808] text-[#080808]"
                      style={{ backgroundColor: u.accent }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-display text-3xl text-white/15 group-hover:text-[#FFE600]">
                      {u.code}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl uppercase tracking-wide text-[#F1EEE8]">
                    {u.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A8A5A2]">{u.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Security & Custody Strip */}
          <div className="mt-14 grid grid-cols-1 items-center gap-6 border-2 border-[#B5FF00] bg-[#0D1009] p-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#B5FF00]">
                <Lock className="h-4 w-4" /> ZERO-EXECUTION EVIDENCE CUSTODY
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#F1EEE8]/90">
                Uploaded media is validated by magic headers, never executed, isolated per
                organization, hashed with SHA-256 &amp; SHA-512, protected with Argon2id + rotating
                refresh tokens, and permanently purgeable on demand.
              </p>
            </div>
            <div className="flex lg:col-span-4 lg:justify-end">
              <Link
                href="/security"
                className="punk-shadow-pink inline-flex items-center gap-2 border-2 border-[#080808] bg-[#F1EEE8] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#080808]"
              >
                Security Dossier <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          05. LIVE API-DRIVEN PRICING PREVIEW (CONCERT TICKET TIERS)
          ======================================================== */}
      <section className="relative border-b-2 border-[#080808] bg-[#142DFF] py-20 text-[#F1EEE8]">
        <div
          aria-hidden="true"
          className="halftone-black pointer-events-none absolute inset-0 opacity-20"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <TapeStrip label="CONFIGURABLE SAAS TIERS // LIVE API" className="-rotate-1" />
              <h2 className="mt-4 font-display text-4xl uppercase leading-[0.92] text-[#FFE600] sm:text-6xl">
                CHOOSE YOUR LAB CAPACITY.
              </h2>
            </div>
            <Link
              href="/pricing"
              className="border-2 border-[#FFE600] bg-[#080808] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#FFE600] hover:bg-[#FFE600] hover:text-[#080808]"
            >
              Full Pricing Matrix &rarr;
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {(plans.length > 0
              ? plans
              : [
                  { id: "FREE", name: "Free", tagline: "Individual triage", monthly_price_usd: 0, monthly_investigation_limit: 25, highlighted: false, features: ["25 investigations/mo", "Up to 50 MB uploads", "PDF & JSON reports"] },
                  { id: "PRO", name: "Professional", tagline: "Journalists & analysts", monthly_price_usd: 49, monthly_investigation_limit: 250, highlighted: true, features: ["250 investigations/mo", "Up to 200 MB uploads", "REST API & audit export"] },
                  { id: "BUSINESS", name: "Business", tagline: "Security & newsroom teams", monthly_price_usd: 199, monthly_investigation_limit: 2000, highlighted: false, features: ["2,000 investigations/mo", "15 RBAC seats", "Priority queues"] },
                  { id: "ENTERPRISE", name: "Enterprise", tagline: "Institutions & VPC", monthly_price_usd: null, monthly_investigation_limit: -1, highlighted: false, features: ["Custom volume", "Dedicated GPU workers", "Self-hosted VPC"] },
                ]
            ).map((plan) => (
              <div
                key={plan.id}
                className={`flex flex-col justify-between border-2 border-[#080808] p-6 ${
                  plan.highlighted
                    ? "bg-[#FFE600] text-[#080808] shadow-[8px_8px_0px_#FF168C]"
                    : "bg-[#080808] text-[#F1EEE8] shadow-[8px_8px_0px_#080808]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-2xl uppercase tracking-wide">{plan.name}</h3>
                    {plan.highlighted && (
                      <span className="border border-[#080808] bg-[#FF168C] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#080808]">
                        POPULAR
                      </span>
                    )}
                  </div>
                  <p className={`mt-1 text-xs ${plan.highlighted ? "text-[#080808]/80" : "text-[#A8A5A2]"}`}>
                    {plan.tagline}
                  </p>
                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="font-display text-5xl">
                      {plan.monthly_price_usd === null ? "CUSTOM" : `$${plan.monthly_price_usd}`}
                    </span>
                    {plan.monthly_price_usd !== null && (
                      <span className="font-mono text-xs uppercase opacity-70">/MO</span>
                    )}
                  </div>
                  <ul className="mt-5 space-y-2 text-xs">
                    {plan.features.slice(0, 4).map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            plan.highlighted ? "text-[#080808]" : "text-[#B5FF00]"
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={plan.id === "ENTERPRISE" ? "/pricing" : "/auth/register"}
                  className={`mt-6 block border-2 border-[#080808] px-4 py-2.5 text-center font-mono text-xs font-bold uppercase tracking-[0.12em] transition-colors ${
                    plan.highlighted
                      ? "bg-[#080808] text-[#FFE600] hover:bg-[#FF168C] hover:text-[#080808]"
                      : "bg-[#B5FF00] text-[#080808] hover:bg-[#FF168C]"
                  }`}
                >
                  {plan.id === "ENTERPRISE" ? "Enterprise Specs" : "Get Started →"}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          06. PUNK ZINE FAQ ACCORDION (VINTAGE PAPER)
          ======================================================== */}
      <section className="paper-grain py-20 text-[#080808]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#E51B32]">
                METHODOLOGY FAQ // READ BEFORE PUBLISHING
              </div>
              <h2 className="mt-2 font-display text-4xl uppercase leading-[0.95] text-[#080808] sm:text-5xl">
                QUESTIONS INVESTIGATORS ASK FIRST.
              </h2>
            </div>
            <SparkStar className="h-10 w-10" fill="#FF168C" />
          </div>

          <div className="mt-8 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`border-2 border-[#080808] transition-all ${
                    isOpen
                      ? "bg-[#080808] text-[#F1EEE8] shadow-[6px_6px_0px_#FF168C]"
                      : "bg-[#F1EEE8] text-[#080808] hover:shadow-[4px_4px_0px_#080808]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left"
                  >
                    <span className="font-mono text-xs font-bold uppercase tracking-[0.06em] sm:text-sm">
                      0{idx + 1} {"//"} {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-[#B5FF00]" : "text-[#080808]"
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/15 px-5 pb-5 pt-3 text-sm leading-relaxed text-[#D2CEC8]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
