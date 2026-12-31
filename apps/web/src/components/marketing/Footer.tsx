import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#050508] text-[#F4F4F8]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/2 h-64 w-[520px] -translate-x-1/2 rounded-full bg-[#8B5CF6]/15 blur-[110px]"
      />
      <div className="relative mx-auto max-w-[1400px] px-5 py-14 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-end">
          <div>
            <ProofLogo size="lg" />
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#9499AD]">
              Digital authenticity &amp; forensic intelligence for a synthetic era.
            </p>
            <div className="mt-3 font-hand text-base text-[#FF1F8F]">
              verify the signal, not the hype.
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#9499AD]">
            <Link href="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <Link href="/product" className="transition-colors hover:text-white">
              Explore
            </Link>
            <Link href="/dashboard/new" className="transition-colors hover:text-[#B8FF00]">
              Investigate
            </Link>
            <Link href="/pricing" className="transition-colors hover:text-white">
              Pricing
            </Link>
            <Link href="/security" className="transition-colors hover:text-white">
              Security
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-1 text-white transition-colors hover:text-[#FF1F8F]"
            >
              Kratika Tugnawat <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/[0.08] pt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E7385] sm:flex-row sm:items-center">
          <span>&copy; {new Date().getFullYear()} PROOFAI</span>
          <span>DIGITAL AUTHENTICITY {"//"} VERIFIED INTELLIGENCE</span>
        </div>
      </div>
    </footer>
  );
}
