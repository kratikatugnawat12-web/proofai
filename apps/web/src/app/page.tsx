"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileSearch,
  FileText,
  Film,
  Fingerprint,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  Lock,
  Newspaper,
  Scale,
  Shield,
  ShieldAlert,
  Microscope,
} from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { HeroForensicVisual } from "@/components/marketing/HeroForensicVisual";
import { apiFetch, PlanTier } from "@/lib/api";

const CAPABILITIES = [
  {
    icon: ImageIcon,
    title: "Image Signal Forensics",
    desc: "EXIF container auditing, JPEG Error Level Analysis (ELA) heatmaps, 2D-FFT spectral anomaly profiling, and block Laplacian noise variance.",
  },
  {
    icon: Film,
    title: "Video Temporal & Facial Analysis",
    desc: "Uniform keyframe extraction, temporal luminance jump detection, and facial-region sharpness consistency tracking across sampled frames.",
  },
  {
    icon: AudioLines,
    title: "Audio & Voice Forensics",
    desc: "Container metadata inspection, STFT spectrogram rendering, high-frequency vocoder cutoff analysis, and digital silence floor profiling.",
  },
  {
    icon: FileText,
    title: "Text & Document Forensics",
    desc: "Sentence burstiness, windowed lexical diversity, PDF revision trailer auditing, embedded image hashing, and factual claim extraction.",
  },
  {
    icon: Fingerprint,
    title: "C2PA Content Credentials",
    desc: "JUMBF manifest detection, cryptographic verification where supported, IPTC DigitalSourceType checks, and XMP edit history parsing.",
  },
  {
    icon: Layers,
    title: "Unified Evidence Engine",
    desc: "Aggregates Detection, Metadata, Provenance, and Context into transparent assessments with confidence bands and explicit limitations.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Secure Ingestion & Validation",
    desc: "Magic-byte MIME verification, executable rejection, SHA-256 & SHA-512 chain-of-custody hashing, and private object storage.",
  },
  {
    step: "02",
    title: "Automatic Modality Routing",
    desc: "Identifies image, video, audio, PDF document, or plain text payloads and dispatches dedicated forensic pipelines.",
  },
  {
    step: "03",
    title: "Signal, Provenance & Context Inspection",
    desc: "Executes deterministic forensics, optional neural classifiers, C2PA/XMP inspection, and factual claim/source analysis.",
  },
  {
    step: "04",
    title: "Unified Assessment & PDF Report",
    desc: "Produces an auditable 4-pillar forensic breakdown and cryptographically hashed PDF/JSON intelligence report.",
  },
];

const FAQS = [
  {
    q: "Does PROOFAI assume AI-generated content is automatically false?",
    a: "No. PROOFAI explicitly separates synthetic generation indicators from factual truthfulness. AI-assisted illustrations, translations, or summaries can be factually accurate, while authentic unedited media can still be presented in a misleading context.",
  },
  {
    q: "What happens when a file has no C2PA Content Credentials?",
    a: "Most smartphones, cameras, and social media platforms strip or do not yet embed C2PA manifests. PROOFAI records 'No Credentials Found' as a neutral provenance fact and never penalizes a file as manipulated solely for lacking credentials.",
  },
  {
    q: "What if a neural detection model is not configured in a deployment?",
    a: "PROOFAI never fabricates probabilities or hides placeholder heuristics behind a percentage score. Unavailable neural classifiers are explicitly logged as UNAVAILABLE while deterministic forensic modules report their exact measurements.",
  },
  {
    q: "Are uploaded files executed or shared publicly?",
    a: "Uploaded files are never executed, are validated by magic bytes, are stored under randomized private keys scoped to your organization, and can be permanently deleted from storage at any time.",
  },
];

