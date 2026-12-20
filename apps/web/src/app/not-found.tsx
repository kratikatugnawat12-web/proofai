import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";
import { ComicBurst, SparkStar } from "@/components/y2k/ZineGraphics";

export default function NotFound() {
  return (
    <div className="xerox-noise flex min-h-screen flex-col items-center justify-center bg-[#080808] px-4 text-center">
      <ProofLogo size="lg" />
      <div className="mt-6 flex items-center gap-4">
        <SparkStar className="h-9 w-9" fill="#B5FF00" />
        <ComicBurst className="h-24 w-24" fill="#FF168C" label="HTTP 404" textColor="#FFE600" />
        <SparkStar className="h-9 w-9" fill="#142DFF" />
      </div>
      <h1 className="mt-4 font-display text-5xl uppercase text-[#F1EEE8] text-misregister sm:text-6xl">
        RECORD NOT FOUND.
      </h1>
      <p className="mt-2 max-w-md font-mono text-xs uppercase text-[#A8A5A2]">
        The requested route or investigation artifact does not exist or has been permanently purged.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 border-2 border-[#F1EEE8] px-5 py-2.5 font-mono text-xs font-bold uppercase text-[#F1EEE8] hover:bg-[#FF168C] hover:text-[#080808]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Return Home
        </Link>
        <Link
          href="/dashboard"
          className="punk-shadow-pink border-2 border-[#080808] bg-[#B5FF00] px-5 py-2.5 font-mono text-xs font-bold uppercase text-[#080808]"
        >
          Open Console &rarr;
        </Link>
      </div>
    </div>
  );
}
