"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";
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
    <div className="analog-noise relative flex min-h-screen flex-col justify-center overflow-hidden bg-[#050508] px-6 py-12 text-[#F4F4F8]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/4 h-80 w-80 rounded-full bg-[#FF1F8F]/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-1/4 h-80 w-80 rounded-full bg-[#2563FF]/20 blur-[120px]"
      />

      <div className="relative mx-auto w-full max-w-md">
        <div className="mb-9">
          <Link href="/" className="inline-block">
            <ProofLogo size="md" />
          </Link>
          <h1 className="mt-7 font-display text-5xl uppercase leading-none text-chrome">
            SIGN IN
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-[0.16em] text-[#9499AD]">
            Access your investigation studio
          </p>
        </div>

        <div className="chrome-surface bg-[#0A0A12]/90 p-7 backdrop-blur-md">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-start gap-2.5 border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#B4B9CC]"
              >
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
                className="mt-2 w-full border border-white/15 bg-[#050508] px-3.5 py-2.5 text-sm text-white placeholder-[#5B6075] focus:border-[#FF1F8F] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#B4B9CC]"
                >
                  Password
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FF1F8F] hover:underline"
                >
                  Forgot?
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
                className="mt-2 w-full border border-white/15 bg-[#050508] px-3.5 py-2.5 text-sm text-white placeholder-[#5B6075] focus:border-[#FF1F8F] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="chrome-btn inline-flex w-full items-center justify-center gap-2 px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.18em] disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Authenticating...
                </>
              ) : (
                <>
                  Sign In <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-white/[0.08] pt-5 text-center font-mono text-xs text-[#9499AD]">
            New to PROOFAI?{" "}
            <Link href="/auth/register" className="text-[#B8FF00] hover:underline">
              Create Workspace →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
