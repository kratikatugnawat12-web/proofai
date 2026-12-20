"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";
import { TapeStrip } from "@/components/y2k/ZineGraphics";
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
    <div className="border-2 border-[#F1EEE8] bg-[#0D0D10] p-7 shadow-[8px_8px_0px_#FF168C]">
      {done ? (
        <div className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-9 w-9 text-[#B5FF00]" />
          <h2 className="font-display text-2xl uppercase text-[#F1EEE8]">Password Updated</h2>
          <p className="text-xs text-[#A8A5A2]">
            All prior sessions were revoked for security. Sign in with your new password.
          </p>
          <Link
            href="/auth/login"
            className="inline-block border-2 border-[#080808] bg-[#B5FF00] px-5 py-2.5 font-mono text-xs font-bold uppercase text-[#080808]"
          >
            Go to Sign In &rarr;
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="border-2 border-[#E51B32] bg-[#E51B32]/15 p-3 font-mono text-xs text-[#F1EEE8]">
              {error}
            </div>
          )}
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-[#FFE600]">
              Reset Token
            </label>
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste reset token"
              className="mt-1.5 w-full border-2 border-white/20 bg-[#080808] px-3.5 py-2.5 font-mono text-xs text-[#F1EEE8] focus:border-[#FF168C] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-[#FFE600]">
              New Password (min. 10 chars)
            </label>
            <input
              type="password"
              required
              minLength={10}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1.5 w-full border-2 border-white/20 bg-[#080808] px-3.5 py-2.5 font-mono text-sm text-[#F1EEE8] focus:border-[#FF168C] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="punk-shadow-blue inline-flex w-full items-center justify-center gap-2 border-2 border-[#080808] bg-[#B5FF00] px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#080808] disabled:opacity-60"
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
    <div className="xerox-noise flex min-h-screen flex-col justify-center bg-[#080808] px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-7 text-center">
          <Link href="/" className="inline-block">
            <ProofLogo size="lg" />
          </Link>
          <div className="mt-4">
            <TapeStrip label="SET NEW PASSWORD" className="rotate-1" />
          </div>
        </div>
        <Suspense fallback={<div className="h-64 animate-pulse border-2 border-white/15 bg-[#0D0D10]" />}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
