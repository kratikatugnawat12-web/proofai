"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Info } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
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
    <div className="min-h-screen bg-[#07090D] text-[#EEF1F7]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C6BFF]">
              Configurable SaaS Tiers
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Predictable capacity for digital forensics.
            </h1>
            <p className="mt-4 text-base text-[#98A2B3]">
              Every tier includes real deterministic forensics, C2PA inspection, and hashed PDF
              reporting. Pricing configuration is served directly from the backend plan registry.
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-white/10 bg-[#0D1017] p-1">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                billingCycle === "monthly"
                  ? "bg-[#7C6BFF] text-white"
                  : "text-[#98A2B3] hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("annual")}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
                billingCycle === "annual"
                  ? "bg-[#7C6BFF] text-white"
                  : "text-[#98A2B3] hover:text-white"
              }`}
            >
              Annual (Save ~18%)
            </button>
          </div>
        </div>

        {loading ? (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-96 animate-pulse rounded-xl border border-white/[0.06] bg-[#0D1017]" />
            ))}
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan) => {
              const price =
                billingCycle === "annual" ? plan.annual_price_usd : plan.monthly_price_usd;
              return (
                <div
                  key={plan.id}
                  className={`flex flex-col justify-between rounded-xl border p-6 ${
                    plan.highlighted
                      ? "border-[#7C6BFF]/55 bg-[#101422] shadow-[0_0_40px_rgba(124,107,255,0.12)]"
                      : "border-white/[0.08] bg-[#0D1017]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-lg font-semibold text-white">{plan.name}</h2>
                      {plan.highlighted && (
                        <span className="rounded bg-[#7C6BFF]/20 px-2 py-0.5 font-mono text-[10px] uppercase text-[#C4BAFF]">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#98A2B3]">{plan.tagline}</p>

                    <div className="mt-6 flex items-baseline gap-1">
                      <span className="text-4xl font-semibold tracking-tight text-white">
                        {price === null ? "Custom" : `$${price}`}
                      </span>
                      {price !== null && (
                        <span className="text-xs text-[#667085]">
                          /month{billingCycle === "annual" && price > 0 ? " billed annually" : ""}
                        </span>
                      )}
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-2 rounded-lg border border-white/[0.06] bg-[#080B10] p-3 font-mono text-[11px]">
                      <div>
                        <div className="text-[#667085]">Quota</div>
                        <div className="mt-0.5 text-white">
                          {plan.monthly_investigation_limit === -1
                            ? "Custom"
                            : `${plan.monthly_investigation_limit}/mo`}
                        </div>
                      </div>
                      <div>
                        <div className="text-[#667085]">Max Upload</div>
                        <div className="mt-0.5 text-white">{plan.max_upload_mb} MB</div>
                      </div>
                    </div>

                    <ul className="mt-6 space-y-2.5 text-xs text-[#CBD5E1]">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7C6BFF]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={plan.id === "ENTERPRISE" ? "/security" : "/auth/register"}
                    className={`mt-8 inline-flex items-center justify-center gap-1.5 rounded-md px-4 py-2.5 text-xs font-medium transition-colors ${
                      plan.highlighted
                        ? "bg-[#7C6BFF] text-white hover:bg-[#6B58F5]"
                        : "border border-white/12 bg-white/[0.03] text-white hover:bg-white/[0.07]"
                    }`}
                  >
                    {plan.id === "FREE"
                      ? "Create Free Account"
                      : plan.id === "ENTERPRISE"
                      ? "Enterprise Deployment Specs"
                      : `Start with ${plan.name}`}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-10 flex items-start gap-3 rounded-xl border border-white/[0.07] bg-[#0C0F16] p-5 text-xs text-[#98A2B3]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" />
          <p>
            Stripe live checkout activates automatically when <span className="font-mono text-white">STRIPE_SECRET_KEY</span>{" "}
            and <span className="font-mono text-white">STRIPE_PRICE_*</span> environment variables are provisioned.
            PROOFAI never simulates fake billing transactions.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
