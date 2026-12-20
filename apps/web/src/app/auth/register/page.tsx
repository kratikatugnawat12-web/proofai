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
    <div className="flex min-h-screen flex-col justify-center bg-[#07090D] px-4 py-12 forensic-grid-bg obsidian-radial">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block">
            <ProofLogo size="lg" />
          </Link>
          <p className="mt-3 text-sm text-[#98A2B3]">
            Provision your isolated forensic intelligence workspace
          </p>
        </div>

        <div className="surface-panel rounded-xl p-7 shadow-2xl">
          {devVerifyToken ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <div className="font-semibold text-white">Workspace Provisioned</div>
                  <p className="mt-1 text-emerald-200/90">
                    Your account is active. You can verify your email immediately using the local
                    verification token below or proceed straight to the dashboard.
                  </p>
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#080B10] p-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#667085]">
                  Local Verification Token
                </div>
                <div className="mt-1 break-all font-mono text-xs text-[#CBD5E1]">{devVerifyToken}</div>
              </div>
              <div className="flex flex-col gap-2">
                <Link
                  href={`/auth/verify-email?token=${encodeURIComponent(devVerifyToken)}`}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25"
                >
                  Verify Email Address Now
                </Link>
                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#7C6BFF] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#6B58F5]"
                >
                  Continue to Dashboard <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label htmlFor="fullName" className="block text-xs font-medium text-[#CBD5E1]">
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
                  className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3.5 py-2.5 text-sm text-white placeholder-[#667085] focus:border-[#7C6BFF] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-medium text-[#CBD5E1]">
                  Work Email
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

              <div>
                <label htmlFor="orgName" className="block text-xs font-medium text-[#CBD5E1]">
                  Organization / Newsroom / Team{" "}
                  <span className="text-[#667085]">(optional)</span>
                </label>
                <input
                  id="orgName"
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="Vance Digital Forensics"
                  className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3.5 py-2.5 text-sm text-white placeholder-[#667085] focus:border-[#7C6BFF] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-medium text-[#CBD5E1]">
                  Password <span className="text-[#667085]">(min. 10 characters)</span>
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  minLength={10}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Use a strong passphrase"
                  className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3.5 py-2.5 text-sm text-white placeholder-[#667085] focus:border-[#7C6BFF] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#7C6BFF] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#6B58F5] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Creating Workspace...
                  </>
                ) : (
                  <>
                    Create Analyst Account <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-white/[0.07] pt-5 text-center text-xs text-[#98A2B3]">
            Already have an account?{" "}
            <Link href="/auth/login" className="font-medium text-[#7C6BFF] hover:text-[#A396FF]">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
