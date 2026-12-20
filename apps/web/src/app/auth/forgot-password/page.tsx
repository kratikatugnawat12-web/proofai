"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";
import { TapeStrip } from "@/components/y2k/ZineGraphics";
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
    <div className="xerox-noise flex min-h-screen flex-col justify-center bg-[#080808] px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-7 text-center">
          <Link href="/" className="inline-block">
            <ProofLogo size="lg" />
          </Link>
          <div className="mt-4">
            <TapeStrip label="CREDENTIAL RECOVERY" className="-rotate-1" />
          </div>
        </div>

        <div className="border-2 border-[#F1EEE8] bg-[#0D0D10] p-7 shadow-[8px_8px_0px_#142DFF]">
          {result ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 border-2 border-[#B5FF00] bg-[#B5FF00]/10 p-4 text-xs text-[#F1EEE8]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B5FF00]" />
                <span>{result.message}</span>
              </div>
              {result.dev_reset_token && (
                <div className="space-y-2 border-2 border-white/15 bg-[#080808] p-3">
                  <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#FFE600]">
                    Development Reset Token
                  </div>
                  <div className="break-all font-mono text-xs text-[#F1EEE8]">
                    {result.dev_reset_token}
                  </div>
                  <Link
                    href={`/auth/reset-password?token=${encodeURIComponent(result.dev_reset_token)}`}
                    className="mt-2 inline-block font-mono text-xs font-bold uppercase text-[#FF168C] hover:text-[#FFE600]"
                  >
                    Open Reset Form &rarr;
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="border-2 border-[#E51B32] bg-[#E51B32]/15 p-3 font-mono text-xs text-[#F1EEE8]">
                  {error}
                </div>
              )}
              <div>
                <label htmlFor="email" className="block font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#FFE600]">
                  Account Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@organization.com"
                  className="mt-1.5 w-full border-2 border-white/20 bg-[#080808] px-3.5 py-2.5 font-mono text-sm text-[#F1EEE8] placeholder-[#A8A5A2]/50 focus:border-[#FF168C] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="punk-shadow-pink inline-flex w-full items-center justify-center gap-2 border-2 border-[#080808] bg-[#FFE600] px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#080808] disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                Send Reset Instructions
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-white/15 pt-4 text-center font-mono text-xs">
            <Link href="/auth/login" className="text-[#B5FF00] hover:text-[#FF168C]">
              RETURN TO SIGN IN &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
