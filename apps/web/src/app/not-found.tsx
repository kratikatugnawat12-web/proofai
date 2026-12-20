import React from "react";
import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#07090D] px-4 text-center forensic-grid-bg">
      <ProofLogo size="lg" />
      <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0D1017] px-3 py-1 font-mono text-xs text-[#7C6BFF]">
        <Shield className="h-3.5 w-3.5" /> HTTP 404 // RESOURCE NOT FOUND
      </div>
      <h1 className="mt-4 text-3xl font-semibold text-white">
        The requested record or route could not be verified.
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#98A2B3]">
        The page may have moved, or the investigation artifact may have been permanently purged.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-md border border-white/12 px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.05]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Return Home
        </Link>
        <Link
          href="/dashboard"
          className="rounded-md bg-[#7C6BFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#6B58F5]"
        >
          Open Console
        </Link>
      </div>
    </div>
  );
}
