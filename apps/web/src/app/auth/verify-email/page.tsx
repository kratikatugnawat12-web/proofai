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
    <div className="surface-panel rounded-xl p-7">
      {status === "verifying" && (
        <div className="py-6 text-center">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#7C6BFF]" />
          <p className="mt-3 text-sm text-[#98A2B3]">Verifying email token...</p>
        </div>
      )}
      {status === "verified" && (
        <div className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-400" />
          <h2 className="text-base font-semibold text-white">Email Verified</h2>
          <p className="text-xs text-[#98A2B3]">
            Your analyst email address has been cryptographically confirmed.
          </p>
          <Link
            href="/dashboard"
            className="inline-block rounded-md bg-[#7C6BFF] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#6B58F5]"
          >
            Enter Dashboard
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
            <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-[#CBD5E1]">Verification Token</label>
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste verification token"
              className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3.5 py-2.5 font-mono text-xs text-white focus:border-[#7C6BFF] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-md bg-[#7C6BFF] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#6B58F5]"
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
    <div className="flex min-h-screen flex-col justify-center bg-[#07090D] px-4 py-12 forensic-grid-bg">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block">
            <ProofLogo size="lg" />
          </Link>
          <p className="mt-3 text-sm text-[#98A2B3]">Verify your email address</p>
        </div>
        <Suspense fallback={<div className="h-52 animate-pulse rounded-xl bg-[#0D1017]" />}>
          <VerifyEmailInner />
        </Suspense>
      </div>
    </div>
  );
}
