import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-6 text-center text-[#FAFAFA]">
      <Link href="/">
        <ProofLogo size="md" />
      </Link>
      <div className="mt-10 font-mono text-xs uppercase tracking-[0.2em] text-[#71717A]">
        Error 404
      </div>
      <h1 className="mt-3 font-display text-4xl font-medium tracking-[-0.03em] sm:text-5xl">
        Page not found.
      </h1>
      <p className="mt-4 max-w-md text-sm text-[#A1A1AA]">
        The requested route does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 border border-[#FAFAFA] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAFAFA] transition-colors hover:bg-[#FAFAFA] hover:text-[#09090B]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Return to PROOFAI
      </Link>
    </div>
  );
}
