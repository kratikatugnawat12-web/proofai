"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  FileJson,
  FileText,
  Fingerprint,
  Layers,
  Link2,
  Loader2,
  Mail,
  Plus,
  Send,
  Shield,
  Trash2,
  X,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  apiFetch,
  ApiError,
  formatAssessmentMeta,
  formatBytes,
  InvestigationDetail,
} from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function InvestigationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { session } = useAuth();
  const id = String(params.id || "");

  const [data, setData] = useState<InvestigationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activePillar, setActivePillar] = useState<
    "detection" | "metadata" | "provenance" | "context"
  >("detection");

  const [exporting, setExporting] = useState<"pdf" | "json" | null>(null);
  const [showEmailDrawer, setShowEmailDrawer] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [analystNote, setAnalystNote] = useState("");
  const [sendingEmailReport, setSendingEmailReport] = useState(false);
  const [emailReportFeedback, setEmailReportFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [activeClaimForSource, setActiveClaimForSource] = useState<string | null>(null);
  const [sourceTitle, setSourceTitle] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [sourceStance, setSourceStance] = useState("supporting");
  const [sourceNote, setSourceNote] = useState("");
  const [savingSource, setSavingSource] = useState(false);

  const loadDetail = useCallback(async () => {
    try {
      const detail = await apiFetch<InvestigationDetail>(`/investigations/${id}`);
      setData(detail);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load investigation.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  useEffect(() => {
    if (session?.user.email && !recipientEmail) {
      setRecipientEmail(session.user.email);
    }
  }, [session?.user.email, recipientEmail]);

  async function handleSendEmailReport(e: React.FormEvent) {
    e.preventDefault();
    setSendingEmailReport(true);
    setEmailReportFeedback(null);
    try {
      const res = await apiFetch<{
        delivered: boolean;
        recipient: string;
        filename: string;
        report_sha256: string;
        provider: string;
      }>(`/investigations/${id}/email-report`, {
        method: "POST",
        body: JSON.stringify({
          recipient_email: recipientEmail.trim(),
          analyst_note: analystNote.trim() || undefined,
        }),
      });
      await loadDetail();
      setEmailReportFeedback({
        ok: true,
        text: `Forensic PDF (${res.filename}) sent to ${res.recipient} via ${res.provider}. SHA-256: ${res.report_sha256.slice(0, 16)}...`,
      });
      setAnalystNote("");
    } catch (err) {
      setEmailReportFeedback({
        ok: false,
        text: err instanceof ApiError ? err.message : "Could not send forensic report email.",
      });
    } finally {
      setSendingEmailReport(false);
    }
  }

  async function handleExport(format: "pdf" | "json") {
    setExporting(format);
    try {
      const rep = await apiFetch<{ download_url: string }>(
        `/investigations/${id}/reports?format=${format}`,
        { method: "POST" }
      );
      await loadDetail();
      window.open(rep.download_url, "_blank", "noopener,noreferrer");
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Report export failed.");
    } finally {
      setExporting(null);
    }
  }

  async function handleAddSource(e: React.FormEvent, claimId: string) {
    e.preventDefault();
    setSavingSource(true);
    try {
      await apiFetch(`/investigations/${id}/claims/${claimId}/sources`, {
        method: "POST",
        body: JSON.stringify({
          title: sourceTitle,
          url: sourceUrl,
          stance: sourceStance,
          credibility_notes: sourceNote || undefined,
        }),
      });
      setSourceTitle("");
      setSourceUrl("");
      setSourceNote("");
      setActiveClaimForSource(null);
      await loadDetail();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Failed to attach source.");
    } finally {
      setSavingSource(false);
    }
  }

  async function handleDelete() {
    if (!data) return;
    if (!window.confirm(`Permanently delete "${data.title}" and purge all stored files?`)) return;
    await apiFetch(`/investigations/${id}`, { method: "DELETE" });
    router.push("/dashboard/investigations");
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#7C6BFF]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-200">
        {error || "Investigation not found."}
      </div>
    );
  }

  const badge = formatAssessmentMeta(data.overall_assessment);
  const evSummary = data.evidence_summary || {};
  const imageMod = data.analysis_results.find((r) => r.module_name === "image_forensics");
  const videoMod = data.analysis_results.find((r) => r.module_name === "video_forensics");
  const audioMod = data.analysis_results.find((r) => r.module_name === "audio_forensics");
  const textMod = data.analysis_results.find((r) => r.module_name === "text_forensics");
  const docMod = data.analysis_results.find((r) => r.module_name === "document_forensics");

  const videoTimeline = Array.isArray(videoMod?.observations?.frame_timeline)
    ? (videoMod?.observations?.frame_timeline as Record<string, unknown>[])
    : [];
  const videoKeyframes = Array.isArray(videoMod?.artifacts?.keyframes)
    ? (videoMod?.artifacts?.keyframes as { frame_index: number; timestamp_sec: number; artifact: string }[])
    : [];
  const elaHotspots = Array.isArray(imageMod?.observations?.suspicious_regions)
    ? (imageMod?.observations?.suspicious_regions as Record<string, number>[])
    : [];

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/dashboard/investigations"
            className="inline-flex items-center gap-1.5 text-xs text-[#98A2B3] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Investigations
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xs text-[#7C6BFF]">{data.reference_code}</span>
            <span className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] uppercase text-[#CBD5E1]">
              {data.modality}
            </span>
            <span className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${badge.className}`}>
              {badge.label}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white">{data.title}</h1>
          {data.description && (
            <p className="mt-1 text-sm text-[#98A2B3]">{data.description}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => void handleExport("pdf")}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#7C6BFF] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#6B58F5] disabled:opacity-50"
          >
            {exporting === "pdf" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            Export PDF Report
          </button>
          <button
            type="button"
            onClick={() => {
              setShowEmailDrawer((v) => !v);
              setEmailReportFeedback(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#7C6BFF]/45 bg-[#7C6BFF]/15 px-3.5 py-2 text-xs font-medium text-[#E2DCFF] hover:bg-[#7C6BFF]/30"
          >
            <Mail className="h-3.5 w-3.5" />
            Email PDF Report
          </button>
          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => void handleExport("json")}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-[#0D1017] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/[0.05] disabled:opacity-50"
          >
            {exporting === "json" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileJson className="h-3.5 w-3.5" />
            )}
            JSON Snapshot
          </button>
          <button
            type="button"
            onClick={() => void handleDelete()}
            className="inline-flex items-center gap-1.5 rounded-md border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-200 hover:bg-red-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {showEmailDrawer && (
        <form
          onSubmit={handleSendEmailReport}
          className="surface-panel space-y-4 rounded-xl border border-[#7C6BFF]/35 p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4BAFF]">
                <Mail className="h-3.5 w-3.5 text-[#7C6BFF]" /> Dispatch Forensic Dossier via Gmail
              </div>
              <p className="mt-1 text-xs text-[#98A2B3]">
                Sends a professionally formatted HTML evidence briefing with the SHA-256 hashed PDF report attached.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowEmailDrawer(false)}
              className="rounded p-1 text-[#98A2B3] hover:bg-white/[0.06] hover:text-white"
              aria-label="Close email report panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {emailReportFeedback && (
            <div
              className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
                emailReportFeedback.ok
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
                  : "border-red-500/35 bg-red-500/10 text-red-200"
              }`}
            >
              {emailReportFeedback.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              )}
              <span>{emailReportFeedback.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1]">Recipient Email</label>
              <input
                type="email"
                required
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="editor@newsroom.org"
                className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3 py-2 text-sm text-white focus:border-[#7C6BFF] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1]">
                Analyst Note <span className="text-[#667085]">(optional)</span>
              </label>
              <input
                type="text"
                maxLength={1000}
                value={analystNote}
                onChange={(e) => setAnalystNote(e.target.value)}
                placeholder="Context or review priority for recipient..."
                className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3 py-2 text-sm text-white focus:border-[#7C6BFF] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowEmailDrawer(false)}
              className="rounded-md border border-white/10 px-3.5 py-2 text-xs text-[#98A2B3] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sendingEmailReport}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#7C6BFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#6B58F5] disabled:opacity-50"
            >
              {sendingEmailReport ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Send PDF Dossier
            </button>
          </div>
        </form>
      )}

      {/* Unified Evidence Assessment Banner */}
      <div className="surface-panel rounded-xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#7C6BFF]">
              <Layers className="h-3.5 w-3.5" /> Unified Evidence Engine Assessment
            </div>
            <h2 className="mt-2 text-xl font-semibold text-white">
              {evSummary.assessment_label || badge.label}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#CBD5E1]">
              {data.summary_verdict_note}
            </p>
          </div>
          <div className="rounded-lg border border-white/[0.08] bg-[#080B10] px-4 py-3 text-right">
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#667085]">
              Confidence Band
            </div>
            <div className="mt-1 font-mono text-sm font-semibold uppercase text-white">
              {evSummary.confidence_band || "not_calibrated"}
            </div>
          </div>
        </div>

        {evSummary.reasoning && evSummary.reasoning.length > 0 && (
          <div className="mt-5 border-t border-white/[0.07] pt-4">
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#667085]">
              Structured Reasoning
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#CBD5E1]">
              {evSummary.reasoning.map((line, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7C6BFF]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Visual Forensic Evidence Panels (Modality-Specific) */}
      {data.modality === "image" && imageMod && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="surface-card rounded-xl p-4">
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#667085]">
              Original Uploaded Asset
            </div>
            <div className="mt-3 flex h-56 items-center justify-center overflow-hidden rounded-lg border border-white/[0.07] bg-black/50 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/v1/investigations/${data.id}/media`}
                alt={data.title}
                className="max-h-full max-w-full rounded object-contain"
              />
            </div>
          </div>

          <div className="surface-card rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7C6BFF]">
                Error Level Analysis (ELA Q=90)
              </span>
              <span className="font-mono text-[10px] text-[#98A2B3]">
                {elaHotspots.length} hotspots
              </span>
            </div>
            <div className="mt-3 flex h-56 items-center justify-center overflow-hidden rounded-lg border border-white/[0.07] bg-black/50 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/v1/investigations/${data.id}/artifacts/ela_heatmap.png`}
                alt="Error Level Analysis Heatmap"
                className="max-h-full max-w-full rounded object-contain"
              />
            </div>
          </div>

          <div className="surface-card rounded-xl p-4">
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#3B82F6]">
              2D FFT Frequency Spectrum
            </div>
            <div className="mt-3 flex h-56 items-center justify-center overflow-hidden rounded-lg border border-white/[0.07] bg-black/50 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/v1/investigations/${data.id}/artifacts/fft_spectrum.png`}
                alt="2D FFT Magnitude Spectrum"
                className="max-h-full max-w-full rounded object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {data.modality === "audio" && audioMod && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="surface-card rounded-xl p-5 lg:col-span-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#667085]">
              Audio Playback &amp; Telemetry
            </div>
            <audio
              controls
              src={`/api/v1/investigations/${data.id}/media`}
              className="mt-4 w-full"
            />
            <pre className="mt-4 max-h-48 overflow-auto rounded-lg border border-white/[0.06] bg-[#080B10] p-3 font-mono text-[11px] text-[#CBD5E1]">
              {JSON.stringify(audioMod.observations, null, 2)}
            </pre>
          </div>
          <div className="surface-card rounded-xl p-5 lg:col-span-7">
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-cyan-300">
              STFT Forensic Spectrogram
            </div>
            {audioMod.artifacts?.spectrogram ? (
              <div className="mt-3 overflow-hidden rounded-lg border border-white/[0.07] bg-black p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/v1/investigations/${data.id}/artifacts/spectrogram.png`}
                  alt="STFT Spectrogram"
                  className="w-full rounded object-contain"
                />
              </div>
            ) : (
              <p className="mt-4 text-xs text-[#98A2B3]">
                PCM spectrogram requires uncompressed WAV or optional librosa/ffmpeg decoding.
              </p>
            )}
          </div>
        </div>
      )}

      {data.modality === "video" && videoMod && (
        <div className="space-y-5">
          {videoTimeline.length > 0 && (
            <div className="surface-card rounded-xl p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#3B82F6]">
                Temporal Frame Luminance Delta Timeline
              </div>
              <div className="mt-4 h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={videoTimeline}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="timestamp_sec" stroke="#667085" tick={{ fill: "#98A2B3", fontSize: 11 }} />
                    <YAxis stroke="#667085" tick={{ fill: "#98A2B3", fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0D1017",
                        border: "1px solid rgba(255,255,255,0.12)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Line type="monotone" dataKey="temporal_delta" stroke="#7C6BFF" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {videoKeyframes.length > 0 && (
            <div className="surface-card rounded-xl p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#667085]">
                Extracted Forensic Keyframes
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {videoKeyframes.map((kf) => (
                  <div key={kf.artifact} className="rounded-lg border border-white/[0.07] bg-[#080B10] p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/v1/investigations/${data.id}/artifacts/${kf.artifact}`}
                      alt={`Frame ${kf.frame_index}`}
                      className="h-28 w-full rounded object-cover"
                    />
                    <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#98A2B3]">
                      <span>Frame #{kf.frame_index}</span>
                      <span>{kf.timestamp_sec}s</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4-Pillar Evidence Explorer */}
      <div className="surface-card rounded-xl overflow-hidden">
        <div className="flex flex-wrap border-b border-white/[0.08] bg-[#0A0D13]">
          {[
            { id: "detection", label: "1. Detection Evidence", icon: Cpu },
            { id: "metadata", label: "2. Metadata & Integrity", icon: Shield },
            { id: "provenance", label: "3. C2PA Provenance", icon: Fingerprint },
            { id: "context", label: `4. Contextual Claims (${data.claims.length})`, icon: Link2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activePillar === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActivePillar(tab.id as typeof activePillar)}
                className={`inline-flex items-center gap-2 border-b-2 px-5 py-3.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#7C6BFF] bg-white/[0.03] text-white"
                    : "border-transparent text-[#98A2B3] hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {activePillar === "detection" && (
            <div className="space-y-5">
              <div className="overflow-x-auto rounded-lg border border-white/[0.07]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/[0.07] bg-[#080B10] font-mono text-[10px] uppercase text-[#667085]">
                    <tr>
                      <th className="px-4 py-2.5">Module &amp; Model</th>
                      <th className="px-4 py-2.5">Execution Status</th>
                      <th className="px-4 py-2.5">Finding / Score</th>
                      <th className="px-4 py-2.5">Latency</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {data.analysis_results.map((r) => (
                      <tr key={r.id}>
                        <td className="px-4 py-3">
                          <div className="font-medium text-white">{r.model_name}</div>
                          <div className="mt-0.5 text-[11px] text-[#98A2B3]">
                            {r.technical_explanation}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${
                              r.execution_status === "completed"
                                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                                : r.execution_status === "model_unavailable"
                                ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                                : "border-blue-500/30 bg-blue-500/10 text-blue-300"
                            }`}
                          >
                            {r.execution_status}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-[#CBD5E1]">
                          {r.prediction_label || "NOT_EVALUATED"}
                          {r.confidence_score !== null && ` (${(r.confidence_score * 100).toFixed(1)}%)`}
                        </td>
                        <td className="px-4 py-3 font-mono text-[#98A2B3]">{r.duration_ms} ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Granular Evidence Items */}
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#667085]">
                  Forensic Observations ({data.evidence_items.length})
                </div>
                <div className="mt-3 space-y-2.5">
                  {data.evidence_items.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-lg border border-white/[0.07] bg-[#080B10] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                              ev.severity === "high"
                                ? "bg-red-500/15 text-red-300"
                                : ev.severity === "medium"
                                ? "bg-amber-500/15 text-amber-300"
                                : "bg-blue-500/15 text-blue-300"
                            }`}
                          >
                            {ev.category} / {ev.severity}
                          </span>
                          <span className="text-xs font-semibold text-white">{ev.title}</span>
                        </div>
                        {ev.metric_value && (
                          <span className="font-mono text-xs text-[#7C6BFF]">{ev.metric_value}</span>
                        )}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#98A2B3]">{ev.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activePillar === "metadata" && (
            <div className="space-y-5">
              {data.file && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-white/[0.07] bg-[#080B10] p-4">
                    <div className="font-mono text-[10px] uppercase text-[#667085]">Original Filename</div>
                    <div className="mt-1 text-sm font-medium text-white">{data.file.original_filename}</div>
                  </div>
                  <div className="rounded-lg border border-white/[0.07] bg-[#080B10] p-4">
                    <div className="font-mono text-[10px] uppercase text-[#667085]">Detected MIME &amp; Size</div>
                    <div className="mt-1 font-mono text-xs text-white">
                      {data.file.detected_mime_type} ({formatBytes(data.file.file_size_bytes)})
                    </div>
                  </div>
                  <div className="rounded-lg border border-white/[0.07] bg-[#080B10] p-4 sm:col-span-2">
                    <div className="font-mono text-[10px] uppercase text-[#667085]">SHA-256 Chain-of-Custody Digest</div>
                    <div className="mt-1 break-all font-mono text-xs text-emerald-300">
                      {data.file.sha256_hash}
                    </div>
                  </div>
                  <div className="rounded-lg border border-white/[0.07] bg-[#080B10] p-4 sm:col-span-2">
                    <div className="font-mono text-[10px] uppercase text-[#667085]">Malware Scanner Status</div>
                    <div className="mt-1 text-xs text-[#CBD5E1]">
                      <span className="font-mono uppercase text-white">{data.file.malware_scan_status}</span>
                      {data.file.malware_scan_detail && ` — ${data.file.malware_scan_detail}`}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#667085]">
                  Extracted Structural &amp; Modality Metadata
                </div>
                <pre className="mt-2 max-h-96 overflow-auto rounded-lg border border-white/[0.07] bg-[#080B10] p-4 font-mono text-[11px] text-[#CBD5E1]">
                  {JSON.stringify(
                    imageMod?.observations ||
                      videoMod?.observations ||
                      audioMod?.observations ||
                      docMod?.observations ||
                      textMod?.observations ||
                      {},
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>
          )}

          {activePillar === "provenance" && (
            <div className="space-y-4">
              {data.provenance ? (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-lg border border-white/[0.07] bg-[#080B10] p-4">
                      <div className="font-mono text-[10px] uppercase text-[#667085]">C2PA Status</div>
                      <div className="mt-1 font-mono text-sm font-semibold text-white">
                        {data.provenance.verification_status}
                      </div>
                    </div>
                    <div className="rounded-lg border border-white/[0.07] bg-[#080B10] p-4">
                      <div className="font-mono text-[10px] uppercase text-[#667085]">Claim Generator / Software</div>
                      <div className="mt-1 text-sm text-white">
                        {data.provenance.claim_generator || "Not recorded"}
                      </div>
                    </div>
                    <div className="rounded-lg border border-white/[0.07] bg-[#080B10] p-4">
                      <div className="font-mono text-[10px] uppercase text-[#667085]">Cryptographic Issuer</div>
                      <div className="mt-1 text-sm text-white">
                        {data.provenance.issuer || "None verified"}
                      </div>
                    </div>
                  </div>
                  <div className="rounded-lg border border-blue-500/25 bg-blue-500/[0.06] p-4 text-xs leading-relaxed text-blue-100">
                    {data.provenance.limitations_note}
                  </div>
                  {data.provenance.actions.length > 0 && (
                    <div>
                      <div className="font-mono text-[10px] uppercase text-[#667085]">
                        XMP / C2PA Editing History ({data.provenance.actions.length})
                      </div>
                      <pre className="mt-2 overflow-auto rounded-lg border border-white/[0.07] bg-[#080B10] p-4 font-mono text-[11px] text-[#CBD5E1]">
                        {JSON.stringify(data.provenance.actions, null, 2)}
                      </pre>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-xs text-[#98A2B3]">
                  C2PA binary container provenance applies to image, video, audio, and PDF files.
                </p>
              )}
            </div>
          )}

          {activePillar === "context" && (
            <div className="space-y-5">
              {data.claims.length === 0 ? (
                <div className="rounded-lg border border-white/[0.07] bg-[#080B10] p-6 text-center text-xs text-[#98A2B3]">
                  No verifiable textual claims were extracted from this asset.
                </div>
              ) : (
                data.claims.map((claim, idx) => (
                  <div
                    key={claim.id}
                    className="rounded-xl border border-white/[0.08] bg-[#080B10] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-[#7C6BFF]">CLAIM #{idx + 1}</span>
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${
                            claim.verification_status === "supported"
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                              : claim.verification_status === "contradicted"
                              ? "border-red-500/30 bg-red-500/10 text-red-300"
                              : claim.verification_status === "disputed"
                              ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                              : "border-white/15 bg-white/[0.04] text-[#CBD5E1]"
                          }`}
                        >
                          {claim.verification_status.replaceAll("_", " ")}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveClaimForSource(
                            activeClaimForSource === claim.id ? null : claim.id
                          )
                        }
                        className="inline-flex items-center gap-1 rounded border border-white/12 px-2.5 py-1 text-[11px] text-[#CBD5E1] hover:border-[#7C6BFF]/50 hover:text-white"
                      >
                        <Plus className="h-3 w-3" /> Link Source
                      </button>
                    </div>

                    <p className="mt-2.5 text-sm font-medium text-white">&ldquo;{claim.claim_text}&rdquo;</p>
                    <p className="mt-1.5 text-xs text-[#98A2B3]">{claim.rationale}</p>

                    {claim.sources.length > 0 && (
                      <div className="mt-4 space-y-2 border-t border-white/[0.06] pt-3">
                        {claim.sources.map((src) => (
                          <div
                            key={src.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-white/[0.06] bg-[#0D1017] px-3 py-2 text-xs"
                          >
                            <div className="min-w-0">
                              <a
                                href={src.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-[#7C6BFF] hover:underline"
                              >
                                {src.title}
                                <ExternalLink className="h-3 w-3" />
                              </a>
                              <div className="text-[11px] text-[#667085]">
                                {src.publisher || src.domain} &bull; {src.retrieval_method}
                              </div>
                            </div>
                            <span className="rounded bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] uppercase text-[#CBD5E1]">
                              {src.stance}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeClaimForSource === claim.id && (
                      <form
                        onSubmit={(e) => void handleAddSource(e, claim.id)}
                        className="mt-4 space-y-3 rounded-lg border border-[#7C6BFF]/30 bg-[#0D1017] p-4"
                      >
                        <div className="font-mono text-[10px] uppercase text-[#7C6BFF]">
                          Attach Analyst Verification Source
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            required
                            value={sourceTitle}
                            onChange={(e) => setSourceTitle(e.target.value)}
                            placeholder="Source headline or document title"
                            className="rounded border border-white/10 bg-[#080B10] px-3 py-2 text-xs text-white focus:border-[#7C6BFF] focus:outline-none"
                          />
                          <input
                            type="url"
                            required
                            value={sourceUrl}
                            onChange={(e) => setSourceUrl(e.target.value)}
                            placeholder="https://primary-source.org/..."
                            className="rounded border border-white/10 bg-[#080B10] px-3 py-2 text-xs text-white focus:border-[#7C6BFF] focus:outline-none"
                          />
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <select
                            value={sourceStance}
                            onChange={(e) => setSourceStance(e.target.value)}
                            className="rounded border border-white/10 bg-[#080B10] px-3 py-2 text-xs text-white focus:border-[#7C6BFF] focus:outline-none"
                          >
                            <option value="supporting">Supporting</option>
                            <option value="contradicting">Contradicting</option>
                            <option value="contextual">Contextual</option>
                          </select>
                          <input
                            type="text"
                            value={sourceNote}
                            onChange={(e) => setSourceNote(e.target.value)}
                            placeholder="Optional credibility note"
                            className="rounded border border-white/10 bg-[#080B10] px-3 py-2 text-xs text-white focus:border-[#7C6BFF] focus:outline-none"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveClaimForSource(null)}
                            className="rounded px-3 py-1.5 text-xs text-[#98A2B3] hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={savingSource}
                            className="rounded bg-[#7C6BFF] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#6B58F5] disabled:opacity-50"
                          >
                            {savingSource ? "Saving..." : "Save Source"}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                ))
              )}

              {data.citations.length > 0 && (
                <div>
                  <div className="font-mono text-[10px] uppercase text-[#667085]">
                    Inline Citations Extracted ({data.citations.length})
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {data.citations.map((cit) => (
                      <a
                        key={cit.id}
                        href={cit.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded border border-white/[0.06] bg-[#080B10] px-3 py-2 text-xs text-[#CBD5E1] hover:border-[#7C6BFF]/40"
                      >
                        <span className="truncate">{cit.url}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#7C6BFF]" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Limitations & Generated Reports */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="surface-card rounded-xl p-5 lg:col-span-7">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5" /> Methodological Limitations
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#98A2B3]">
            {(evSummary.limitations || []).map((lim, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
                <span>{lim}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="surface-card rounded-xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#667085]">
              Exported Reports ({data.reports.length})
            </span>
          </div>
          {data.reports.length === 0 ? (
            <p className="mt-3 text-xs text-[#98A2B3]">
              No reports generated yet. Click &ldquo;Export PDF Report&rdquo; above to produce a
              SHA-256 hashed dossier.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {data.reports.map((rep) => (
                <a
                  key={rep.id}
                  href={`/api/v1/reports/${rep.id}/download`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-[#080B10] px-3 py-2.5 text-xs hover:border-[#7C6BFF]/40"
                >
                  <div className="flex items-center gap-2">
                    {rep.format === "pdf" ? (
                      <FileText className="h-4 w-4 text-[#7C6BFF]" />
                    ) : (
                      <FileJson className="h-4 w-4 text-[#3B82F6]" />
                    )}
                    <div>
                      <div className="font-medium text-white">
                        v{rep.report_version} ({rep.format.toUpperCase()})
                      </div>
                      <div className="font-mono text-[10px] text-[#667085]">
                        SHA-256: {rep.sha256_hash.slice(0, 16)}...
                      </div>
                    </div>
                  </div>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
