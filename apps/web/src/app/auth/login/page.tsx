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
    <div className="flex min-h-screen flex-col justify-center bg-[#09090B] px-6 py-12 text-[#FAFAFA]">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-10">
          <Link href="/" className="inline-block">
            <ProofLogo size="md" />
          </Link>
          <h1 className="mt-8 font-display text-3xl font-medium tracking-[-0.025em]">
            Sign in to PROOFAI
          </h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Access your forensic investigation workspace.
          </p>
        </div>

        <div className="border border-white/[0.1] bg-[#111114] p-7">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-start gap-2.5 border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]"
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
                className="mt-2 w-full border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder-[#52525B] focus:border-[#FAFAFA] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]"
                >
                  Password
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#71717A] hover:text-[#FAFAFA]"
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
                className="mt-2 w-full border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder-[#52525B] focus:border-[#FAFAFA] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 border border-[#FAFAFA] bg-[#FAFAFA] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090B] transition-colors hover:bg-transparent hover:text-[#FAFAFA] disabled:opacity-50"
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

          <div className="mt-6 border-t border-white/[0.08] pt-5 text-center text-xs text-[#A1A1AA]">
            New to PROOFAI?{" "}
            <Link href="/auth/register" className="font-medium text-[#FAFAFA] underline-offset-4 hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
