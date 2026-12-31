import React from "react";
import Link from "next/link";
import { ProofLogo } from "@/components/brand/ProofLogo";

export function Footer({ theme = "dark" }: { theme?: "dark" | "light" }) {
  const isLight = theme === "light";

  return (
    <footer
      className={`border-t ${
        isLight
          ? "border-[#E4E4E7] bg-[#FAFAFA] text-[#0A0A0A]"
          : "border-white/[0.08] bg-[#09090B] text-[#FAFAFA]"
      }`}
    >
      <div className="mx-auto max-w-[1360px] px-6 py-12 sm:px-10">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="space-y-2">
            <ProofLogo size="sm" inverted={isLight} />
            <p
              className={`text-xs ${
                isLight ? "text-[#71717A]" : "text-[#71717A]"
              }`}
            >
              Digital authenticity. Verified intelligence.
            </p>
          </div>

          <div
            className={`flex flex-wrap items-center gap-x-7 gap-y-2 text-[11px] font-medium uppercase tracking-[0.16em] ${
              isLight ? "text-[#71717A]" : "text-[#A1A1AA]"
            }`}
          >
            <Link
              href="/product"
              className={isLight ? "hover:text-[#0A0A0A]" : "hover:text-[#FAFAFA]"}
            >
              Platform
            </Link>
            <Link
              href="/how-it-works"
              className={isLight ? "hover:text-[#0A0A0A]" : "hover:text-[#FAFAFA]"}
            >
              Architecture
            </Link>
            <Link
              href="/security"
              className={isLight ? "hover:text-[#0A0A0A]" : "hover:text-[#FAFAFA]"}
            >
              Security
            </Link>
            <Link
              href="/pricing"
              className={isLight ? "hover:text-[#0A0A0A]" : "hover:text-[#FAFAFA]"}
            >
              Pricing
            </Link>
            <Link
              href="/about"
              className={isLight ? "hover:text-[#0A0A0A]" : "hover:text-[#FAFAFA]"}
            >
              About — Kratika Tugnawat
            </Link>
          </div>
        </div>

        <div
          className={`mt-10 flex flex-col items-start justify-between gap-3 border-t pt-6 font-mono text-[11px] sm:flex-row sm:items-center ${
            isLight
              ? "border-[#E4E4E7] text-[#71717A]"
              : "border-white/[0.06] text-[#71717A]"
          }`}
        >
          <span>&copy; {new Date().getFullYear()} PROOFAI</span>
          <span>C2PA &middot; FORENSIC INTELLIGENCE &middot; EVIDENCE OVER ASSUMPTION</span>
        </div>
      </div>
    </footer>
  );
}