const USE_CASES = [
  { icon: Newspaper, title: "Journalism & Newsrooms", desc: "Triage citizen-submitted imagery, leaks, and viral clips before publication with verifiable audit trails." },
  { icon: ShieldAlert, title: "Cybersecurity & Threat Intel", desc: "Investigate voice-cloning social engineering, synthetic executive impersonation, and document tampering." },
  { icon: Building2, title: "Enterprise Trust & Compliance", desc: "Verify submitted KYC media, insurance claims evidence, and corporate communications integrity." },
  { icon: Microscope, title: "Digital Forensics & OSINT", desc: "Inspect ELA heatmaps, 2D FFT spectra, PDF revision trailers, and SHA-256 evidence digests." },
  { icon: Scale, title: "Research & Policy Institutions", desc: "Study multimodal synthetic indicators with explicit model versioning and methodological limitations." },
  { icon: GraduationCap, title: "Education & Media Literacy", desc: "Demonstrate how signal forensics, provenance standards, and source verification work together." },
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
    <div className="min-h-screen bg-[#07090D] text-[#EEF1F7]">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-white/[0.06] obsidian-radial forensic-grid-bg">
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pb-24 lg:pt-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0D1017] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#CBD5E1]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7C6BFF]" />
                Digital Trust &bull; Authenticity &bull; Intelligence
              </div>

              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
                Truth deserves better technology.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#98A2B3] sm:text-lg">
                Investigate digital content. Detect potential manipulation. Verify provenance.
                Understand the evidence.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/auth/register"
                  className="inline-flex items-center gap-2 rounded-md bg-[#7C6BFF] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#6B58F5]"
                >
                  Start an Investigation
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/product"
                  className="inline-flex items-center gap-2 rounded-md border border-white/12 bg-[#0D1017] px-5 py-3 text-sm font-medium text-[#EEF1F7] transition-colors hover:border-white/25 hover:bg-[#131824]"
                >
                  Explore the Platform
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/[0.07] pt-6">
                <div>
                  <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#667085]">
                    Modalities
                  </div>
                  <div className="mt-1 text-sm font-medium text-[#EEF1F7]">
                    Image, Video, Audio, PDF, Text
                  </div>
                </div>
                <div>
                  <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#667085]">
                    Provenance
                  </div>
                  <div className="mt-1 text-sm font-medium text-[#EEF1F7]">
                    C2PA &amp; XMP Inspection
                  </div>
                </div>
                <div>
                  <div className="font-mono text-xs uppercase tracking-[0.12em] text-[#667085]">
                    Reporting
                  </div>
                  <div className="mt-1 text-sm font-medium text-[#EEF1F7]">
                    Hashed PDF &amp; JSON
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroForensicVisual />
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM STATEMENT */}
      <section className="border-b border-white/[0.06] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C6BFF]">
                The Authenticity Deficit
              </div>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Single-number &ldquo;AI detectors&rdquo; fail serious investigations.
              </h2>
            </div>
            <div className="space-y-4 text-sm leading-relaxed text-[#98A2B3] lg:col-span-7 sm:text-base">
              <p>
                Modern generative models, deepfake video pipelines, voice cloning, and selective
                re-contextualization have eroded baseline trust in digital media. Yet black-box
                tools that output an unexplained &ldquo;87% Fake&rdquo; badge are scientifically
                indefensible in newsrooms, security operations, and legal reviews.
              </p>
              <p>
                PROOFAI is engineered as a forensic intelligence workbench. It separates{" "}
                <span className="text-white">signal detection</span>,{" "}
                <span className="text-white">container metadata</span>,{" "}
                <span className="text-white">cryptographic provenance</span>, and{" "}
                <span className="text-white">contextual source verification</span>—preserving every
                supporting observation, model version, and methodological limitation.
              </p>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {[
              "Provenance Verified",
              "AI-Generated",
              "Potentially Manipulated",
              "Authenticity Unverified",
              "Insufficient Evidence",
              "Contextually Disputed",
              "Potentially Misleading",
            ].map((state) => (
              <div
                key={state}
                className="rounded-lg border border-white/[0.07] bg-[#0C0F16] px-3 py-2.5 text-center font-mono text-[11px] text-[#CBD5E1]"
              >
                {state}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PLATFORM CAPABILITIES */}
      <section className="border-b border-white/[0.06] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C6BFF]">
              Platform Capabilities
            </div>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Multi-modal forensic pipelines under one evidence model.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div key={cap.title} className="surface-card rounded-xl p-6">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#121722] text-[#7C6BFF]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-white">{cap.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#98A2B3]">{cap.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS & SUPPORTED MEDIA */}
      <section className="border-b border-white/[0.06] bg-[#090C12] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.16em] text-[#3B82F6]">
                Investigation Workflow
              </div>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                From raw artifact to auditable forensic dossier.
              </h2>
            </div>
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7C6BFF] hover:text-[#9D8FFF]"
            >
              Inspect Technical Architecture <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((w) => (
              <div
                key={w.step}
                className="rounded-xl border border-white/[0.07] bg-[#0D1017] p-6"
              >
                <div className="font-mono text-xs font-semibold text-[#7C6BFF]">STAGE {w.step}</div>
                <h3 className="mt-3 text-base font-semibold text-white">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#98A2B3]">{w.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-xl border border-white/[0.07] bg-[#0C0F16] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Supported Forensic Formats</h3>
                <p className="mt-1 text-xs text-[#98A2B3]">
                  Validated server-side by binary magic headers and strict MIME enforcement.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {["JPG", "JPEG", "PNG", "WEBP", "MP4", "MOV", "MP3", "WAV", "PDF", "TXT"].map(
                  (ext) => (
                    <span
                      key={ext}
                      className="rounded border border-white/10 bg-[#121722] px-2.5 py-1 font-mono text-xs text-[#CBD5E1]"
                    >
                      .{ext.toLowerCase()}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* USE CASES */}
      <section className="border-b border-white/[0.06] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C6BFF]">
                Operational Use Cases
              </div>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Built for teams where accuracy is non-negotiable.
              </h2>
            </div>
            <Link
              href="/use-cases"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7C6BFF] hover:text-[#9D8FFF]"
            >
              Explore All Sectors <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {USE_CASES.map((u) => {
              const Icon = u.icon;
              return (
                <div key={u.title} className="surface-card rounded-xl p-6">
                  <Icon className="h-5 w-5 text-[#3B82F6]" />
                  <h3 className="mt-4 text-base font-semibold text-white">{u.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#98A2B3]">{u.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECURITY & PRIVACY PREVIEW */}
      <section className="border-b border-white/[0.06] bg-[#090C12] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="font-mono text-xs uppercase tracking-[0.16em] text-emerald-400">
                Security &amp; Evidence Custody
              </div>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Sensitive evidence stays isolated, hashed, and under your control.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#98A2B3] sm:text-base">
                Every file uploaded to PROOFAI is inspected strictly as inert data—never executed—stored
                in tenant-scoped private storage with optional ClamAV malware scanning hooks, Argon2id
                authentication, RBAC, and complete organization audit trails.
              </p>
              <div className="mt-6">
                <Link
                  href="/security"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-white hover:text-[#7C6BFF]"
                >
                  Read Security &amp; Privacy Architecture <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              {[
                { icon: Lock, title: "Non-Execution Guarantee", desc: "Binary magic-byte validation blocks executables; uploaded payloads are never executed." },
                { icon: Shield, title: "Tenant Isolation & RBAC", desc: "Every file, report, and forensic artifact is scoped and verified against organization ownership." },
                { icon: FileSearch, title: "Cryptographic Integrity", desc: "SHA-256 and SHA-512 digests are computed on upload and embedded in exported PDF reports." },
                { icon: CheckCircle2, title: "Retention & Deletion", desc: "Configurable organization retention periods and immediate hard-deletion of stored objects." },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.title} className="rounded-xl border border-white/[0.07] bg-[#0D1017] p-5">
                    <Icon className="h-4 w-4 text-emerald-400" />
                    <h3 className="mt-3 text-sm font-semibold text-white">{s.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#98A2B3]">{s.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* PRICING PREVIEW */}
      <section className="border-b border-white/[0.06] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C6BFF]">
                Commercial Plans
              </div>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Transparent capacity from solo triage to enterprise deployment.
              </h2>
            </div>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7C6BFF] hover:text-[#9D8FFF]"
            >
              Compare Full Pricing <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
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
                className={`flex flex-col justify-between rounded-xl border p-6 ${
                  plan.highlighted
                    ? "border-[#7C6BFF]/50 bg-[#101422]"
                    : "border-white/[0.08] bg-[#0D1017]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-white">{plan.name}</h3>
                    {plan.highlighted && (
                      <span className="rounded bg-[#7C6BFF]/20 px-2 py-0.5 font-mono text-[10px] uppercase text-[#B7ACFF]">
                        Recommended
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-[#98A2B3]">{plan.tagline}</p>
                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-3xl font-semibold text-white">
                      {plan.monthly_price_usd === null
                        ? "Custom"
                        : `$${plan.monthly_price_usd}`}
                    </span>
                    {plan.monthly_price_usd !== null && (
                      <span className="text-xs text-[#667085]">/month</span>
                    )}
                  </div>
                  <ul className="mt-5 space-y-2 text-xs text-[#CBD5E1]">
                    {plan.features.slice(0, 4).map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7C6BFF]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={plan.id === "ENTERPRISE" ? "/pricing" : "/auth/register"}
                  className={`mt-6 block rounded-md px-4 py-2 text-center text-xs font-medium transition-colors ${
                    plan.highlighted
                      ? "bg-[#7C6BFF] text-white hover:bg-[#6B58F5]"
                      : "border border-white/12 bg-white/[0.03] text-white hover:bg-white/[0.07]"
                  }`}
                >
                  {plan.id === "ENTERPRISE" ? "View Enterprise Options" : "Get Started"}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C6BFF]">
              Methodology FAQ
            </div>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Questions investigators ask first.
            </h2>
          </div>

          <div className="mt-10 divide-y divide-white/[0.07] rounded-xl border border-white/[0.08] bg-[#0D1017]">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="p-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="text-sm font-medium text-white">{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#98A2B3] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm leading-relaxed text-[#98A2B3]">{item.a}</p>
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
