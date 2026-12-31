import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";

export default function NotFoundPage() {
  return (
    <div className="analog-noise flex min-h-screen flex-col items-center justify-center bg-[#050508] px-6 text-center text-[#F4F4F8]">
      <Link href="/">
        <ProofLogo size="md" />
      </Link>
      <div className="mt-10 font-display text-8xl text-outline-pink">404</div>
      <h1 className="mt-2 font-syne text-2xl font-bold uppercase tracking-wide text-white">
        Signal Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#9499AD]">
        The requested route does not exist in this space.
      </p>
      <Link
        href="/"
        className="chrome-btn mt-8 inline-flex items-center gap-2 px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.18em]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Return to PROOFAI
      </Link>
    </div>
  );
}
