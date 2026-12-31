"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";
import { apiFetch, ApiError, AuthMeResponse } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function RegisterPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [orgName, setOrgName] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devVerifyToken, setDevVerifyToken] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<AuthMeResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName,
          email,
          organization_name: orgName || undefined,
          password,
        }),
      });
      setSession(res);
      if (res.dev_email_verification_token) {
        setDevVerifyToken(res.dev_email_verification_token);
        setVerificationSent(Boolean(res.verification_email_sent));
      } else if (res.verification_email_sent) {
        setVerificationSent(true);
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="analog-noise relative flex min-h-screen flex-col justify-center overflow-hidden bg-[#050508] px-6 py-12 text-[#F4F4F8]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-[#8B5CF6]/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-1/4 h-80 w-80 rounded-full bg-[#FF1F8F]/20 blur-[120px]"
      />

      <div className="relative mx-auto w-full max-w-md">
        <div className="mb-9">
          <Link href="/" className="inline-block">
            <ProofLogo size="md" />
          </Link>
          <h1 className="mt-7 font-display text-5xl uppercase leading-none text-chrome">
            CREATE WORKSPACE
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-[0.16em] text-[#9499AD]">
            Start investigating digital authenticity
          </p>
        </div>

        <div className="chrome-surface bg-[#0A0A12]/90 p-7 backdrop-blur-md">
          {devVerifyToken || verificationSent ? (
            <div className="space-y-5">
              <div className="flex items-start gap-2.5 border border-[#B8FF00]/40 bg-[#B8FF00]/10 p-4 text-xs text-white">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B8FF00]" />
                <div>
                  <div className="font-mono font-bold uppercase text-[#B8FF00]">
                    Workspace Provisioned
                  </div>
                  <p className="mt-1 text-[#D0D4E2]">
                    {verificationSent
                      ? `A verification email has been sent to ${email}. Check your inbox to verify your account, or enter the console now.`
                      : "Your account is active. Verify your email using the token below or enter the console immediately."}
                  </p>
                </div>
              </div>
              {devVerifyToken && (
                <div className="border border-white/15 bg-[#050508] p-3">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9499AD]">
                    Verification Token
                  </div>
                  <div className="mt-1 break-all font-mono text-xs text-white">
                    {devVerifyToken}
                  </div>
                </div>
              )}
              <div className="flex flex-col gap-2.5">
                {devVerifyToken && (
                  <Link
                    href={`/auth/verify-email?token=${encodeURIComponent(devVerifyToken)}`}
                    className="border border-white/20 px-4 py-2.5 text-center font-mono text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-[#FF1F8F]"
                  >
                    Verify Email Now
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="chrome-btn inline-flex items-center justify-center gap-2 px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.18em]"
                >
                  Enter Console <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="fullName"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#B4B9CC]"
                >
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Elena Vance"
                  className="mt-2 w-full border border-white/15 bg-[#050508] px-3.5 py-2.5 text-sm text-white placeholder-[#5B6075] focus:border-[#FF1F8F] focus:outline-none"
                />
              </div>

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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@organization.com"
                  className="mt-2 w-full border border-white/15 bg-[#050508] px-3.5 py-2.5 text-sm text-white placeholder-[#5B6075] focus:border-[#FF1F8F] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="orgName"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#B4B9CC]"
                >
                  Organization <span className="text-[#6E7385]">(optional)</span>
                </label>
                <input
                  id="orgName"
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="Digital Verification Lab"
                  className="mt-2 w-full border border-white/15 bg-[#050508] px-3.5 py-2.5 text-sm text-white placeholder-[#5B6075] focus:border-[#FF1F8F] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#B4B9CC]"
                >
                  Password <span className="text-[#6E7385]">(min. 10 chars)</span>
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  minLength={10}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Strong passphrase"
                  className="mt-2 w-full border border-white/15 bg-[#050508] px-3.5 py-2.5 text-sm text-white placeholder-[#5B6075] focus:border-[#FF1F8F] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="chrome-btn mt-2 inline-flex w-full items-center justify-center gap-2 px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.18em] disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Provisioning...
                  </>
                ) : (
                  <>
                    Create Account <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-white/[0.08] pt-5 text-center font-mono text-xs text-[#9499AD]">
            Already registered?{" "}
            <Link href="/auth/login" className="text-[#FF1F8F] hover:underline">
              Sign In →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
