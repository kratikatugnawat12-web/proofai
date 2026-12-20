"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import {
  apiFetch,
  ApiError,
  formatBytes,
  uploadInvestigationWithProgress,
} from "@/lib/api";

const ACCEPTED_EXTENSIONS = ".jpg,.jpeg,.png,.webp,.mp4,.mov,.mp3,.wav,.pdf,.txt";

const PIPELINE_STAGES = [
  "Validating binary magic bytes & hashing SHA-256",
  "Dispatching modality forensic pipeline",
  "Inspecting C2PA Content Credentials & XMP provenance",
  "Running Unified Evidence Engine & saving results",
];

function NewInvestigationInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") === "text" ? "text" : "file";

  const [mode, setMode] = useState<"file" | "text">(initialTab);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [textContent, setTextContent] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    if (file.type.startsWith("image/") || file.type.startsWith("audio/") || file.type.startsWith("video/")) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewUrl(null);
  }, [file]);

  const handleFileSelect = useCallback((selected: File | null) => {
    setError(null);
    setFile(selected);
    if (selected && !title) {
      setTitle(selected.name);
    }
  }, [title]);

  async function handleFileSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Please select or drop a supported file to investigate.");
      return;
    }
    setError(null);
    setSubmitting(true);
    setUploadPct(5);
    setActiveStageIdx(0);

    const stageTimer = setInterval(() => {
      setActiveStageIdx((prev) => (prev < PIPELINE_STAGES.length - 1 ? prev + 1 : prev));
    }, 900);

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (title.trim()) formData.append("title", title.trim());
      if (description.trim()) formData.append("description", description.trim());
      formData.append("run_sync", "true");

      const created = await uploadInvestigationWithProgress(formData, setUploadPct);
      router.push(`/dashboard/investigations/${created.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Investigation upload failed.");
      setSubmitting(false);
    } finally {
      clearInterval(stageTimer);
    }
  }

  async function handleTextSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (textContent.trim().length < 15) {
      setError("Please enter at least 15 characters of text to analyze.");
      return;
    }
    setError(null);
    setSubmitting(true);
    setActiveStageIdx(1);
    try {
      const created = await apiFetch<{ id: string }>("/investigations/text", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim() || "Text & Article Investigation",
          text_content: textContent,
          description: description.trim() || undefined,
        }),
      });
      router.push(`/dashboard/investigations/${created.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Text investigation failed.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          New Forensic Investigation
        </h1>
        <p className="mt-1 text-sm text-[#98A2B3]">
          Upload digital media or submit text to run multi-stage signal forensics, provenance checks,
          and contextual claim extraction.
        </p>
      </div>

      {/* Mode Tabs */}
      <div className="inline-flex rounded-lg border border-white/10 bg-[#0D1017] p-1">
        <button
          type="button"
          onClick={() => {
            setMode("file");
            setError(null);
          }}
          className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium transition-colors ${
            mode === "file" ? "bg-[#7C6BFF] text-white" : "text-[#98A2B3] hover:text-white"
          }`}
        >
          <Upload className="h-3.5 w-3.5" /> File Upload (Media &amp; PDF)
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("text");
            setError(null);
          }}
          className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium transition-colors ${
            mode === "text" ? "bg-[#7C6BFF] text-white" : "text-[#98A2B3] hover:text-white"
          }`}
        >
          <FileText className="h-3.5 w-3.5" /> Direct Text / Article Analysis
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {mode === "file" ? (
        <form onSubmit={handleFileSubmit} className="surface-panel space-y-5 rounded-xl p-6">
          {/* Drag and Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const dropped = e.dataTransfer.files?.[0] || null;
              handleFileSelect(dropped);
            }}
            onClick={() => !submitting && fileInputRef.current?.click()}
            className={`cursor-pointer rounded-xl border border-dashed p-8 text-center transition-colors ${
              dragging
                ? "border-[#7C6BFF] bg-[#7C6BFF]/10"
                : "border-white/15 bg-[#080B10] hover:border-[#7C6BFF]/50"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_EXTENSIONS}
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
            />
            <Upload className="mx-auto h-8 w-8 text-[#7C6BFF]" />
            <p className="mt-3 text-sm font-medium text-white">
              Drop an artifact here, or click to browse
            </p>
            <p className="mt-1 font-mono text-[11px] text-[#667085]">
              Supported: JPG, JPEG, PNG, WEBP, MP4, MOV, MP3, WAV, PDF, TXT
            </p>
          </div>

          {/* Selected File Preview */}
          {file && (
            <div className="rounded-xl border border-white/[0.08] bg-[#0B0E15] p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-white">{file.name}</div>
                  <div className="mt-0.5 font-mono text-xs text-[#98A2B3]">
                    {formatBytes(file.size)} &bull; {file.type || "auto-detect via magic bytes"}
                  </div>
                </div>
                {!submitting && (
                  <button
                    type="button"
                    onClick={() => handleFileSelect(null)}
                    className="rounded p-1 text-[#98A2B3] hover:bg-white/[0.06] hover:text-white"
                    aria-label="Remove file"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {previewUrl && file.type.startsWith("image/") && (
                <div className="mt-4 overflow-hidden rounded-lg border border-white/[0.07] bg-black/40 p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Upload preview"
                    className="mx-auto max-h-60 rounded object-contain"
                  />
                </div>
              )}
              {previewUrl && file.type.startsWith("audio/") && (
                <audio controls src={previewUrl} className="mt-4 w-full" />
              )}
              {previewUrl && file.type.startsWith("video/") && (
                <video controls src={previewUrl} className="mt-4 max-h-60 w-full rounded bg-black" />
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1]">
                Investigation Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Press Wire Photo Verification"
                className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3.5 py-2.5 text-sm text-white placeholder-[#667085] focus:border-[#7C6BFF] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1]">
                Case Notes / Context <span className="text-[#667085]">(optional)</span>
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Source URL, incident ticket, or chain-of-custody notes"
                className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3.5 py-2.5 text-sm text-white placeholder-[#667085] focus:border-[#7C6BFF] focus:outline-none"
              />
            </div>
          </div>

          {submitting && (
            <div className="space-y-3 rounded-xl border border-[#7C6BFF]/30 bg-[#7C6BFF]/[0.06] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-white">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#7C6BFF]" />
                  Executing Forensic Pipeline
                </span>
                <span className="font-mono text-[#C4BAFF]">{uploadPct}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-gradient-to-r from-[#3B82F6] to-[#7C6BFF] transition-all duration-300"
                  style={{ width: `${uploadPct}%` }}
                />
              </div>
              <div className="space-y-1.5 pt-1">
                {PIPELINE_STAGES.map((st, idx) => (
                  <div
                    key={st}
                    className={`flex items-center gap-2 text-xs ${
                      idx <= activeStageIdx ? "text-[#EEF1F7]" : "text-[#667085]"
                    }`}
                  >
                    {idx < activeStageIdx ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : idx === activeStageIdx ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#7C6BFF]" />
                    ) : (
                      <span className="h-3.5 w-3.5 rounded-full border border-white/15" />
                    )}
                    <span>{st}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-4">
            <div className="inline-flex items-center gap-2 text-xs text-[#667085]">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Validated via magic bytes &bull; Never executed &bull; Private storage</span>
            </div>
            <button
              type="submit"
              disabled={submitting || !file}
              className="inline-flex items-center gap-2 rounded-md bg-[#7C6BFF] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#6B58F5] disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Analyzing...
                </>
              ) : (
                "Run Forensic Investigation"
              )}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleTextSubmit} className="surface-panel space-y-5 rounded-xl p-6">
          <div>
            <label className="block text-xs font-medium text-[#CBD5E1]">Investigation Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Press Release Claim & Stylometry Audit"
              className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3.5 py-2.5 text-sm text-white placeholder-[#667085] focus:border-[#7C6BFF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#CBD5E1]">
              Article, Statement, or Transcript Text
            </label>
            <textarea
              required
              rows={9}
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder="Paste text to analyze sentence burstiness, lexical diversity, citations, and extract candidate factual claims..."
              className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] p-3.5 text-sm leading-relaxed text-white placeholder-[#667085] focus:border-[#7C6BFF] focus:outline-none"
            />
            <div className="mt-1.5 flex justify-between font-mono text-[11px] text-[#667085]">
              <span>Recommended: 150+ words for meaningful stylometric burstiness</span>
              <span>{textContent.trim().split(/\s+/).filter(Boolean).length} words</span>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#CBD5E1]">
              Context Notes <span className="text-[#667085]">(optional)</span>
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Where was this text published or received?"
              className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3.5 py-2.5 text-sm text-white placeholder-[#667085] focus:border-[#7C6BFF] focus:outline-none"
            />
          </div>
          <div className="flex justify-end border-t border-white/[0.07] pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-md bg-[#7C6BFF] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#6B58F5] disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Running Text Forensics...
                </>
              ) : (
                "Analyze Text & Extract Claims"
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function NewInvestigationPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-[#0D1017]" />}>
      <NewInvestigationInner />
    </Suspense>
  );
}
