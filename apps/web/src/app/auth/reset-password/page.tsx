"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";
import { apiFetch, ApiError } from "@/lib/api";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const [token, setToken] = useState(searchParams.get("token") || "");
  const [newPassword, setNewPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiFetch("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, new_password: newPassword }),
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Password reset failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="chrome-surface bg-[#0A0A12]/90 p-7">
      {done ? (
        <div className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-[#B8FF00]" />
          <h2 className="font-syne text-2xl font-bold text-white">Password updated</h2>
          <p className="text-xs text-[#9499AD]">
            All prior sessions were revoked for security. Sign in with your new password.
          </p>
          <Link
            href="/auth/login"
            className="chrome-btn inline-block px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.16em]"
          >
            Go to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
              {error}
            </div>
          )}
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#B4B9CC]">
              Reset Token
            </label>
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste reset token"
              className="mt-2 w-full border border-white/15 bg-[#050508] px-3.5 py-2.5 font-mono text-xs text-white focus:border-[#FF1F8F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#B4B9CC]">
              New Password (min. 10 chars)
            </label>
            <input
              type="password"
              required
              minLength={10}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-2 w-full border border-white/15 bg-[#050508] px-3.5 py-2.5 text-sm text-white focus:border-[#FF1F8F] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="chrome-btn inline-flex w-full items-center justify-center gap-2 px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.18em] disabled:opacity-50"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
            Update Password
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="analog-noise flex min-h-screen flex-col justify-center bg-[#050508] px-6 py-12 text-[#F4F4F8]">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-9">
          <Link href="/" className="inline-block">
            <ProofLogo size="md" />
          </Link>
          <h1 className="mt-7 font-display text-5xl uppercase leading-none text-chrome">
            NEW PASSWORD
          </h1>
        </div>
        <Suspense fallback={<div className="h-64 animate-pulse border border-white/10 bg-[#0A0A12]" />}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
