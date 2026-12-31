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
    <div className="border border-white/[0.1] bg-[#111114] p-7">
      {done ? (
        <div className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
          <h2 className="font-display text-2xl font-medium text-[#FAFAFA]">Password updated</h2>
          <p className="text-xs text-[#A1A1AA]">
            All prior sessions were revoked for security. Sign in with your new password.
          </p>
          <Link
            href="/auth/login"
            className="inline-block border border-[#FAFAFA] bg-[#FAFAFA] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#09090B]"
          >
            Go to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-200">
              {error}
            </div>
          )}
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
              Reset Token
            </label>
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste reset token"
              className="mt-2 w-full border border-white/15 bg-[#09090B] px-3.5 py-2.5 font-mono text-xs text-[#FAFAFA] focus:border-[#FAFAFA] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
              New Password (min. 10 chars)
            </label>
            <input
              type="password"
              required
              minLength={10}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-2 w-full border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-[#FAFAFA] focus:border-[#FAFAFA] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 border border-[#FAFAFA] bg-[#FAFAFA] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090B] transition-colors hover:bg-transparent hover:text-[#FAFAFA] disabled:opacity-50"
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
    <div className="flex min-h-screen flex-col justify-center bg-[#09090B] px-6 py-12 text-[#FAFAFA]">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-10">
          <Link href="/" className="inline-block">
            <ProofLogo size="md" />
          </Link>
          <h1 className="mt-8 font-display text-3xl font-medium tracking-[-0.025em]">
            Set new password
          </h1>
        </div>
        <Suspense fallback={<div className="h-64 animate-pulse border border-white/10 bg-[#111114]" />}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
