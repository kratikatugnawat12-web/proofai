"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { EditorialReveal } from "@/components/editorial/MotionPrimitives";
import { apiFetch, PlanTier } from "@/lib/api";

export default function PricingPage() {
  const [plans, setPlans] = useState<PlanTier[]>([]);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ plans: PlanTier[] }>("/billing/plans")
      .then((res) => setPlans(res.plans))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#050508] text-[#F4F4F8]">
      <Navbar />

      <main className="mx-auto max-w-[1400px] px-5 pb-24 pt-28 sm:px-8 md:pt-36">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#B8FF00]">
              PLANS &amp; CAPACITY
            </div>
            <h1 className="mt-4 font-display text-5xl uppercase leading-[0.9] text-chrome sm:text-7xl">
              BUILT FOR EVERY
              <br />
              INVESTIGATION.
            </h1>
          </div>

          <div className="inline-flex border border-white/15 bg-[#0A0A12] p-1">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                billingCycle === "monthly"
                  ? "bg-white text-[#050508] font-bold"
                  : "text-[#9499AD] hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("annual")}
              className={`px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                billingCycle === "annual"
                  ? "bg-[#B8FF00] text-[#050508] font-bold"
                  : "text-[#9499AD] hover:text-white"
              }`}
            >
              Annual (-18%)
            </button>
          </div>
        </div>

        {loading ? (
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-96 animate-pulse border border-white/10 bg-[#0A0A12]" />
            ))}
          </div>
        ) : (
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan, idx) => {
              const price =
                billingCycle === "annual" ? plan.annual_price_usd : plan.monthly_price_usd;
              return (
                <EditorialReveal
                  key={plan.id}
                  delay={idx * 0.05}
                  className={`flex flex-col justify-between border p-7 ${
                    plan.highlighted
                      ? "border-[#FF1F8F] bg-gradient-to-b from-[#160A1E] to-[#0A0A12] shadow-[0_0_40px_rgba(255,31,143,0.16)]"
                      : "border-white/[0.1] bg-[#0A0A12]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="font-syne text-xl font-extrabold uppercase text-white">
                        {plan.name}
                      </h2>
                      {plan.highlighted && (
                        <span className="border border-[#FF1F8F]/50 bg-[#FF1F8F]/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#FF1F8F]">
                          Popular
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#9499AD]">{plan.tagline}</p>

                    <div className="mt-7 flex items-baseline gap-1.5 border-b border-white/[0.1] pb-6">
                      <span className="font-display text-5xl text-chrome">
                        {price === null ? "CUSTOM" : `$${price}`}
                      </span>
                      {price !== null && (
                        <span className="font-mono text-[11px] uppercase text-[#7A8094]">
                          /mo
                        </span>
                      )}
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 font-mono text-[11px]">
                      <div>
                        <div className="text-[#7A8094]">QUOTA</div>
                        <div className="mt-1 text-white">
                          {plan.monthly_investigation_limit === -1
                            ? "Custom"
                            : `${plan.monthly_investigation_limit}/mo`}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#7A8094]">MAX FILE</div>
                        <div className="mt-1 text-white">{plan.max_upload_mb} MB</div>
                      </div>
                    </div>

                    <ul className="mt-6 space-y-2.5 text-xs text-[#D0D4E2]">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B8FF00]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={plan.id === "ENTERPRISE" ? "/security" : "/auth/register"}
                    className={`mt-8 inline-flex items-center justify-center gap-2 px-4 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.16em] transition-all ${
                      plan.highlighted
                        ? "chrome-btn"
                        : "border border-white/20 text-white hover:border-[#FF1F8F]"
                    }`}
                  >
                    {plan.id === "FREE"
                      ? "Start Free"
                      : plan.id === "ENTERPRISE"
                      ? "Security Details"
                      : `Choose ${plan.name}`}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </EditorialReveal>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
