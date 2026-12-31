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
    <div className="flex min-h-screen flex-col justify-center bg-[#09090B] px-6 py-12 text-[#FAFAFA]">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-10">
          <Link href="/" className="inline-block">
            <ProofLogo size="md" />
          </Link>
          <h1 className="mt-8 font-display text-3xl font-medium tracking-[-0.025em]">
            Create workspace
          </h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Provision an isolated digital authenticity workspace.
          </p>
        </div>

        <div className="border border-white/[0.1] bg-[#111114] p-7">
          {devVerifyToken || verificationSent ? (
            <div className="space-y-5">
              <div className="flex items-start gap-2.5 border border-emerald-500/35 bg-emerald-500/10 p-4 text-xs text-emerald-100">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <div className="font-medium text-white">Workspace provisioned</div>
                  <p className="mt-1 text-emerald-200/80">
                    {verificationSent
                      ? `A verification email has been sent to ${email}. Check your inbox to verify your account, or enter the forensic console now.`
                      : "Your account is active. Verify your email using the local token below or enter the console immediately."}
                  </p>
                </div>
              </div>
              {devVerifyToken && (
                <div className="border border-white/10 bg-[#09090B] p-3">
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
                    Local Verification Token
                  </div>
                  <div className="mt-1 break-all font-mono text-xs text-[#FAFAFA]">
                    {devVerifyToken}
                  </div>
                </div>
              )}
              <div className="flex flex-col gap-2.5">
                {devVerifyToken && (
                  <Link
                    href={`/auth/verify-email?token=${encodeURIComponent(devVerifyToken)}`}
                    className="border border-white/20 px-4 py-2.5 text-center text-xs font-medium uppercase tracking-[0.14em] text-[#FAFAFA] hover:border-[#FAFAFA]"
                  >
                    Verify Email Now
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="inline-flex items-center justify-center gap-2 border border-[#FAFAFA] bg-[#FAFAFA] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090B]"
                >
                  Continue to Console <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="fullName"
                  className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]"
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
                  className="mt-2 w-full border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder-[#52525B] focus:border-[#FAFAFA] focus:outline-none"
                />
              </div>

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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@organization.com"
                  className="mt-2 w-full border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder-[#52525B] focus:border-[#FAFAFA] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="orgName"
                  className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]"
                >
                  Organization <span className="text-[#71717A]">(optional)</span>
                </label>
                <input
                  id="orgName"
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="Digital Verification Desk"
                  className="mt-2 w-full border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder-[#52525B] focus:border-[#FAFAFA] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]"
                >
                  Password <span className="text-[#71717A]">(min. 10 chars)</span>
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  minLength={10}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Strong passphrase"
                  className="mt-2 w-full border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder-[#52525B] focus:border-[#FAFAFA] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 border border-[#FAFAFA] bg-[#FAFAFA] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#09090B] transition-colors hover:bg-transparent hover:text-[#FAFAFA] disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Creating Workspace...
                  </>
                ) : (
                  <>
                    Create Account <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-white/[0.08] pt-5 text-center text-xs text-[#A1A1AA]">
            Already registered?{" "}
            <Link href="/auth/login" className="font-medium text-[#FAFAFA] underline-offset-4 hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
