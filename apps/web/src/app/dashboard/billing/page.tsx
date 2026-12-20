"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, CreditCard, Loader2 } from "lucide-react";
import { apiFetch, ApiError, formatBytes, PlanTier } from "@/lib/api";

interface BillingSubscriptionResponse {
  subscription: {
    plan_tier: string;
    plan_name: string;
    status: string;
    provider: string;
    monthly_investigation_limit: number;
    max_upload_mb: number;
    retention_days: number;
  };
  usage: {
    period_month: string;
    investigations_count: number;
    bytes_ingested: number;
  };
  payment_provider_configured: boolean;
  available_plans: PlanTier[];
}

export default function BillingPage() {
  const [data, setData] = useState<BillingSubscriptionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyTier, setBusyTier] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "error" | "info"; text: string } | null>(null);

  useEffect(() => {
    apiFetch<BillingSubscriptionResponse>("/billing/subscription")
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function handleCheckout(planTier: string) {
    setNotice(null);
    setBusyTier(planTier);
    try {
      const res = await apiFetch<{ checkout_url?: string; message?: string }>(
        "/billing/checkout",
        {
          method: "POST",
          body: JSON.stringify({ plan_tier: planTier }),
        }
      );
      if (res.checkout_url) {
        window.location.href = res.checkout_url;
      } else if (res.message) {
        setNotice({ type: "info", text: res.message });
      }
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof ApiError ? err.message : "Could not initiate billing checkout.",
      });
    } finally {
      setBusyTier(null);
    }
  }

  if (loading || !data) {
    return (
      <div className="py-12 text-center">
        <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#7C6BFF]" />
      </div>
    );
  }

  const limit = data.subscription.monthly_investigation_limit;
  const pct =
    limit === -1 ? 0 : Math.min(100, Math.round((data.usage.investigations_count / Math.max(limit, 1)) * 100));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Usage &amp; Billing</h1>
        <p className="mt-1 text-sm text-[#98A2B3]">
          Monitor real monthly forensic quota consumption, storage ingestion, and commercial plan tiers.
        </p>
      </div>

      {notice && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border p-4 text-xs ${
            notice.type === "error"
              ? "border-amber-500/35 bg-amber-500/10 text-amber-100"
              : "border-blue-500/35 bg-blue-500/10 text-blue-100"
          }`}
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{notice.text}</span>
        </div>
      )}

      {/* Current Subscription & Usage */}
      <div className="surface-panel grid grid-cols-1 gap-6 rounded-xl p-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#7C6BFF]">
            <CreditCard className="h-3.5 w-3.5" /> Active Subscription
          </div>
          <div className="mt-2 flex items-baseline gap-3">
            <h2 className="text-2xl font-semibold text-white">{data.subscription.plan_name}</h2>
            <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] uppercase text-emerald-300">
              {data.subscription.status}
            </span>
          </div>
          <p className="mt-2 text-xs text-[#98A2B3]">
            Retention policy: <span className="font-mono text-white">{data.subscription.retention_days} days</span>{" "}
            &bull; Max file size: <span className="font-mono text-white">{data.subscription.max_upload_mb} MB</span>
          </p>
          <p className="mt-2 text-xs text-[#667085]">
            Payment Provider:{" "}
            <span className="font-mono text-[#CBD5E1]">
              {data.payment_provider_configured ? "Stripe Connected" : "Unconfigured (Local / Sandbox)"}
            </span>
          </p>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div>
            <div className="flex justify-between text-xs">
              <span className="text-[#98A2B3]">
                Investigations Metering ({data.usage.period_month})
              </span>
              <span className="font-mono text-white">
                {data.usage.investigations_count} / {limit === -1 ? "Unlimited" : limit}
              </span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#7C6BFF]"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-lg border border-white/[0.06] bg-[#080B10] p-4 text-xs">
            <div>
              <div className="text-[#667085]">Bytes Ingested ({data.usage.period_month})</div>
              <div className="mt-1 font-mono text-base text-white">
                {formatBytes(data.usage.bytes_ingested)}
              </div>
            </div>
            <div>
              <div className="text-[#667085]">Quota Remaining</div>
              <div className="mt-1 font-mono text-base text-white">
                {limit === -1 ? "Custom" : Math.max(0, limit - data.usage.investigations_count)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Configurable Plans Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        {data.available_plans.map((plan) => {
          const isCurrent = plan.id === data.subscription.plan_tier;
          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-xl border p-5 ${
                isCurrent
                  ? "border-[#7C6BFF]/60 bg-[#101422]"
                  : "border-white/[0.08] bg-[#0D1017]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-white">{plan.name}</h3>
                  {isCurrent && (
                    <span className="rounded bg-[#7C6BFF]/20 px-2 py-0.5 font-mono text-[10px] uppercase text-[#C4BAFF]">
                      Current
                    </span>
                  )}
                </div>
                <div className="mt-3 text-2xl font-semibold text-white">
                  {plan.monthly_price_usd === null ? "Custom" : `$${plan.monthly_price_usd}`}
                  {plan.monthly_price_usd !== null && (
                    <span className="text-xs font-normal text-[#667085]">/mo</span>
                  )}
                </div>
                <ul className="mt-4 space-y-2 text-xs text-[#CBD5E1]">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7C6BFF]" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent || plan.id === "FREE" || busyTier !== null}
                onClick={() => void handleCheckout(plan.id)}
                className={`mt-6 w-full rounded-md px-3.5 py-2 text-xs font-medium transition-colors ${
                  isCurrent || plan.id === "FREE"
                    ? "border border-white/10 bg-white/[0.02] text-[#667085] cursor-default"
                    : "bg-[#7C6BFF] text-white hover:bg-[#6B58F5] disabled:opacity-50"
                }`}
              >
                {busyTier === plan.id
                  ? "Connecting Stripe..."
                  : isCurrent
                  ? "Active Tier"
                  : plan.id === "ENTERPRISE"
                  ? "Enterprise Inquiry"
                  : `Upgrade to ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
