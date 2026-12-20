import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { ForensicStamp, SparkStar, TapeStrip } from "@/components/y2k/ZineGraphics";

const PRINCIPLES = [
  {
    num: "01",
    title: "Synthetic does not automatically mean false",
    body: "Generative tools are used legitimately across design, visualization, accessibility, and editorial work. PROOFAI separates synthetic indicators from factual accuracy.",
  },
  {
    num: "02",
    title: "Missing provenance never proves manipulation",
    body: "Most authentic camera photos do not carry C2PA manifests—and social platforms routinely strip metadata. PROOFAI logs missing credentials neutrally.",
  },
  {
    num: "03",
    title: "Zero fabricated probabilities or silent fallbacks",
    body: "When optional neural weights or external search connectors are unconfigured, PROOFAI explicitly logs UNAVAILABLE rather than faking a percentage.",
  },
  {
    num: "04",
    title: "Every conclusion requires evidence & limitations",
    body: "Findings are separated into Detection, Metadata, Provenance, and Contextual pillars with model versions, raw metrics, and documented edge cases.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#080808] text-[#F1EEE8]">
      <Navbar />

      <main className="xerox-noise mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <TapeStrip label="06 // EPISTEMIC MANIFESTO" className="-rotate-1" />
          <SparkStar className="h-7 w-7" fill="#FFE600" />
        </div>
        <h1 className="mt-5 font-display text-5xl uppercase leading-[0.9] text-[#F1EEE8] text-misregister sm:text-7xl">
          BUILDING VERIFIABLE INFRASTRUCTURE FOR DIGITAL TRUST.
        </h1>
        <p className="mt-5 border-l-4 border-[#FF168C] pl-4 text-base leading-relaxed text-[#D2CEC8]">
          PROOFAI was built on a direct conviction: as synthetic media becomes indistinguishable to
          the eye, society does not need another opaque &ldquo;AI percentage meter.&rdquo; It needs
          inspectable digital forensic intelligence that respects scientific uncertainty and
          empowers human judgment.
        </p>

        <div className="mt-12 border-2 border-[#B5FF00] bg-[#0D0E0A] p-7 shadow-[8px_8px_0px_#142DFF]">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#B5FF00]">
            <Compass className="h-4 w-4" /> FOUR NON-NEGOTIABLE EPISTEMIC RULES
          </div>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {PRINCIPLES.map((p) => (
              <div key={p.num} className="border-2 border-white/15 bg-[#080808] p-5">
                <div className="font-mono text-xs font-bold text-[#FF168C]">RULE {p.num}</div>
                <h2 className="mt-1.5 font-display text-xl uppercase tracking-wide text-[#F1EEE8]">
                  {p.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#A8A5A2]">{p.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="border-2 border-[#080808] bg-[#F1EEE8] p-6 text-[#080808] shadow-[6px_6px_0px_#FF168C]">
            <ShieldCheck className="h-6 w-6 text-[#E51B32]" />
            <h3 className="mt-3 font-display text-2xl uppercase">Open-Standards Alignment</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#080808]/80">
              Aligned with C2PA Content Credentials and IPTC DigitalSourceType standards while
              remaining realistic about legacy ecosystems where metadata is routinely stripped.
            </p>
          </div>
          <div className="border-2 border-[#080808] bg-[#FFE600] p-6 text-[#080808] shadow-[6px_6px_0px_#142DFF]">
            <CheckCircle2 className="h-6 w-6 text-[#080808]" />
            <h3 className="mt-3 font-display text-2xl uppercase">Modular, Replaceable ML</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#080808]/80">
              Decouples deterministic forensics from versioned neural classifier contracts so teams
              can plug in new ViT, Xception, Wav2Vec2, or transformer weights without rewrites.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t-2 border-white/15 pt-8">
          <div className="flex items-center gap-4">
            <ForensicStamp topText="TRUST WHAT" bottomText="YOU VERIFY" color="#B5FF00" className="h-20 w-20 -rotate-6" />
            <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#FFE600]">
              DIGITAL TRUST &middot; AUTHENTICITY &middot; INTELLIGENCE
            </span>
          </div>
          <Link
            href="/auth/register"
            className="punk-shadow-pink inline-flex items-center gap-2 border-2 border-[#080808] bg-[#B5FF00] px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#080808]"
          >
            Start an Investigation <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
