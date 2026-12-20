"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AudioLines,
  CreditCard,
  FileBarChart2,
  FileText,
  Film,
  Fingerprint,
  FolderSearch,
  Image as ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  PlusCircle,
  Settings,
  X,
} from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";
import { useAuth } from "@/lib/auth-context";

const SIDEBAR_GROUPS = [
  {
    label: "Workspace",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/new", label: "New Investigation", icon: PlusCircle },
      { href: "/dashboard/investigations", label: "All Investigations", icon: FolderSearch },
    ],
  },
  {
    label: "Forensic Intelligence",
    items: [
      { href: "/dashboard/image", label: "Image Intelligence", icon: ImageIcon },
      { href: "/dashboard/video", label: "Video Intelligence", icon: Film },
      { href: "/dashboard/audio", label: "Audio Intelligence", icon: AudioLines },
      { href: "/dashboard/text", label: "Text Intelligence", icon: FileText },
      { href: "/dashboard/provenance", label: "Provenance Explorer", icon: Fingerprint },
    ],
  },
  {
    label: "Operations",
    items: [
      { href: "/dashboard/reports", label: "Reports", icon: FileBarChart2 },
      { href: "/dashboard/billing", label: "Usage & Billing", icon: CreditCard },
      { href: "/dashboard/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !session) {
      router.replace("/auth/login");
    }
  }, [loading, session, router]);

  if (loading || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07090D]">
        <div className="flex items-center gap-3 text-xs font-mono text-[#98A2B3]">
          <Loader2 className="h-4 w-4 animate-spin text-[#7C6BFF]" />
          <span>AUTHENTICATING WORKSPACE SESSION...</span>
        </div>
      </div>
    );
  }

  async function handleLogout() {
    await logout();
    router.push("/auth/login");
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#090C12] border-r border-white/[0.07]">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-white/[0.07] px-5">
          <Link href="/dashboard">
            <ProofLogo size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="text-[#98A2B3] hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-4 py-3 border-b border-white/[0.06]">
          <div className="truncate text-xs font-semibold text-white">
            {session.organization.name}
          </div>
          <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.1em] text-[#667085]">
            <span>{session.organization.plan_tier} TIER</span>
            <span className="text-[#7C6BFF]">{session.organization.role}</span>
          </div>
        </div>

        <nav className="space-y-5 px-3 py-4" aria-label="Dashboard navigation">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="px-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#667085]">
                {group.label}
              </div>
              <div className="mt-1.5 space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                        isActive
                          ? "bg-[#7C6BFF]/16 text-white border border-[#7C6BFF]/30"
                          : "border border-transparent text-[#98A2B3] hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? "text-[#7C6BFF]" : "text-[#667085]"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-white/[0.07] p-3">
        <div className="rounded-lg border border-white/[0.06] bg-[#0D1017] p-3">
          <div className="truncate text-xs font-medium text-white">
            {session.user.full_name}
          </div>
          <div className="truncate text-[11px] text-[#667085]">{session.user.email}</div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded border border-white/10 bg-white/[0.02] px-2.5 py-1.5 text-[11px] font-medium text-[#CBD5E1] transition-colors hover:border-red-500/35 hover:bg-red-500/10 hover:text-red-200"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#07090D] text-[#EEF1F7]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close overlay"
            className="flex-1 bg-black/70"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/[0.07] bg-[#07090D]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md border border-white/10 p-1.5 text-[#98A2B3] hover:text-white lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#667085]">
              PROOFAI INTELLIGENCE CONSOLE
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!session.user.email_verified && (
              <Link
                href="/dashboard/settings"
                className="hidden rounded border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[10px] uppercase text-amber-300 hover:bg-amber-500/20 sm:inline-flex"
              >
                Verify Email
              </Link>
            )}
            <Link
              href="/dashboard/new"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#7C6BFF] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#6B58F5]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              New Investigation
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
