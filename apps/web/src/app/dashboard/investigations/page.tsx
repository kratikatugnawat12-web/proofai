"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Loader2,
  PlusCircle,
  Search,
  Trash2,
} from "lucide-react";
import {
  apiFetch,
  formatAssessmentMeta,
  formatBytes,
  InvestigationListItem,
} from "@/lib/api";

interface ListResponse {
  items: InvestigationListItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export default function AllInvestigationsPage() {
  const [items, setItems] = useState<InvestigationListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [modality, setModality] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortDir, setSortDir] = useState("desc");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        page_size: "12",
        sort_by: sortBy,
        sort_dir: sortDir,
      });
      if (q.trim()) params.set("q", q.trim());
      if (modality !== "all") params.set("modality", modality);
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await apiFetch<ListResponse>(`/investigations?${params.toString()}`);
      setItems(res.items);
      setTotal(res.total);
      setTotalPages(res.total_pages);
    } catch {
      // ignore transient error
    } finally {
      setLoading(false);
    }
  }, [page, q, modality, statusFilter, sortBy, sortDir]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadList();
    }, 180);
    return () => clearTimeout(t);
  }, [loadList]);

  async function handleExportPdf(invId: string) {
    setBusyId(invId);
    try {
      const rep = await apiFetch<{ download_url: string }>(
        `/investigations/${invId}/reports?format=pdf`,
        { method: "POST" }
      );
      window.open(rep.download_url, "_blank", "noopener,noreferrer");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(invId: string, title: string) {
    if (!window.confirm(`Permanently delete investigation "${title}" and its stored files?`)) {
      return;
    }
    setBusyId(invId);
    try {
      await apiFetch(`/investigations/${invId}`, { method: "DELETE" });
      await loadList();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            All Investigations
          </h1>
          <p className="mt-1 text-sm text-[#98A2B3]">
            Search, filter, reopen forensic dossiers, export PDF reports, or permanently delete case files.
          </p>
        </div>
        <Link
          href="/dashboard/new"
          className="inline-flex items-center gap-2 rounded-md bg-[#7C6BFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#6B58F5]"
        >
          <PlusCircle className="h-3.5 w-3.5" /> New Investigation
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="surface-card grid grid-cols-1 gap-3 rounded-xl p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder="Search by title, reference code (PRF-...), or notes..."
            className="w-full rounded-md border border-white/10 bg-[#080B10] py-2 pl-9 pr-3 text-xs text-white placeholder-[#667085] focus:border-[#7C6BFF] focus:outline-none"
          />
        </div>

        <select
          value={modality}
          onChange={(e) => {
            setPage(1);
            setModality(e.target.value);
          }}
          className="rounded-md border border-white/10 bg-[#080B10] px-3 py-2 text-xs text-white focus:border-[#7C6BFF] focus:outline-none md:col-span-2"
        >
          <option value="all">All Modalities</option>
          <option value="image">Image</option>
          <option value="video">Video</option>
          <option value="audio">Audio</option>
          <option value="document">Document (PDF)</option>
          <option value="text">Text</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="rounded-md border border-white/10 bg-[#080B10] px-3 py-2 text-xs text-white focus:border-[#7C6BFF] focus:outline-none md:col-span-2"
        >
          <option value="all">All Statuses</option>
          <option value="completed">Completed</option>
          <option value="partial">Partial</option>
          <option value="processing">Processing</option>
          <option value="failed">Failed</option>
        </select>

        <select
          value={`${sortBy}:${sortDir}`}
          onChange={(e) => {
            const [col, dir] = e.target.value.split(":");
            setSortBy(col || "created_at");
            setSortDir(dir || "desc");
          }}
          className="rounded-md border border-white/10 bg-[#080B10] px-3 py-2 text-xs text-white focus:border-[#7C6BFF] focus:outline-none md:col-span-3"
        >
          <option value="created_at:desc">Newest First</option>
          <option value="created_at:asc">Oldest First</option>
          <option value="title:asc">Title (A-Z)</option>
          <option value="modality:asc">Modality</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0D1017]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/[0.08] bg-[#0A0D13] font-mono text-[10px] uppercase tracking-[0.12em] text-[#667085]">
            <tr>
              <th className="px-4 py-3">Case / Artifact</th>
              <th className="px-4 py-3">Modality</th>
              <th className="px-4 py-3">Assessment</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-[#98A2B3]">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#7C6BFF]" />
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-[#98A2B3]">
                  No investigations match your current filters.
                </td>
              </tr>
            ) : (
              items.map((inv) => {
                const badge = formatAssessmentMeta(inv.overall_assessment);
                const isBusy = busyId === inv.id;
                return (
                  <tr key={inv.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/dashboard/investigations/${inv.id}`}
                        className="font-medium text-white hover:text-[#7C6BFF]"
                      >
                        {inv.title}
                      </Link>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#667085]">
                        <span className="text-[#7C6BFF]">{inv.reference_code}</span>
                        {inv.file && (
                          <>
                            <span>&bull;</span>
                            <span>{formatBytes(inv.file.file_size_bytes)}</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono uppercase text-[#CBD5E1]">
                      {inv.modality}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono uppercase text-[#98A2B3]">
                      {inv.status}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[#98A2B3]">
                      {new Date(inv.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/dashboard/investigations/${inv.id}`}
                          className="rounded border border-white/10 p-1.5 text-[#CBD5E1] hover:border-[#7C6BFF]/50 hover:text-white"
                          title="Open Investigation"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleExportPdf(inv.id)}
                          className="rounded border border-white/10 p-1.5 text-[#CBD5E1] hover:border-emerald-500/40 hover:text-emerald-300 disabled:opacity-50"
                          title="Export PDF Report"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Download className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDelete(inv.id, inv.title)}
                          className="rounded border border-white/10 p-1.5 text-[#98A2B3] hover:border-red-500/40 hover:text-red-300 disabled:opacity-50"
                          title="Delete Investigation"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-xs text-[#98A2B3]">
        <div>
          Showing page <span className="font-mono text-white">{page}</span> of{" "}
          <span className="font-mono text-white">{totalPages}</span> ({total} total cases)
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-md border border-white/10 px-3 py-1.5 hover:bg-white/[0.04] disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-md border border-white/10 px-3 py-1.5 hover:bg-white/[0.04] disabled:opacity-40"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
