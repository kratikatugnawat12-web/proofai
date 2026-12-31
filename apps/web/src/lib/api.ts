"use client";

export interface AuthMeResponse {
  user: {
    id: string;
    email: string;
    full_name: string;
    email_verified: boolean;
    mfa_enabled: boolean;
    last_login_at: string | null;
    created_at: string;
  };
  profile: {
    job_title: string | null;
    department: string | null;
    timezone: string;
    default_retention_days: number;
    email_notifications_enabled: boolean;
  };
  organization: {
    id: string;
    name: string;
    slug: string;
    plan_tier: string;
    retention_days: number;
    role: string;
  };
  workspace: {
    id: string;
    name: string;
    slug: string;
  };
  subscription: {
    plan_tier: string;
    status: string;
    monthly_investigation_limit: number;
    max_upload_mb: number;
  };
  access_token?: string;
  dev_email_verification_token?: string;
  verification_email_sent?: boolean;
  email_delivery_status?: string;
}

export interface EmailTransportStatus {
  configured: boolean;
  provider: string;
  provider_label: string;
  smtp_host: string;
  smtp_port: number;
  from_name: string;
  from_address: string | null;
  reply_to: string | null;
  setup_hint: string | null;
}

export interface PlanTier {
  id: string;
  name: string;
  tagline: string;
  monthly_price_usd: number | null;
  annual_price_usd: number | null;
  monthly_investigation_limit: number;
  max_upload_mb: number;
  retention_days: number;
  api_access: boolean;
  contextual_verification: boolean;
  pdf_reports: boolean;
  team_seats: number;
  highlighted: boolean;
  features: string[];
  checkout_configured: boolean;
}

export interface DetectionModelInfo {
  id: string;
  key: string;
  name: string;
  version: string;
  modality: string;
  model_type: string;
  provider: string;
  status: string;
  limitations_summary: string;
  metadata: Record<string, unknown>;
}

export interface DashboardOverviewResponse {
  metrics: {
    total_investigations: number;
    completed_investigations: number;
    processing_investigations: number;
    failed_investigations: number;
    provenance_verified_count: number;
    c2pa_detected_count: number;
  };
  modality_distribution: { modality: string; count: number }[];
  assessment_distribution: { assessment: string; count: number }[];
  recent_activity: {
    id: string;
    reference_code: string;
    title: string;
    modality: string;
    status: string;
    overall_assessment: string | null;
    progress_pct: number;
    created_at: string;
    completed_at: string | null;
  }[];
  usage: {
    period_month: string;
    investigations_used: number;
    investigations_limit: number;
    bytes_ingested: number;
    max_upload_mb: number;
    plan_tier: string;
  };
  models: DetectionModelInfo[];
}

export interface InvestigationListItem {
  id: string;
  reference_code: string;
  title: string;
  description: string | null;
  modality: string;
  status: string;
  progress_pct: number;
  current_stage: string;
  overall_assessment: string | null;
  summary_verdict_note: string | null;
  created_at: string;
  completed_at: string | null;
  file: {
    original_filename: string;
    detected_mime_type: string;
    file_size_bytes: number;
    sha256_hash: string;
  } | null;
}

