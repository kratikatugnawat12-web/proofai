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
    label: "01 // WORKSPACE",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/new", label: "New Investigation", icon: PlusCircle },
      { href: "/dashboard/investigations", label: "All Investigations", icon: FolderSearch },
    ],
  },
  {
    label: "02 // INTELLIGENCE",
    items: [
      { href: "/dashboard/image", label: "Image Intelligence", icon: ImageIcon },
      { href: "/dashboard/video", label: "Video Intelligence", icon: Film },
      { href: "/dashboard/audio", label: "Audio Intelligence", icon: AudioLines },
      { href: "/dashboard/text", label: "Text Intelligence", icon: FileText },
      { href: "/dashboard/provenance", label: "Provenance Explorer", icon: Fingerprint },
    ],
  },
  {
    label: "03 // OPERATIONS",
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
      <div className="flex min-h-screen items-center justify-center bg-[#050508]">
        <div className="chrome-surface flex items-center gap-3 px-5 py-3 font-mono text-xs uppercase tracking-[0.16em] text-[#E4E8F2]">
          <Loader2 className="h-4 w-4 animate-spin text-[#FF1F8F]" />
          <span>Authenticating workspace...</span>
        </div>
      </div>
    );
  }

  async function handleLogout() {
    await logout();
    router.push("/auth/login");
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between border-r border-white/[0.1] bg-[#06060B]">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-5">
          <Link href="/">
            <ProofLogo size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1 text-[#9499AD] hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-white/[0.08] bg-white/[0.02] px-5 py-3.5">
          <div className="truncate text-xs font-semibold text-white">
            {session.organization.name}
          </div>
          <div className="mt-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
            <span className="text-[#B8FF00]">{session.organization.plan_tier}</span>
            <span className="text-[#9499AD]">{session.organization.role}</span>
          </div>
        </div>

        <nav className="space-y-6 px-3 py-5" aria-label="Dashboard navigation">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="px-2.5 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#8B5CF6]">
                {group.label}
              </div>
              <div className="mt-2 space-y-0.5">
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
                      className={`flex items-center gap-2.5 border-l-2 px-2.5 py-2 text-xs transition-all ${
                        isActive
                          ? "border-[#FF1F8F] bg-gradient-to-r from-[#FF1F8F]/15 to-transparent font-medium text-white"
                          : "border-transparent text-[#9499AD] hover:border-white/25 hover:bg-white/[0.03] hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isActive ? "text-[#FF1F8F]" : "text-[#6E7385]"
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

      <div className="border-t border-white/[0.08] p-4">
        <div className="truncate text-xs font-medium text-white">
          {session.user.full_name}
        </div>
        <div className="truncate font-mono text-[10px] text-[#7A8094]">{session.user.email}</div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex w-full items-center justify-center gap-1.5 border border-white/[0.12] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9499AD] transition-colors hover:border-[#FF1F8F] hover:text-white"
        >
          <LogOut className="h-3 w-3" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#050508] text-[#F4F4F8]">
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-y-auto">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close overlay"
            className="flex-1 bg-black/80"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/[0.08] bg-[#050508]/85 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="border border-white/15 p-1.5 text-white hover:border-[#FF1F8F] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#9499AD]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B8FF00] shadow-[0_0_8px_#B8FF00]" />
              PROOFAI {"//"} INVESTIGATION STUDIO
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/about"
              className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-[#9499AD] hover:text-white sm:inline"
            >
              About
            </Link>
            {!session.user.email_verified && (
              <Link
                href="/dashboard/settings"
                className="hidden border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-amber-200 hover:bg-amber-500/20 sm:inline-flex"
              >
                Verify Email
              </Link>
            )}
            <Link
              href="/dashboard/new"
              className="chrome-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              New Investigation
            </Link>
          </div>
        </header>

        <main className="analog-noise flex-1 px-5 py-7 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
