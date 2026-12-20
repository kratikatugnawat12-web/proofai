"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Info } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { SparkStar, TapeStrip } from "@/components/y2k/ZineGraphics";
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
    <div className="min-h-screen bg-[#080808] text-[#F1EEE8]">
      <Navbar />

      <main className="xerox-noise mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <TapeStrip label="05 // CONFIGURABLE SAAS TIERS" className="-rotate-1" />
              <SparkStar className="h-7 w-7" fill="#B5FF00" />
            </div>
            <h1 className="mt-5 font-display text-5xl uppercase leading-[0.9] text-[#F1EEE8] text-misregister sm:text-7xl">
              PREDICTABLE CAPACITY FOR DIGITAL FORENSICS.
            </h1>
            <p className="mt-4 text-sm text-[#D2CEC8] sm:text-base">
              Served directly from the live backend plan registry (`/api/v1/billing/plans`). Every
              tier includes real deterministic forensics, C2PA inspection, and hashed PDF reports.
            </p>
          </div>

          <div className="inline-flex border-2 border-[#F1EEE8] bg-[#080808] p-1 shadow-[4px_4px_0px_#FF168C]">
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
              className={`px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] transition-colors ${
                billingCycle === "monthly"
                  ? "bg-[#B5FF00] text-[#080808]"
                  : "text-[#F1EEE8] hover:text-[#FFE600]"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("annual")}
              className={`px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] transition-colors ${
                billingCycle === "annual"
                  ? "bg-[#B5FF00] text-[#080808]"
                  : "text-[#F1EEE8] hover:text-[#FFE600]"
              }`}
            >
              Annual (-18%)
            </button>
          </div>
        </div>

        {loading ? (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-96 animate-pulse border-2 border-white/15 bg-[#101014]" />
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
                  className={`flex flex-col justify-between border-2 p-6 ${
                    plan.highlighted
                      ? "border-[#080808] bg-[#FFE600] text-[#080808] shadow-[8px_8px_0px_#FF168C]"
                      : "border-[#F1EEE8]/30 bg-[#0E0E11] text-[#F1EEE8] shadow-[6px_6px_0px_#142DFF]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-3xl uppercase tracking-wide">{plan.name}</h2>
                      {plan.highlighted && (
                        <span className="border-2 border-[#080808] bg-[#FF168C] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#080808]">
                          POPULAR
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed ${
                        plan.highlighted ? "text-[#080808]/80" : "text-[#A8A5A2]"
                      }`}
                    >
                      {plan.tagline}
                    </p>

                    <div className="mt-6 flex items-baseline gap-1">
                      <span className="font-display text-5xl">
                        {price === null ? "CUSTOM" : `$${price}`}
                      </span>
                      {price !== null && (
                        <span className="font-mono text-[11px] uppercase opacity-75">
                          /MO{billingCycle === "annual" && price > 0 ? " ANNUAL" : ""}
                        </span>
                      )}
                    </div>

                    <div
                      className={`mt-5 grid grid-cols-2 gap-2 border-2 p-3 font-mono text-[11px] ${
                        plan.highlighted
                          ? "border-[#080808] bg-[#F1EEE8] text-[#080808]"
                          : "border-white/15 bg-[#080808] text-[#F1EEE8]"
                      }`}
                    >
                      <div>
                        <div className="opacity-65">QUOTA</div>
                        <div className="mt-0.5 font-bold">
                          {plan.monthly_investigation_limit === -1
                            ? "CUSTOM"
                            : `${plan.monthly_investigation_limit}/MO`}
                        </div>
                      </div>
                      <div>
                        <div className="opacity-65">MAX FILE</div>
                        <div className="mt-0.5 font-bold">{plan.max_upload_mb} MB</div>
                      </div>
                    </div>

                    <ul className="mt-6 space-y-2.5 text-xs">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle2
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                              plan.highlighted ? "text-[#080808]" : "text-[#B5FF00]"
                            }`}
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={plan.id === "ENTERPRISE" ? "/security" : "/auth/register"}
                    className={`mt-8 inline-flex items-center justify-center gap-1.5 border-2 border-[#080808] px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] transition-colors ${
                      plan.highlighted
                        ? "bg-[#080808] text-[#FFE600] hover:bg-[#FF168C] hover:text-[#080808]"
                        : "bg-[#B5FF00] text-[#080808] hover:bg-[#FF168C]"
                    }`}
                  >
                    {plan.id === "FREE"
                      ? "Create Free Account"
                      : plan.id === "ENTERPRISE"
                      ? "Enterprise Specs"
                      : `Start ${plan.name}`}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-10 flex items-start gap-3 border-2 border-[#B5FF00] bg-[#0D1009] p-5 font-mono text-xs text-[#F1EEE8]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B5FF00]" />
          <p>
            Stripe live checkout activates automatically when{" "}
            <span className="bg-[#FFE600] px-1 text-[#080808]">STRIPE_SECRET_KEY</span> and{" "}
            <span className="bg-[#FFE600] px-1 text-[#080808]">STRIPE_PRICE_*</span> are configured.
            PROOFAI never simulates fake billing transactions.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
