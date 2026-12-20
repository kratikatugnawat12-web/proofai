"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2, Lock } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";
import { SparkStar, TapeStrip } from "@/components/y2k/ZineGraphics";
import { apiFetch, ApiError, AuthMeResponse } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<AuthMeResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setSession(res);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="xerox-noise relative flex min-h-screen flex-col justify-center overflow-hidden bg-[#080808] px-4 py-12">
      <div
        aria-hidden="true"
        className="halftone-pink pointer-events-none absolute -right-12 top-0 h-full w-1/3 opacity-20"
      />
      <div className="relative mx-auto w-full max-w-md">
        <div className="mb-7 text-center">
          <Link href="/" className="inline-block">
            <ProofLogo size="lg" />
          </Link>
          <div className="mt-4 flex items-center justify-center gap-2">
            <TapeStrip label="ANALYST ACCESS // LAB LOGIN" className="-rotate-1" />
            <SparkStar className="h-6 w-6" fill="#FFE600" />
          </div>
        </div>

        <div className="border-2 border-[#F1EEE8] bg-[#0D0D10] p-7 shadow-[8px_8px_0px_#FF168C]">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2.5 border-2 border-[#E51B32] bg-[#E51B32]/15 p-3 font-mono text-xs text-[#F1EEE8]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E51B32]" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#B5FF00]">
                Work Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="analyst@organization.com"
                className="mt-1.5 w-full border-2 border-white/20 bg-[#080808] px-3.5 py-2.5 font-mono text-sm text-[#F1EEE8] placeholder-[#A8A5A2]/50 focus:border-[#FF168C] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#B5FF00]">
                  Password
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="font-mono text-[11px] uppercase text-[#FFE600] hover:text-[#FF168C]"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="mt-1.5 w-full border-2 border-white/20 bg-[#080808] px-3.5 py-2.5 font-mono text-sm text-[#F1EEE8] placeholder-[#A8A5A2]/50 focus:border-[#FF168C] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="punk-shadow-blue mt-2 inline-flex w-full items-center justify-center gap-2 border-2 border-[#080808] bg-[#B5FF00] px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#080808] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Authenticating...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" /> Sign In <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-white/15 pt-5 text-center font-mono text-xs text-[#A8A5A2]">
            NEW TO PROOFAI?{" "}
            <Link href="/auth/register" className="font-bold text-[#FF168C] hover:text-[#FFE600]">
              CREATE ANALYST WORKSPACE &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
