"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, ShieldAlert } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";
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
    <div className="chrome-surface bg-[#0A0A12]/90 p-7">
      {status === "verifying" && (
        <div className="py-6 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#FF1F8F]" />
          <p className="mt-3 font-mono text-xs uppercase text-[#9499AD]">
            Verifying email token...
          </p>
        </div>
      )}
      {status === "verified" && (
        <div className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-[#B8FF00]" />
          <h2 className="font-syne text-2xl font-bold text-white">Email verified</h2>
          <p className="text-xs text-[#9499AD]">
            Your email address has been confirmed.
          </p>
          <Link
            href="/dashboard"
            className="chrome-btn inline-block px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.16em]"
          >
            Enter Console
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
            <div className="flex items-start gap-2 border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#B4B9CC]">
              Verification Token
            </label>
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste verification token"
              className="mt-2 w-full border border-white/15 bg-[#050508] px-3.5 py-2.5 font-mono text-xs text-white focus:border-[#FF1F8F] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="chrome-btn w-full px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.18em]"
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
    <div className="analog-noise flex min-h-screen flex-col justify-center bg-[#050508] px-6 py-12 text-[#F4F4F8]">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-9">
          <Link href="/" className="inline-block">
            <ProofLogo size="md" />
          </Link>
          <h1 className="mt-7 font-display text-5xl uppercase leading-none text-chrome">
            VERIFY EMAIL
          </h1>
        </div>
        <Suspense fallback={<div className="h-52 animate-pulse border border-white/10 bg-[#0A0A12]" />}>
          <VerifyEmailInner />
        </Suspense>
      </div>
    </div>
  );
}
