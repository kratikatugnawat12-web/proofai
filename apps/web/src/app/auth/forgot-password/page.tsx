"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";
import { apiFetch, ApiError } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ message: string; dev_reset_token?: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string; dev_reset_token?: string }>(
        "/auth/forgot-password",
        {
          method: "POST",
          body: JSON.stringify({ email }),
        }
      );
      setResult(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not process request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#07090D] px-4 py-12 forensic-grid-bg">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block">
            <ProofLogo size="lg" />
          </Link>
          <p className="mt-3 text-sm text-[#98A2B3]">Reset your PROOFAI account password</p>
        </div>

        <div className="surface-panel rounded-xl p-7">
          {result ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{result.message}</span>
              </div>
              {result.dev_reset_token && (
                <div className="space-y-2 rounded-lg border border-white/10 bg-[#080B10] p-3">
                  <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#667085]">
                    Development Reset Token
                  </div>
                  <div className="break-all font-mono text-xs text-[#CBD5E1]">
                    {result.dev_reset_token}
                  </div>
                  <Link
                    href={`/auth/reset-password?token=${encodeURIComponent(result.dev_reset_token)}`}
                    className="mt-2 inline-block text-xs font-medium text-[#7C6BFF] hover:text-[#A396FF]"
                  >
                    Open Reset Password Form &rarr;
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
                  {error}
                </div>
              )}
              <div>
                <label htmlFor="email" className="block text-xs font-medium text-[#CBD5E1]">
                  Account Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@organization.com"
                  className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3.5 py-2.5 text-sm text-white placeholder-[#667085] focus:border-[#7C6BFF] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#7C6BFF] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#6B58F5] disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                Send Reset Instructions
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-white/[0.07] pt-4 text-center text-xs text-[#98A2B3]">
            <Link href="/auth/login" className="text-[#7C6BFF] hover:text-[#A396FF]">
              Return to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
