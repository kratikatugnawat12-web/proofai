"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Fingerprint, Info, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface ProvenanceItem {
  id: string;
  investigation_id: string;
  reference_code: string;
  investigation_title: string;
  modality: string;
  c2pa_detected: boolean;
  verification_status: string;
  signature_valid: boolean | null;
  claim_generator: string | null;
  issuer: string | null;
  signing_time: string | null;
  actions: Record<string, unknown>[];
  limitations_note: string;
  checked_at: string;
}

export default function ProvenanceExplorerPage() {
  const [records, setRecords] = useState<ProvenanceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<ProvenanceItem[]>("/provenance")
      .then(setRecords)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          C2PA Provenance Explorer
        </h1>
        <p className="mt-1 text-sm text-[#98A2B3]">
          Inspect Content Credentials, JUMBF manifests, cryptographic signatures, and XMP CreatorTool edit histories across investigated assets.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-blue-500/25 bg-blue-500/[0.06] p-4 text-xs text-blue-100">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
        <p>
          <strong>Epistemic Rule:</strong> Absence of C2PA Content Credentials never implies an image, video, or audio file is fake or manipulated. Most consumer cameras and social platforms strip or do not embed C2PA manifests.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center">
          <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#7C6BFF]" />
        </div>
      ) : records.length === 0 ? (
        <div className="surface-card rounded-xl p-10 text-center">
          <Fingerprint className="mx-auto h-8 w-8 text-[#7C6BFF]" />
          <p className="mt-3 text-sm font-medium text-white">No provenance records yet</p>
          <p className="mt-1 text-xs text-[#98A2B3]">
            Upload an image, video, audio clip, or PDF to automatically scan for C2PA and XMP credentials.
          </p>
          <Link
            href="/dashboard/new"
            className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-[#7C6BFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#6B58F5]"
          >
            Inspect an Asset <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((rec) => (
            <div key={rec.id} className="surface-card rounded-xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[#7C6BFF]">{rec.reference_code}</span>
                    <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#98A2B3]">
                      {rec.modality}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${
                        rec.verification_status === "provenance_verified"
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : rec.verification_status === "signature_invalid"
                          ? "border-red-500/30 bg-red-500/10 text-red-300"
                          : "border-white/15 bg-white/[0.04] text-[#CBD5E1]"
                      }`}
                    >
                      {rec.verification_status}
                    </span>
                  </div>
                  <Link
                    href={`/dashboard/investigations/${rec.investigation_id}`}
                    className="mt-1.5 block text-sm font-semibold text-white hover:text-[#7C6BFF]"
                  >
                    {rec.investigation_title}
                  </Link>
                </div>

                <Link
                  href={`/dashboard/investigations/${rec.investigation_id}`}
                  className="inline-flex items-center gap-1 text-xs text-[#7C6BFF] hover:text-[#A396FF]"
                >
                  Open Dossier <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                <div className="rounded border border-white/[0.06] bg-[#080B10] p-2.5">
                  <span className="text-[#667085]">C2PA Detected: </span>
                  <span className="font-mono text-white">{rec.c2pa_detected ? "Yes" : "No"}</span>
                </div>
                <div className="rounded border border-white/[0.06] bg-[#080B10] p-2.5">
                  <span className="text-[#667085]">CreatorTool: </span>
                  <span className="text-white">{rec.claim_generator || "None"}</span>
                </div>
                <div className="rounded border border-white/[0.06] bg-[#080B10] p-2.5">
                  <span className="text-[#667085]">XMP Events: </span>
                  <span className="font-mono text-white">{rec.actions.length}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
