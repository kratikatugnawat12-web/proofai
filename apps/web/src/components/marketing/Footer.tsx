import React from "react";
import Link from "next/link";
import { ProofLogo } from "@/components/brand/ProofLogo";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#06080C]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <ProofLogo size="md" showTagline />
            <p className="mt-4 text-xs leading-relaxed text-[#667085]">
              Digital Content Authenticity &amp; Forensic Intelligence. Built to inspect signals,
              provenance credentials, and verifiable context without black-box claims.
            </p>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#7C6BFF]">
              Trust What You Can Verify.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#EEF1F7]">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#98A2B3]">
              <li><Link href="/product" className="hover:text-white transition-colors">Capabilities</Link></li>
              <li><Link href="/how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
              <li><Link href="/use-cases" className="hover:text-white transition-colors">Use Cases</Link></li>
              <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#EEF1F7]">
              Trust &amp; Architecture
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#98A2B3]">
              <li><Link href="/security" className="hover:text-white transition-colors">Security &amp; Privacy</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">Epistemic Principles</Link></li>
              <li><Link href="/dashboard/new" className="hover:text-white transition-colors">Investigation Workbench</Link></li>
              <li><Link href="/dashboard/provenance" className="hover:text-white transition-colors">C2PA Provenance Explorer</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#EEF1F7]">
              Access
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#98A2B3]">
              <li><Link href="/auth/register" className="hover:text-white transition-colors">Create Account</Link></li>
              <li><Link href="/auth/login" className="hover:text-white transition-colors">Analyst Sign In</Link></li>
              <li><Link href="/auth/forgot-password" className="hover:text-white transition-colors">Password Recovery</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/[0.06] pt-6 text-xs text-[#667085] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} PROOFAI. Digital Trust. Authenticity. Intelligence.</p>
          <p className="font-mono text-[11px] text-[#667085]">
            Evidence-first forensics &bull; Zero fabricated scores
          </p>
        </div>
      </div>
    </footer>
  );
}
