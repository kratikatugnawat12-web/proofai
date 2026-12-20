"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, ShieldAlert } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";
import { TapeStrip } from "@/components/y2k/ZineGraphics";
import { apiFetch, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const { refreshMe } = useAuth();
  const tokenParam = searchParams.get("token") || "";
  const [token, setToken] = useState(tokenParam);
  const [status, setStatus] = useState<"idle" | "verifying" | "verified" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function verify(tok: string) {
    if (!tok) return;
    setStatus("verifying");
    setError(null);
    try {
      await apiFetch("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ token: tok }),
      });
      await refreshMe();
      setStatus("verified");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Verification failed.");
      setStatus("error");
    }
  }

  useEffect(() => {
    if (tokenParam) {
      void verify(tokenParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokenParam]);

  return (
    <div className="border-2 border-[#F1EEE8] bg-[#0D0D10] p-7 shadow-[8px_8px_0px_#B5FF00]">
      {status === "verifying" && (
        <div className="py-6 text-center">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#B5FF00]" />
          <p className="mt-3 font-mono text-xs uppercase text-[#A8A5A2]">Verifying email token...</p>
        </div>
      )}
      {status === "verified" && (
        <div className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-9 w-9 text-[#B5FF00]" />
          <h2 className="font-display text-2xl uppercase text-[#F1EEE8]">Email Verified</h2>
          <p className="text-xs text-[#A8A5A2]">
            Your analyst email address has been cryptographically confirmed.
          </p>
          <Link
            href="/dashboard"
            className="inline-block border-2 border-[#080808] bg-[#B5FF00] px-5 py-2.5 font-mono text-xs font-bold uppercase text-[#080808]"
          >
            Enter Console &rarr;
          </Link>
        </div>
      )}
      {(status === "idle" || status === "error") && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void verify(token);
          }}
          className="space-y-4"
        >
          {error && (
            <div className="flex items-start gap-2 border-2 border-[#E51B32] bg-[#E51B32]/15 p-3 font-mono text-xs text-[#F1EEE8]">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#E51B32]" />
              <span>{error}</span>
            </div>
          )}
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-[#FFE600]">
              Verification Token
            </label>
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste verification token"
              className="mt-1.5 w-full border-2 border-white/20 bg-[#080808] px-3.5 py-2.5 font-mono text-xs text-[#F1EEE8] focus:border-[#B5FF00] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="punk-shadow-pink w-full border-2 border-[#080808] bg-[#B5FF00] px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#080808]"
          >
            Verify Email
          </button>
        </form>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="xerox-noise flex min-h-screen flex-col justify-center bg-[#080808] px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-7 text-center">
          <Link href="/" className="inline-block">
            <ProofLogo size="lg" />
          </Link>
          <div className="mt-4">
            <TapeStrip label="EMAIL VERIFICATION" className="-rotate-1" />
          </div>
        </div>
        <Suspense fallback={<div className="h-52 animate-pulse border-2 border-white/15 bg-[#0D0D10]" />}>
          <VerifyEmailInner />
        </Suspense>
      </div>
    </div>
  );
}
