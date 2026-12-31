"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { EditorialReveal, HeadlineMask } from "@/components/editorial/MotionPrimitives";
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
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar theme="dark" />

      <main className="mx-auto max-w-[1360px] px-6 py-20 sm:px-10 md:py-28">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#71717A]">
              Configurable Plans
            </div>
            <h1 className="mt-4 font-display text-4xl font-medium leading-[1.02] tracking-[-0.03em] sm:text-6xl">
              <HeadlineMask>Transparent capacity for forensic teams.</HeadlineMask>
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              Served directly from the backend plan registry. Every tier includes real deterministic
              forensics, C2PA inspection, and hashed PDF exports.
            </p>
          </div>

          <div className="inline-flex border border-white/15 bg-[#111114] p-1">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                billingCycle === "monthly"
                  ? "bg-[#FAFAFA] text-[#09090B]"
                  : "text-[#A1A1AA] hover:text-[#FAFAFA]"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("annual")}
              className={`px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                billingCycle === "annual"
                  ? "bg-[#FAFAFA] text-[#09090B]"
                  : "text-[#A1A1AA] hover:text-[#FAFAFA]"
              }`}
            >
              Annual (-18%)
            </button>
          </div>
        </div>

        {loading ? (
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-96 animate-pulse border border-white/[0.08] bg-[#111114]" />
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
                      ? "border-[#FAFAFA] bg-[#121216]"
                      : "border-white/[0.08] bg-[#0D0D10]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-xl font-medium text-[#FAFAFA]">
                        {plan.name}
                      </h2>
                      {plan.highlighted && (
                        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#3B82F6]">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">{plan.tagline}</p>

                    <div className="mt-7 flex items-baseline gap-1.5 border-b border-white/[0.08] pb-6">
                      <span className="font-display text-4xl font-medium tracking-[-0.03em]">
                        {price === null ? "Custom" : `$${price}`}
                      </span>
                      {price !== null && (
                        <span className="font-mono text-[11px] uppercase text-[#71717A]">
                          /mo{billingCycle === "annual" && price > 0 ? " billed annually" : ""}
                        </span>
                      )}
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 font-mono text-[11px]">
                      <div>
                        <div className="text-[#71717A]">QUOTA</div>
                        <div className="mt-1 text-[#FAFAFA]">
                          {plan.monthly_investigation_limit === -1
                            ? "Custom"
                            : `${plan.monthly_investigation_limit}/mo`}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#71717A]">MAX FILE</div>
                        <div className="mt-1 text-[#FAFAFA]">{plan.max_upload_mb} MB</div>
                      </div>
                    </div>

                    <ul className="mt-6 space-y-2.5 text-xs text-[#D4D4D8]">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#71717A]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={plan.id === "ENTERPRISE" ? "/security" : "/auth/register"}
                    className={`mt-8 inline-flex items-center justify-center gap-2 border px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                      plan.highlighted
                        ? "border-[#FAFAFA] bg-[#FAFAFA] text-[#09090B] hover:bg-transparent hover:text-[#FAFAFA]"
                        : "border-white/20 text-[#FAFAFA] hover:border-[#FAFAFA]"
                    }`}
                  >
                    {plan.id === "FREE"
                      ? "Start Free"
                      : plan.id === "ENTERPRISE"
                      ? "Security Specs"
                      : `Choose ${plan.name}`}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </EditorialReveal>
              );
            })}
          </div>
        )}
      </main>

      <Footer theme="dark" />
    </div>
  );
}
