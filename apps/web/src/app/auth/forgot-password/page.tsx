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
    <div className="flex min-h-screen flex-col justify-center bg-[#09090B] px-6 py-12 text-[#FAFAFA]">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-10">
          <Link href="/" className="inline-block">
            <ProofLogo size="md" />
          </Link>
          <h1 className="mt-8 font-display text-3xl font-medium tracking-[-0.025em]">
            Reset password
          </h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Enter your account email to receive recovery instructions.
          </p>
        </div>

        <div className="border border-white/[0.1] bg-[#111114] p-7">
          {result ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 border border-emerald-500/35 bg-emerald-500/10 p-4 text-xs text-emerald-100">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{result.message}</span>
              </div>
              {result.dev_reset_token && (
                <div className="space-y-2 border border-white/10 bg-[#09090B] p-3">
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
                    Development Reset Token
                  </div>
                  <div className="break-all font-mono text-xs text-[#FAFAFA]">
                    {result.dev_reset_token}
                  </div>
                  <Link
                    href={`/auth/reset-password?token=${encodeURIComponent(result.dev_reset_token)}`}
                    className="mt-2 inline-block font-mono text-xs uppercase text-[#3B82F6] hover:underline"
                  >
                    Open Reset Form &rarr;
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-200">
                  {error}
                </div>
              )}
              <div>
                <label
                  htmlFor="email"
                  className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]"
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
                  className="mt-2 w-full border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder-[#52525B] focus:border-[#FAFAFA] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 border border-[#FAFAFA] bg-[#FAFAFA] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090B] transition-colors hover:bg-transparent hover:text-[#FAFAFA] disabled:opacity-50"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                Send Reset Instructions
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-white/[0.08] pt-5 text-center text-xs text-[#A1A1AA]">
            <Link href="/auth/login" className="hover:text-[#FAFAFA]">
              Return to sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