export interface InvestigationDetail {
  id: string;
  reference_code: string;
  title: string;
  description: string | null;
  modality: string;
  status: string;
  progress_pct: number;
  current_stage: string;
  overall_assessment: string | null;
  summary_verdict_note: string | null;
  evidence_summary: {
    overall_assessment?: string;
    assessment_label?: string;
    assessment_tone?: string;
    confidence_band?: string;
    reasoning?: string[];
    pillars?: {
      detection_evidence?: Record<string, unknown>[];
      metadata_evidence?: Record<string, unknown>[];
      provenance_evidence?: Record<string, unknown>[];
      contextual_evidence?: Record<string, unknown>[];
    };
    limitations?: string[];
    models_unavailable_count?: number;
  };
  error_message: string | null;
  created_at: string;
  started_at: string | null;
  completed_at: string | null;
  file: {
    id: string;
    original_filename: string;
    sanitized_filename: string;
    detected_mime_type: string;
    declared_extension: string;
    file_size_bytes: number;
    sha256_hash: string;
    sha512_hash: string;
    malware_scan_status: string;
    malware_scan_detail: string | null;
  } | null;
  jobs: {
    id: string;
    stage_name: string;
    status: string;
    duration_ms: number;
    error_message: string | null;
    started_at: string | null;
    completed_at: string | null;
  }[];
  analysis_results: {
    id: string;
    module_name: string;
    model_name: string;
    model_version: string;
    execution_status: string;
    prediction_label: string | null;
    confidence_score: number | null;
    confidence_band: string | null;
    observations: Record<string, unknown>;
    artifacts: Record<string, unknown>;
    technical_explanation: string;
    limitations: string[];
    duration_ms: number;
    analyzed_at: string;
  }[];
  evidence_items: {
    id: string;
    category: string;
    severity: string;
    title: string;
    detail: string;
    metric_value: string | null;
    location: Record<string, unknown> | null;
  }[];
  provenance: {
    c2pa_detected: boolean;
    verification_status: string;
    signature_valid: boolean | null;
    claim_generator: string | null;
    issuer: string | null;
    signing_time: string | null;
    actions: Record<string, unknown>[];
    assertions: Record<string, unknown>;
    limitations_note: string;
  } | null;
  claims: {
    id: string;
    claim_text: string;
    context_snippet: string | null;
    verification_status: string;
    rationale: string;
    sources: {
      id: string;
      title: string;
      url: string;
      domain: string;
      publisher: string | null;
      stance: string;
      credibility_notes: string | null;
      excerpt: string | null;
      retrieval_method: string;
    }[];
  }[];
  citations: {
    id: string;
    title: string;
    url: string;
    domain: string;
    stance: string;
  }[];
  reports: {
    id: string;
    format: string;
    report_version: number;
    sha256_hash: string;
    created_at: string;
  }[];
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const API_BASE = "/api/v1";

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  retryOnAuth = true
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (res.status === 401 && retryOnAuth && !path.startsWith("/auth/")) {
    const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });
    if (refreshRes.ok) {
      return apiFetch<T>(path, options, false);
    }
  }

  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (typeof errBody?.detail === "string") {
        detail = errBody.detail;
      } else if (Array.isArray(errBody?.detail) && errBody.detail[0]?.msg) {
        detail = errBody.detail[0].msg;
      }
    } catch {
      // ignore json parse error
    }
    throw new ApiError(detail, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

export function uploadInvestigationWithProgress(
  formData: FormData,
  onProgress: (pct: number) => void,
  retryOnAuth = true
): Promise<{
  id: string;
  reference_code: string;
  title: string;
  modality: string;
  status: string;
}> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE}/investigations`, true);
    xhr.withCredentials = true;

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        const pct = Math.min(95, Math.round((ev.loaded / ev.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = async () => {
      if (xhr.status === 401 && retryOnAuth) {
        try {
          const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
            method: "POST",
            credentials: "include",
          });
          if (refreshRes.ok) {
            const retried = await uploadInvestigationWithProgress(formData, onProgress, false);
            resolve(retried);
            return;
          }
        } catch {
          // fall through to error
        }
      }
      try {
        const parsed = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress(100);
          resolve(parsed);
        } else {
          reject(new ApiError(parsed?.detail || `Upload failed (${xhr.status})`, xhr.status));
        }
      } catch {
        reject(new ApiError(`Upload failed (${xhr.status})`, xhr.status));
      }
    };

    xhr.onerror = () => reject(new ApiError("Network error while uploading file.", 0));
    xhr.send(formData);
  });
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

export function formatAssessmentMeta(assessment: string | null | undefined): {
  label: string;
  className: string;
} {
  switch (assessment) {
    case "provenance_verified":
      return {
        label: "Provenance Verified",
        className: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30 font-medium",
      };
    case "ai_generated_indicators":
      return {
        label: "AI-Generated Indicators",
        className: "bg-amber-500/10 text-amber-200 border-amber-500/30 font-medium",
      };
    case "potentially_manipulated":
      return {
        label: "Potentially Manipulated",
        className: "bg-red-500/10 text-red-300 border-red-500/30 font-medium",
      };
    case "potentially_misleading":
      return {
        label: "Potentially Misleading",
        className: "bg-red-500/10 text-red-300 border-red-500/30 font-medium",
      };
    case "contextually_disputed":
      return {
        label: "Contextually Disputed",
        className: "bg-amber-500/10 text-amber-200 border-amber-500/30 font-medium",
      };
    case "insufficient_evidence":
      return {
        label: "Insufficient Evidence",
        className: "bg-white/[0.05] text-[#D4D4D8] border-white/15 font-medium",
      };
    case "authenticity_unverified":
      return {
        label: "Authenticity Unverified",
        className: "bg-white/[0.05] text-[#A1A1AA] border-white/15 font-medium",
      };
    default:
      return {
        label: "Processing",
        className: "bg-blue-500/10 text-blue-300 border-blue-500/30 font-medium",
      };
  }
}
