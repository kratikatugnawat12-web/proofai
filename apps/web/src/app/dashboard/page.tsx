"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileSearch,
  Fingerprint,
  Loader2,
  PlusCircle,
  Upload,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  apiFetch,
  DashboardOverviewResponse,
  formatAssessmentMeta,
  formatBytes,
} from "@/lib/api";

export default function DashboardOverviewPage() {
  const [data, setData] = useState<DashboardOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<DashboardOverviewResponse>("/dashboard/overview")
      .then(setData)
      .catch((err) => setError(err?.message || "Failed to load dashboard overview."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-xl border border-white/[0.06] bg-[#0D1017]" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-xl border border-white/[0.06] bg-[#0D1017]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-200">
        {error || "Unable to load workspace telemetry."}
      </div>
    );
  }

  const m = data.metrics;
  const isEmpty = m.total_investigations === 0;
  const quotaPct =
    data.usage.investigations_limit === -1
      ? 0
      : Math.min(
          100,
          Math.round((data.usage.investigations_used / Math.max(data.usage.investigations_limit, 1)) * 100)
        );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Forensic Overview
          </h1>
          <p className="mt-1 text-sm text-[#98A2B3]">
            Live database-backed telemetry across your organization&apos;s digital authenticity investigations.
          </p>
        </div>
        <Link
          href="/dashboard/new"
          className="inline-flex items-center gap-2 rounded-md bg-[#7C6BFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#6B58F5]"
        >
          <PlusCircle className="h-3.5 w-3.5" /> Start Investigation
        </Link>
      </div>

      {/* KPI Row — 100% Real DB Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Investigations",
            value: m.total_investigations,
            sub: `${data.usage.investigations_used} used in ${data.usage.period_month}`,
            icon: FileSearch,
            accent: "text-[#7C6BFF]",
          },
          {
            label: "Completed",
            value: m.completed_investigations,
            sub: `${m.c2pa_detected_count} with C2PA detected`,
            icon: CheckCircle2,
            accent: "text-emerald-400",
          },
          {
            label: "Processing",
            value: m.processing_investigations,
            sub: "Queued or executing pipelines",
            icon: m.processing_investigations > 0 ? Loader2 : Activity,
            accent: "text-[#3B82F6]",
          },
          {
            label: "Failed",
            value: m.failed_investigations,
            sub: "Decoding or pipeline errors",
            icon: AlertTriangle,
            accent: m.failed_investigations > 0 ? "text-red-400" : "text-[#667085]",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="surface-card rounded-xl p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#667085]">
                  {card.label}
                </span>
                <Icon className={`h-4 w-4 ${card.accent}`} />
              </div>
              <div className="mt-3 text-3xl font-semibold text-white">{card.value}</div>
              <div className="mt-1.5 text-xs text-[#98A2B3]">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Premium Empty State for New Accounts */}
      {isEmpty ? (
        <div className="surface-panel rounded-xl p-8 sm:p-10">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#7C6BFF]/35 bg-[#7C6BFF]/10 text-[#7C6BFF]">
              <Upload className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-white">
              Your forensic workspace is ready
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#98A2B3]">
              No investigations have been submitted yet. Upload an image, video, audio clip, PDF
              document, or paste text to run real signal forensics, C2PA provenance checks, and
              generate your first hashed PDF report.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/dashboard/new"
                className="inline-flex items-center gap-2 rounded-md bg-[#7C6BFF] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#6B58F5]"
              >
                Upload First Artifact <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/new?tab=text"
                className="rounded-md border border-white/12 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-white hover:bg-white/[0.07]"
              >
                Analyze Text / Article
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Media Distribution Chart */}
          <div className="surface-card rounded-xl p-5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Media Type Distribution</h2>
              <span className="font-mono text-[10px] uppercase text-[#667085]">LIVE DB</span>
            </div>
            <div className="mt-4 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.modality_distribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis
                    dataKey="modality"
                    stroke="#667085"
                    tick={{ fill: "#98A2B3", fontSize: 11 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    stroke="#667085"
                    tick={{ fill: "#98A2B3", fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0D1017",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" fill="#7C6BFF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Activity Feed */}
          <div className="surface-card rounded-xl p-5 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Recent Investigations</h2>
              <Link
                href="/dashboard/investigations"
                className="text-xs text-[#7C6BFF] hover:text-[#A396FF]"
              >
                View all &rarr;
              </Link>
            </div>
            <div className="mt-4 divide-y divide-white/[0.06]">
              {data.recent_activity.map((item) => {
                const badge = formatAssessmentMeta(item.overall_assessment);
                return (
                  <Link
                    key={item.id}
                    href={`/dashboard/investigations/${item.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 transition-colors hover:bg-white/[0.02] px-2 -mx-2 rounded-md"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-[#7C6BFF]">
                          {item.reference_code}
                        </span>
                        <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#98A2B3]">
                          {item.modality}
                        </span>
                      </div>
                      <div className="mt-1 truncate text-sm font-medium text-white">
                        {item.title}
                      </div>
                    </div>
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Usage & Quota + Detection Model Registry */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-card rounded-xl p-5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Usage &amp; Quota</h2>
            <span className="rounded border border-[#7C6BFF]/30 bg-[#7C6BFF]/10 px-2 py-0.5 font-mono text-[10px] uppercase text-[#C4BAFF]">
              {data.usage.plan_tier}
            </span>
          </div>
          <div className="mt-4 space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#98A2B3]">Monthly Investigations ({data.usage.period_month})</span>
                <span className="font-mono text-white">
                  {data.usage.investigations_used} /{" "}
                  {data.usage.investigations_limit === -1
                    ? "Unlimited"
                    : data.usage.investigations_limit}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#7C6BFF]"
                  style={{ width: `${quotaPct}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-white/[0.06] bg-[#080B10] p-3 text-xs">
              <div>
                <div className="text-[#667085]">Data Ingested</div>
                <div className="mt-1 font-mono text-white">
                  {formatBytes(data.usage.bytes_ingested)}
                </div>
              </div>
              <div>
                <div className="text-[#667085]">Max File Size</div>
                <div className="mt-1 font-mono text-white">{data.usage.max_upload_mb} MB</div>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#98A2B3]">
                <Fingerprint className="h-3.5 w-3.5 text-emerald-400" />
                Verified C2PA Assets: <strong className="text-white">{m.provenance_verified_count}</strong>
              </span>
              <Link href="/dashboard/billing" className="text-[#7C6BFF] hover:text-[#A396FF]">
                Manage &rarr;
              </Link>
            </div>
          </div>
        </div>

        <div className="surface-card rounded-xl p-5 lg:col-span-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-[#3B82F6]" />
              <h2 className="text-sm font-semibold text-white">Detection Model Registry</h2>
            </div>
            <span className="font-mono text-[10px] uppercase text-[#667085]">
              {data.models.length} REGISTERED MODULES
            </span>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.07] font-mono text-[10px] uppercase text-[#667085]">
                <tr>
                  <th className="pb-2 pr-3">Module</th>
                  <th className="pb-2 pr-3">Modality</th>
                  <th className="pb-2 pr-3">Version</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {data.models.map((mod) => (
                  <tr key={mod.key}>
                    <td className="py-2.5 pr-3 font-medium text-[#EEF1F7]">{mod.name}</td>
                    <td className="py-2.5 pr-3 font-mono uppercase text-[#98A2B3]">{mod.modality}</td>
                    <td className="py-2.5 pr-3 font-mono text-[#667085]">v{mod.version}</td>
                    <td className="py-2.5">
                      <span
                        className={`inline-flex rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                          mod.status === "ready"
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            : mod.status === "baseline_only"
                            ? "border-blue-500/30 bg-blue-500/10 text-blue-300"
                            : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                        }`}
                      >
                        {mod.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
