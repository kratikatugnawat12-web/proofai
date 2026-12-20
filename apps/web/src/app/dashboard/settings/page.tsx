"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  KeyRound,
  Loader2,
  Shield,
  Trash2,
  User as UserIcon,
  Users,
} from "lucide-react";
import { apiFetch, ApiError, formatBytes } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

interface SessionItem {
  id: string;
  created_at: string;
  expires_at: string;
  revoked_at: string | null;
  active: boolean;
  ip_address: string | null;
  user_agent: string | null;
}

interface AdminOverview {
  organization: {
    id: string;
    name: string;
    slug: string;
    plan_tier: string;
    retention_days: number;
  };
  stats: {
    members_count: number;
    active_investigations: number;
    total_bytes_ingested: number;
  };
  members: {
    id: string;
    email: string;
    full_name: string;
    role: string;
    email_verified: boolean;
    last_login_at: string | null;
  }[];
  audit_logs: {
    id: string;
    action: string;
    resource_type: string;
    resource_id: string | null;
    ip_address: string | null;
    created_at: string;
  }[];
}

export default function SettingsPage() {
  const { session, refreshMe } = useAuth();
  const [tab, setTab] = useState<"profile" | "security" | "admin">("profile");

  // Profile state
  const [fullName, setFullName] = useState(session?.user.full_name || "");
  const [jobTitle, setJobTitle] = useState(session?.profile.job_title || "");
  const [department, setDepartment] = useState(session?.profile.department || "");
  const [timezone, setTimezone] = useState(session?.profile.timezone || "UTC");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Password & verification state
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [devVerifyToken, setDevVerifyToken] = useState<string | null>(null);
  const [sessions, setSessions] = useState<SessionItem[]>([]);

  // Admin state
  const [adminData, setAdminData] = useState<AdminOverview | null>(null);
  const [retentionDays, setRetentionDays] = useState(session?.organization.retention_days || 90);
  const [retentionMsg, setRetentionMsg] = useState<string | null>(null);

  const isAdmin = session?.organization.role === "owner" || session?.organization.role === "admin";

  useEffect(() => {
    if (tab === "security") {
      apiFetch<SessionItem[]>("/auth/sessions").then(setSessions).catch(() => {});
    }
    if (tab === "admin" && isAdmin) {
      apiFetch<AdminOverview>("/admin/overview")
        .then((res) => {
          setAdminData(res);
          setRetentionDays(res.organization.retention_days);
        })
        .catch(() => {});
    }
  }, [tab, isAdmin]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      await apiFetch("/auth/profile", {
        method: "PATCH",
        body: JSON.stringify({
          full_name: fullName,
          job_title: jobTitle,
          department,
          timezone,
        }),
      });
      await refreshMe();
      setProfileMsg("Profile updated and audited.");
    } catch (err) {
      setProfileMsg(err instanceof ApiError ? err.message : "Failed to save profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    try {
      await apiFetch("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({ current_password: curPw, new_password: newPw }),
      });
      setCurPw("");
      setNewPw("");
      setPwMsg("Password updated successfully.");
    } catch (err) {
      setPwMsg(err instanceof ApiError ? err.message : "Could not change password.");
    }
  }

  async function resendVerification() {
    const res = await apiFetch<{ dev_email_verification_token?: string }>(
      "/auth/resend-verification",
      { method: "POST" }
    );
    if (res.dev_email_verification_token) {
      setDevVerifyToken(res.dev_email_verification_token);
    }
  }

  async function revokeSession(id: string) {
    await apiFetch(`/auth/sessions/${id}`, { method: "DELETE" });
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, active: false } : s)));
  }

  async function updateRetention(e: React.FormEvent) {
    e.preventDefault();
    setRetentionMsg(null);
    try {
      await apiFetch("/admin/retention", {
        method: "PATCH",
        body: JSON.stringify({ retention_days: Number(retentionDays) }),
      });
      await refreshMe();
      setRetentionMsg(`Organization retention policy updated to ${retentionDays} days.`);
    } catch (err) {
      setRetentionMsg(err instanceof ApiError ? err.message : "Update failed.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Settings &amp; Administration
        </h1>
        <p className="mt-1 text-sm text-[#98A2B3]">
          Manage your analyst profile, session security, retention controls, and organization audit logs.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-white/[0.08]">
        {[
          { id: "profile", label: "Account Profile", icon: UserIcon },
          { id: "security", label: "Security & Sessions", icon: KeyRound },
          ...(isAdmin ? [{ id: "admin", label: "Organization & Audit Logs", icon: Shield }] : []),
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-medium transition-colors ${
                active
                  ? "border-[#7C6BFF] text-white"
                  : "border-transparent text-[#98A2B3] hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "profile" && (
        <form onSubmit={saveProfile} className="surface-panel space-y-4 rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
            <div>
              <div className="text-sm font-semibold text-white">{session?.user.email}</div>
              <div className="mt-0.5 text-xs text-[#98A2B3]">
                Email Verification:{" "}
                {session?.user.email_verified ? (
                  <span className="text-emerald-400">Verified</span>
                ) : (
                  <span className="text-amber-300">Pending Verification</span>
                )}
              </div>
            </div>
            {!session?.user.email_verified && (
              <button
                type="button"
                onClick={() => void resendVerification()}
                className="rounded-md border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
              >
                Issue Verification Token
              </button>
            )}
          </div>

          {devVerifyToken && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
              Token generated:{" "}
              <Link
                href={`/auth/verify-email?token=${encodeURIComponent(devVerifyToken)}`}
                className="font-mono underline"
              >
                Click to verify email now
              </Link>
            </div>
          )}

          {profileMsg && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>{profileMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1]">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3 py-2 text-sm text-white focus:border-[#7C6BFF] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1]">Job Title</label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Lead Forensic Analyst"
                className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3 py-2 text-sm text-white focus:border-[#7C6BFF] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1]">Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Threat Intelligence / Investigative Desk"
                className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3 py-2 text-sm text-white focus:border-[#7C6BFF] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1]">Timezone</label>
              <input
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3 py-2 text-sm text-white focus:border-[#7C6BFF] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-md bg-[#7C6BFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#6B58F5] disabled:opacity-50"
            >
              {savingProfile && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Profile
            </button>
          </div>
        </form>
      )}

      {tab === "security" && (
        <div className="space-y-6">
          <form onSubmit={changePassword} className="surface-panel space-y-4 rounded-xl p-6">
            <h2 className="text-sm font-semibold text-white">Change Password</h2>
            {pwMsg && (
              <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-3 text-xs text-blue-200">
                {pwMsg}
              </div>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-[#CBD5E1]">Current Password</label>
                <input
                  type="password"
                  required
                  value={curPw}
                  onChange={(e) => setCurPw(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3 py-2 text-sm text-white focus:border-[#7C6BFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD5E1]">New Password (min 10 chars)</label>
                <input
                  type="password"
                  required
                  minLength={10}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-white/10 bg-[#080B10] px-3 py-2 text-sm text-white focus:border-[#7C6BFF] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-md bg-[#7C6BFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#6B58F5]"
              >
                Update Password
              </button>
            </div>
          </form>

          <div className="surface-card rounded-xl p-6">
            <h2 className="text-sm font-semibold text-white">Refresh Token Sessions</h2>
            <p className="mt-1 text-xs text-[#98A2B3]">
              Active and revoked authentication sessions recorded for your account.
            </p>
            <div className="mt-4 divide-y divide-white/[0.06]">
              {sessions.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                  <div>
                    <div className="font-mono text-white">
                      {s.ip_address || "Local"} &bull;{" "}
                      <span className={s.active ? "text-emerald-400" : "text-[#667085]"}>
                        {s.active ? "ACTIVE" : "REVOKED"}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate max-w-md text-[11px] text-[#667085]">
                      {s.user_agent || "HTTP Client"} &bull; Created {new Date(s.created_at).toLocaleString()}
                    </div>
                  </div>
                  {s.active && (
                    <button
                      type="button"
                      onClick={() => void revokeSession(s.id)}
                      className="inline-flex items-center gap-1 rounded border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-[11px] text-red-200 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-3 w-3" /> Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "admin" && isAdmin && (
        <div className="space-y-6">
          {!adminData ? (
            <div className="py-10 text-center">
              <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#7C6BFF]" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="surface-card rounded-xl p-4">
                  <div className="font-mono text-[10px] uppercase text-[#667085]">Workspace Members</div>
                  <div className="mt-2 text-2xl font-semibold text-white">
                    {adminData.stats.members_count}
                  </div>
                </div>
                <div className="surface-card rounded-xl p-4">
                  <div className="font-mono text-[10px] uppercase text-[#667085]">Active Investigations</div>
                  <div className="mt-2 text-2xl font-semibold text-white">
                    {adminData.stats.active_investigations}
                  </div>
                </div>
                <div className="surface-card rounded-xl p-4">
                  <div className="font-mono text-[10px] uppercase text-[#667085]">Total Data Ingested</div>
                  <div className="mt-2 font-mono text-2xl font-semibold text-white">
                    {formatBytes(adminData.stats.total_bytes_ingested)}
                  </div>
                </div>
              </div>

              <form onSubmit={updateRetention} className="surface-panel rounded-xl p-5">
                <h2 className="text-sm font-semibold text-white">Data Retention Policy</h2>
                <p className="mt-1 text-xs text-[#98A2B3]">
                  Configure how long investigation artifacts are retained for {adminData.organization.name}.
                </p>
                {retentionMsg && (
                  <div className="mt-3 rounded border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-200">
                    {retentionMsg}
                  </div>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <input
                    type="number"
                    min={7}
                    max={730}
                    value={retentionDays}
                    onChange={(e) => setRetentionDays(Number(e.target.value))}
                    className="w-28 rounded-md border border-white/10 bg-[#080B10] px-3 py-2 font-mono text-sm text-white focus:border-[#7C6BFF] focus:outline-none"
                  />
                  <span className="text-xs text-[#98A2B3]">days (7 – 730)</span>
                  <button
                    type="submit"
                    className="rounded-md bg-[#7C6BFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#6B58F5]"
                  >
                    Update Retention
                  </button>
                </div>
              </form>

              <div className="surface-card rounded-xl p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Users className="h-4 w-4 text-[#7C6BFF]" /> Organization Members
                </div>
                <div className="mt-3 divide-y divide-white/[0.06] text-xs">
                  {adminData.members.map((m) => (
                    <div key={m.id} className="flex items-center justify-between py-2.5">
                      <div>
                        <div className="font-medium text-white">{m.full_name}</div>
                        <div className="text-[#667085]">{m.email}</div>
                      </div>
                      <span className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] uppercase text-[#CBD5E1]">
                        {m.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="surface-card rounded-xl p-5">
                <h2 className="text-sm font-semibold text-white">Security Audit Log (Latest 40)</h2>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-white/[0.07] font-mono text-[10px] uppercase text-[#667085]">
                      <tr>
                        <th className="pb-2 pr-3">Action</th>
                        <th className="pb-2 pr-3">Resource</th>
                        <th className="pb-2 pr-3">IP</th>
                        <th className="pb-2">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05] font-mono text-[11px]">
                      {adminData.audit_logs.map((log) => (
                        <tr key={log.id}>
                          <td className="py-2 pr-3 text-[#C4BAFF]">{log.action}</td>
                          <td className="py-2 pr-3 text-[#CBD5E1]">
                            {log.resource_type}
                            {log.resource_id ? `:${log.resource_id.slice(0, 8)}` : ""}
                          </td>
                          <td className="py-2 pr-3 text-[#98A2B3]">{log.ip_address || "—"}</td>
                          <td className="py-2 text-[#667085]">
                            {new Date(log.created_at).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
