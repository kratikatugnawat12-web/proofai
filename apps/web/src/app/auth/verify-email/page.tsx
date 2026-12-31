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
    <div className="border border-white/[0.1] bg-[#111114] p-7">
      {status === "verifying" && (
        <div className="py-6 text-center">
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#FAFAFA]" />
          <p className="mt-3 font-mono text-xs uppercase text-[#A1A1AA]">
            Verifying email token...
          </p>
        </div>
      )}
      {status === "verified" && (
        <div className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
          <h2 className="font-display text-2xl font-medium text-[#FAFAFA]">Email verified</h2>
          <p className="text-xs text-[#A1A1AA]">
            Your email address has been confirmed.
          </p>
          <Link
            href="/dashboard"
            className="inline-block border border-[#FAFAFA] bg-[#FAFAFA] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090B]"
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
            <div className="flex items-start gap-2 border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
              Verification Token
            </label>
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste verification token"
              className="mt-2 w-full border border-white/15 bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-[#FAFAFA] focus:border-[#FAFAFA] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full border border-[#FAFAFA] bg-[#FAFAFA] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090B] transition-colors hover:bg-transparent hover:text-[#FAFAFA]"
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
    <div className="flex min-h-screen flex-col justify-center bg-[#09090B] px-6 py-12 text-[#FAFAFA]">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-10">
          <Link href="/" className="inline-block">
            <ProofLogo size="md" />
          </Link>
          <h1 className="mt-8 font-display text-3xl font-medium tracking-[-0.025em]">
            Verify email
          </h1>
        </div>
        <Suspense fallback={<div className="h-52 animate-pulse border border-white/10 bg-[#111114]" />}>
          <VerifyEmailInner />
        </Suspense>
      </div>
    </div>
  );
}
