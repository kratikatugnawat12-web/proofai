"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Cpu, PlusCircle } from "lucide-react";
import {
  apiFetch,
  DetectionModelInfo,
  formatAssessmentMeta,
  InvestigationListItem,
} from "@/lib/api";

interface ModalityHubProps {
  modality: "image" | "video" | "audio" | "text";
  title: string;
  subtitle: string;
  acceptedFormats: string;
}

export function ModalityHub({ modality, title, subtitle, acceptedFormats }: ModalityHubProps) {
  const [items, setItems] = useState<InvestigationListItem[]>([]);
  const [models, setModels] = useState<DetectionModelInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const modParam = modality === "text" ? "text" : modality;
    Promise.all([
      apiFetch<{ items: InvestigationListItem[] }>(`/investigations?modality=${modParam}&page_size=20`),
      apiFetch<DetectionModelInfo[]>("/models"),
    ])
      .then(([invRes, modRes]) => {
        setItems(invRes.items);
        setModels(
          modRes.filter(
            (m) =>
              m.modality === modality ||
              (modality === "text" && m.modality === "document")
          )
        );
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [modality]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7C6BFF]">
            {acceptedFormats}
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">{title}</h1>
          <p className="mt-1 text-sm text-[#98A2B3]">{subtitle}</p>
        </div>
        <Link
          href={modality === "text" ? "/dashboard/new?tab=text" : "/dashboard/new"}
          className="inline-flex items-center gap-2 rounded-md bg-[#7C6BFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#6B58F5]"
        >
          <PlusCircle className="h-3.5 w-3.5" /> New {modality.toUpperCase()} Investigation
        </Link>
      </div>

      {/* Active Pipeline Models */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {models.map((m) => (
          <div key={m.key} className="surface-card rounded-xl p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Cpu className="h-4 w-4 text-[#3B82F6]" />
                <span>{m.name}</span>
              </div>
              <span
                className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${
                  m.status === "ready"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                    : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                }`}
              >
                {m.status}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#98A2B3]">{m.limitations_summary}</p>
          </div>
        ))}
      </div>

      {/* Modality Investigations */}
      <div className="surface-card rounded-xl p-5">
        <h2 className="text-sm font-semibold text-white">
          Recent {modality.toUpperCase()} Investigations ({items.length})
        </h2>
        {loading ? (
          <div className="mt-4 h-32 animate-pulse rounded-lg bg-white/[0.03]" />
        ) : items.length === 0 ? (
          <div className="mt-4 rounded-lg border border-white/[0.06] bg-[#080B10] p-8 text-center text-xs text-[#98A2B3]">
            No {modality} investigations yet. Submit an artifact to execute this forensic pipeline.
          </div>
        ) : (
          <div className="mt-4 divide-y divide-white/[0.06]">
            {items.map((inv) => {
              const badge = formatAssessmentMeta(inv.overall_assessment);
              return (
                <Link
                  key={inv.id}
                  href={`/dashboard/investigations/${inv.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 hover:bg-white/[0.02] px-2 -mx-2 rounded"
                >
                  <div>
                    <div className="font-mono text-[11px] text-[#7C6BFF]">{inv.reference_code}</div>
                    <div className="mt-0.5 text-sm font-medium text-white">{inv.title}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${badge.className}`}>
                      {badge.label}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#667085]" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
