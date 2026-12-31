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
    <div className="analog-noise flex min-h-screen flex-col justify-center bg-[#050508] px-6 py-12 text-[#F4F4F8]">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-9">
          <Link href="/" className="inline-block">
            <ProofLogo size="md" />
          </Link>
          <h1 className="mt-7 font-display text-5xl uppercase leading-none text-chrome">
            RESET PASSWORD
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-[0.16em] text-[#9499AD]">
            Recover account credentials
          </p>
        </div>

        <div className="chrome-surface bg-[#0A0A12]/90 p-7">
          {result ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 border border-[#B8FF00]/40 bg-[#B8FF00]/10 p-4 text-xs text-white">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B8FF00]" />
                <span>{result.message}</span>
              </div>
              {result.dev_reset_token && (
                <div className="space-y-2 border border-white/15 bg-[#050508] p-3">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9499AD]">
                    Reset Token
                  </div>
                  <div className="break-all font-mono text-xs text-white">
                    {result.dev_reset_token}
                  </div>
                  <Link
                    href={`/auth/reset-password?token=${encodeURIComponent(result.dev_reset_token)}`}
                    className="mt-2 inline-block font-mono text-xs uppercase text-[#FF1F8F] hover:underline"
                  >
                    Open Reset Form →
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                  {error}
                </div>
              )}
              <div>
                <label
                  htmlFor="email"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#B4B9CC]"
                >
                  Account Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@organization.com"
                  className="mt-2 w-full border border-white/15 bg-[#050508] px-3.5 py-2.5 text-sm text-white placeholder-[#5B6075] focus:border-[#FF1F8F] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="chrome-btn inline-flex w-full items-center justify-center gap-2 px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.18em] disabled:opacity-50"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                Send Reset Instructions
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-white/[0.08] pt-5 text-center font-mono text-xs text-[#9499AD]">
            <Link href="/auth/login" className="hover:text-white">
              Return to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
