import React from "react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { EditorialReveal, HairlineRule } from "@/components/editorial/MotionPrimitives";

const CONTROLS = [
  {
    code: "01",
    accent: "text-[#FF1F8F]",
    title: "Validated File Handling",
    detail:
      "Every uploaded file is checked for signature integrity, format consistency, and size limits before analysis. Uploaded content is never executed.",
  },
  {
    code: "02",
    accent: "text-[#2563FF]",
    title: "Protected Accounts & Sessions",
    detail:
      "Strong password hashing, rotating HttpOnly refresh sessions with replay detection, and server-side access checks protect every workspace.",
  },
  {
    code: "03",
    accent: "text-[#8B5CF6]",
    title: "Private Workspace Isolation",
    detail:
      "Uploaded assets, artifacts, and PDF reports belong strictly to their authenticated organization and are permanently purged upon deletion.",
  },
  {
    code: "04",
    accent: "text-[#B8FF00]",
    title: "Transparent Posture",
    detail:
      "PROOFAI never claims unattained compliance badges or fabricated accuracy guarantees. Every assessment states its evidence and limitations openly.",
  },
];

export default function SecurityPage() {
  return (
    <div className="min-h-screen bg-[#050508] text-[#F4F4F8]">
      <Navbar />

      <main className="mx-auto max-w-[1400px] px-5 pb-24 pt-28 sm:px-8 md:pt-36">
        <div className="max-w-3xl">
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#B8FF00]">
            SECURITY &amp; PRIVACY
          </div>
          <h1 className="mt-4 font-display text-5xl uppercase leading-[0.9] text-chrome sm:text-7xl">
            DESIGNED FOR
            <br />
            SENSITIVE EVIDENCE.
          </h1>
        </div>

        <HairlineRule className="my-14" />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {CONTROLS.map((c, idx) => (
            <EditorialReveal key={c.code} delay={idx * 0.05} className="chrome-surface p-7">
              <div className={`font-display text-4xl ${c.accent}`}>{c.code}</div>
              <h2 className="mt-3 font-syne text-xl font-extrabold uppercase text-white">
                {c.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#B4B9CC]">{c.detail}</p>
            </EditorialReveal>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
