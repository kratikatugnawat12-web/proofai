"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";
import { SparkStar, TapeStrip } from "@/components/y2k/ZineGraphics";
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
    <div className="xerox-noise relative flex min-h-screen flex-col justify-center overflow-hidden bg-[#080808] px-4 py-12">
      <div
        aria-hidden="true"
        className="halftone-blue pointer-events-none absolute -left-12 top-0 h-full w-1/3 opacity-25"
      />
      <div className="relative mx-auto w-full max-w-md">
        <div className="mb-7 text-center">
          <Link href="/" className="inline-block">
            <ProofLogo size="lg" />
          </Link>
          <div className="mt-4 flex items-center justify-center gap-2">
            <TapeStrip label="PROVISION ISOLATED LAB WORKSPACE" className="rotate-1" />
            <SparkStar className="h-6 w-6" fill="#FF168C" />
          </div>
        </div>

        <div className="border-2 border-[#F1EEE8] bg-[#0D0D10] p-7 shadow-[8px_8px_0px_#B5FF00]">
          {devVerifyToken || verificationSent ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 border-2 border-[#B5FF00] bg-[#B5FF00]/10 p-4 font-mono text-xs text-[#F1EEE8]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B5FF00]" />
                <div>
                  <div className="font-bold uppercase text-[#B5FF00]">Workspace Provisioned</div>
                  <p className="mt-1 font-sans text-[#D2CEC8]">
                    {verificationSent
                      ? `A verification email has been sent to ${email}. Check your inbox to verify your account, or enter the forensic console now.`
                      : "Your account is active. Verify your email using the local token below or enter the forensic console immediately."}
                  </p>
                </div>
              </div>
              {devVerifyToken && (
                <div className="border-2 border-white/15 bg-[#080808] p-3">
                  <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#FFE600]">
                    Local Verification Token
                  </div>
                  <div className="mt-1 break-all font-mono text-xs text-[#F1EEE8]">{devVerifyToken}</div>
                </div>
              )}
              <div className="flex flex-col gap-2.5">
                {devVerifyToken && (
                  <Link
                    href={`/auth/verify-email?token=${encodeURIComponent(devVerifyToken)}`}
                    className="border-2 border-[#B5FF00] bg-[#B5FF00]/15 px-4 py-2.5 text-center font-mono text-xs font-bold uppercase text-[#B5FF00] hover:bg-[#B5FF00] hover:text-[#080808]"
                  >
                    Verify Email Address Now
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="inline-flex items-center justify-center gap-2 border-2 border-[#080808] bg-[#FF168C] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#080808]"
                >
                  Continue to Console <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 border-2 border-[#E51B32] bg-[#E51B32]/15 p-3 font-mono text-xs text-[#F1EEE8]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E51B32]" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label htmlFor="fullName" className="block font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#FFE600]">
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
                  className="mt-1.5 w-full border-2 border-white/20 bg-[#080808] px-3.5 py-2.5 font-mono text-sm text-[#F1EEE8] placeholder-[#A8A5A2]/50 focus:border-[#B5FF00] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="email" className="block font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#FFE600]">
                  Work Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@organization.com"
                  className="mt-1.5 w-full border-2 border-white/20 bg-[#080808] px-3.5 py-2.5 font-mono text-sm text-[#F1EEE8] placeholder-[#A8A5A2]/50 focus:border-[#B5FF00] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="orgName" className="block font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#FFE600]">
                  Organization / Desk <span className="text-[#A8A5A2]">(optional)</span>
                </label>
                <input
                  id="orgName"
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="Vance Digital Forensics"
                  className="mt-1.5 w-full border-2 border-white/20 bg-[#080808] px-3.5 py-2.5 font-mono text-sm text-[#F1EEE8] placeholder-[#A8A5A2]/50 focus:border-[#B5FF00] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="password" className="block font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#FFE600]">
                  Password <span className="text-[#A8A5A2]">(min. 10 chars)</span>
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  minLength={10}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Strong passphrase"
                  className="mt-1.5 w-full border-2 border-white/20 bg-[#080808] px-3.5 py-2.5 font-mono text-sm text-[#F1EEE8] placeholder-[#A8A5A2]/50 focus:border-[#B5FF00] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="punk-shadow-pink mt-2 inline-flex w-full items-center justify-center gap-2 border-2 border-[#080808] bg-[#B5FF00] px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#080808] disabled:opacity-60"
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

          <div className="mt-6 border-t border-white/15 pt-5 text-center font-mono text-xs text-[#A8A5A2]">
            ALREADY REGISTERED?{" "}
            <Link href="/auth/login" className="font-bold text-[#B5FF00] hover:text-[#FFE600]">
              SIGN IN &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
