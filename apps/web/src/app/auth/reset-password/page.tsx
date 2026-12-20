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
    <div className="surface-panel rounded-xl p-7">
      {done ? (
        <div className="space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-400" />
          <h2 className="text-base font-semibold text-white">Password Updated</h2>
          <p className="text-xs text-[#98A2B3]">
            All prior sessions were revoked for security. Sign in with your new password.
          </p>
          <Link
            href="/auth/login"
            className="inline-block rounded-md bg-[#7C6BFF] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#6B58F5]"
          >
            Go to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-[#CBD5E1]">Reset Token</label>
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste reset token"
              className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3.5 py-2.5 font-mono text-xs text-white focus:border-[#7C6BFF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#CBD5E1]">
              New Password (min. 10 characters)
            </label>
            <input
              type="password"
              required
              minLength={10}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3.5 py-2.5 text-sm text-white focus:border-[#7C6BFF] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#7C6BFF] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#6B58F5] disabled:opacity-60"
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
    <div className="flex min-h-screen flex-col justify-center bg-[#07090D] px-4 py-12 forensic-grid-bg">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block">
            <ProofLogo size="lg" />
          </Link>
          <p className="mt-3 text-sm text-[#98A2B3]">Set a new account password</p>
        </div>
        <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-[#0D1017]" />}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
