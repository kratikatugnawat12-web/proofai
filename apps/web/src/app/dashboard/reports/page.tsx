"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Download, FileBarChart2, FileJson, FileText, Loader2 } from "lucide-react";
import { apiFetch, formatAssessmentMeta } from "@/lib/api";

interface ReportArchiveItem {
  id: string;
  investigation_id: string;
  reference_code: string;
  investigation_title: string;
  modality: string;
  overall_assessment: string | null;
  format: string;
  report_version: number;
  sha256_hash: string;
  created_at: string;
  download_url: string;
}

export default function ReportsArchivePage() {
  const [reports, setReports] = useState<ReportArchiveItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<ReportArchiveItem[]>("/reports")
      .then(setReports)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Forensic Reports Archive
        </h1>
        <p className="mt-1 text-sm text-[#98A2B3]">
          Versioned, SHA-256 hashed PDF dossiers and structured JSON snapshots exported from completed investigations.
        </p>
      </div>

      {loading ? (
        <div className="py-12 text-center">
          <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#7C6BFF]" />
        </div>
      ) : reports.length === 0 ? (
        <div className="surface-card rounded-xl p-10 text-center">
          <FileBarChart2 className="mx-auto h-8 w-8 text-[#7C6BFF]" />
          <p className="mt-3 text-sm font-medium text-white">No reports exported yet</p>
          <p className="mt-1 text-xs text-[#98A2B3]">
            Open any completed investigation and click &ldquo;Export PDF Report&rdquo; or &ldquo;JSON Snapshot&rdquo;.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0D1017]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-[#0A0D13] font-mono text-[10px] uppercase tracking-[0.12em] text-[#667085]">
              <tr>
                <th className="px-4 py-3">Investigation</th>
                <th className="px-4 py-3">Format &amp; Version</th>
                <th className="px-4 py-3">Assessment</th>
                <th className="px-4 py-3">Report SHA-256</th>
                <th className="px-4 py-3 text-right">Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {reports.map((rep) => {
                const badge = formatAssessmentMeta(rep.overall_assessment);
                return (
                  <tr key={rep.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/dashboard/investigations/${rep.investigation_id}`}
                        className="font-medium text-white hover:text-[#7C6BFF]"
                      >
                        {rep.investigation_title}
                      </Link>
                      <div className="mt-0.5 font-mono text-[11px] text-[#7C6BFF]">
                        {rep.reference_code}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 font-mono uppercase text-[#CBD5E1]">
                        {rep.format === "pdf" ? (
                          <FileText className="h-3.5 w-3.5 text-[#7C6BFF]" />
                        ) : (
                          <FileJson className="h-3.5 w-3.5 text-[#3B82F6]" />
                        )}
                        {rep.format} v{rep.report_version}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${badge.className}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-[#98A2B3]">
                      {rep.sha256_hash.slice(0, 20)}...
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <a
                        href={rep.download_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-white/[0.03] px-3 py-1.5 text-xs text-white hover:border-[#7C6BFF]/50"
                      >
                        <Download className="h-3.5 w-3.5" /> Download
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
