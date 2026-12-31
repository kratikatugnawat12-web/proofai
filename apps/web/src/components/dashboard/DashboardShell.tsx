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
    label: "Forensic Pipelines",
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
      <div className="flex min-h-screen items-center justify-center bg-[#09090B]">
        <div className="flex items-center gap-3 border border-white/15 bg-[#111114] px-5 py-3 font-mono text-xs uppercase tracking-[0.14em] text-[#A1A1AA]">
          <Loader2 className="h-4 w-4 animate-spin text-[#FAFAFA]" />
          <span>Authenticating session...</span>
        </div>
      </div>
    );
  }

  async function handleLogout() {
    await logout();
    router.push("/auth/login");
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between border-r border-white/[0.08] bg-[#09090B]">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-5">
          <Link href="/">
            <ProofLogo size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1 text-[#A1A1AA] hover:text-[#FAFAFA] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-white/[0.08] px-5 py-3.5">
          <div className="truncate text-xs font-medium text-[#FAFAFA]">
            {session.organization.name}
          </div>
          <div className="mt-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#71717A]">
            <span>{session.organization.plan_tier}</span>
            <span>{session.organization.role}</span>
          </div>
        </div>

        <nav className="space-y-6 px-3 py-5" aria-label="Dashboard navigation">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="px-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717A]">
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
                      className={`flex items-center gap-2.5 px-2.5 py-2 text-xs transition-colors ${
                        isActive
                          ? "bg-white/[0.09] font-medium text-[#FAFAFA]"
                          : "text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#FAFAFA]"
                      }`}
                    >
                      <Icon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isActive ? "text-[#FAFAFA]" : "text-[#71717A]"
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
        <div className="truncate text-xs font-medium text-[#FAFAFA]">
          {session.user.full_name}
        </div>
        <div className="truncate font-mono text-[10px] text-[#71717A]">{session.user.email}</div>
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={handleLogout}
            className="flex flex-1 items-center justify-center gap-1.5 border border-white/[0.12] px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#A1A1AA] transition-colors hover:border-white/30 hover:text-[#FAFAFA]"
          >
            <LogOut className="h-3 w-3" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#09090B] text-[#FAFAFA]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shrink-0">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Close overlay"
            className="flex-1 bg-black/75"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/[0.08] bg-[#09090B]/92 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-1.5 text-[#A1A1AA] hover:text-[#FAFAFA] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#71717A]">
              Forensic Console
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/about"
              className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-[#71717A] transition-colors hover:text-[#FAFAFA] sm:inline"
            >
              About
            </Link>
            {!session.user.email_verified && (
              <Link
                href="/dashboard/settings"
                className="hidden border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-amber-200 hover:bg-amber-500/20 sm:inline-flex"
              >
                Verify Email
              </Link>
            )}
            <Link
              href="/dashboard/new"
              className="inline-flex items-center gap-1.5 border border-[#FAFAFA] bg-[#FAFAFA] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#09090B] transition-colors hover:bg-transparent hover:text-[#FAFAFA]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              New Investigation
            </Link>
          </div>
        </header>

        <main className="flex-1 px-5 py-7 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
