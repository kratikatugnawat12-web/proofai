import React from "react";
import Link from "next/link";
import { ProofLogo } from "@/components/brand/ProofLogo";
import { ForensicStamp, SparkStar, TornPaperEdge } from "@/components/y2k/ZineGraphics";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#080808] text-[#F1EEE8]">
      <TornPaperEdge fill="#FF168C" className="h-6 w-full" />
      <div className="border-b-2 border-[#080808] bg-[#FF168C] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#080808]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <span>PROOFAI // DIGITAL CONTENT AUTHENTICITY LAB</span>
          <span>TRUST WHAT YOU CAN VERIFY // ZERO FABRICATED SCORES</span>
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 lg:px-8">
        {/* Oversized cropped background display word */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none overflow-hidden font-display text-[18vw] leading-[0.82] text-[#F1EEE8]/[0.04]"
        >
          PROOFAI
        </div>

        <div className="-mt-6 grid grid-cols-1 gap-10 md:grid-cols-12 sm:-mt-16">
          <div className="md:col-span-4">
            <ProofLogo size="lg" showTagline />
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#A8A5A2]">
              An experimental digital content forensics laboratory. Built to separate signal
              detection, metadata inspection, cryptographic C2PA provenance, and verifiable
              contextual evidence.
            </p>
            <div className="mt-5 flex items-center gap-4">
              <ForensicStamp
                topText="EVIDENCE FIRST"
                bottomText="NO BLACK BOX"
                color="#B5FF00"
                className="h-20 w-20 -rotate-6"
              />
              <SparkStar className="h-10 w-10" fill="#FFE600" />
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="inline-block border-b-2 border-[#B5FF00] pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#B5FF00]">
              01 // Platform
            </h3>
            <ul className="mt-4 space-y-2.5 font-mono text-xs uppercase tracking-[0.08em] text-[#F1EEE8]">
              <li><Link href="/product" className="hover:text-[#FF168C]">Capabilities</Link></li>
              <li><Link href="/how-it-works" className="hover:text-[#FF168C]">How It Works</Link></li>
              <li><Link href="/use-cases" className="hover:text-[#FF168C]">Use Cases</Link></li>
              <li><Link href="/pricing" className="hover:text-[#FF168C]">Pricing Tiers</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="inline-block border-b-2 border-[#FF168C] pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#FF168C]">
              02 // Lab &amp; Trust
            </h3>
            <ul className="mt-4 space-y-2.5 font-mono text-xs uppercase tracking-[0.08em] text-[#F1EEE8]">
              <li><Link href="/security" className="hover:text-[#B5FF00]">Security &amp; Privacy</Link></li>
              <li><Link href="/about" className="hover:text-[#B5FF00]">Epistemic Manifesto</Link></li>
              <li><Link href="/dashboard/new" className="hover:text-[#B5FF00]">New Investigation</Link></li>
              <li><Link href="/dashboard/provenance" className="hover:text-[#B5FF00]">C2PA Explorer</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="inline-block border-b-2 border-[#FFE600] pb-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#FFE600]">
              03 // Access
            </h3>
            <ul className="mt-4 space-y-2.5 font-mono text-xs uppercase tracking-[0.08em] text-[#F1EEE8]">
              <li><Link href="/auth/register" className="hover:text-[#FFE600]">Create Account</Link></li>
              <li><Link href="/auth/login" className="hover:text-[#FFE600]">Analyst Sign In</Link></li>
              <li><Link href="/auth/forgot-password" className="hover:text-[#FFE600]">Reset Password</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t-2 border-white/15 pt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-[#A8A5A2] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} PROOFAI. DIGITAL TRUST. AUTHENTICITY. INTELLIGENCE.</p>
          <p className="text-[#FFE600]">PRINTED IN DIGITAL INK // EVIDENCE OVER HYPE</p>
        </div>
      </div>
    </footer>
  );
}
