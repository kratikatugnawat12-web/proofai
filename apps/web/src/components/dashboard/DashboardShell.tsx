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
    label: "02 // FORENSIC LAB",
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
      <div className="flex min-h-screen items-center justify-center bg-[#080808]">
        <div className="flex items-center gap-3 border-2 border-[#B5FF00] bg-[#0D0D10] px-5 py-3 font-mono text-xs font-bold uppercase text-[#B5FF00] shadow-[5px_5px_0px_#FF168C]">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>AUTHENTICATING FORENSIC LAB SESSION...</span>
        </div>
      </div>
    );
  }

  async function handleLogout() {
    await logout();
    router.push("/auth/login");
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between border-r-2 border-[#FF168C] bg-[#080808]">
      <div>
        <div className="flex h-16 items-center justify-between border-b-2 border-white/15 px-4">
          <Link href="/dashboard">
            <ProofLogo size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="border border-white/20 p-1 text-[#FFE600] hover:bg-[#FF168C] hover:text-[#080808] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b-2 border-white/15 bg-[#101014] px-4 py-3">
          <div className="truncate font-mono text-xs font-bold uppercase text-[#F1EEE8]">
            {session.organization.name}
          </div>
          <div className="mt-1 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.12em]">
            <span className="bg-[#FFE600] px-1.5 py-0.5 text-[#080808]">
              {session.organization.plan_tier}
            </span>
            <span className="text-[#B5FF00]">{session.organization.role}</span>
          </div>
        </div>

        <nav className="space-y-5 px-3 py-4" aria-label="Dashboard navigation">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="px-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#FF168C]">
                {group.label}
              </div>
              <div className="mt-1.5 space-y-1">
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
                      className={`flex items-center gap-2.5 border-2 px-2.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] transition-all ${
                        isActive
                          ? "border-[#080808] bg-[#B5FF00] text-[#080808] shadow-[4px_4px_0px_#FF168C]"
                          : "border-transparent text-[#D2CEC8] hover:border-[#FF168C] hover:bg-[#131318] hover:text-[#F1EEE8]"
                      }`}
                    >
                      <Icon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isActive ? "text-[#080808]" : "text-[#A8A5A2]"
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

      <div className="border-t-2 border-white/15 p-3">
        <div className="border-2 border-white/15 bg-[#0F0F13] p-3">
          <div className="truncate font-mono text-xs font-bold text-[#F1EEE8]">
            {session.user.full_name}
          </div>
          <div className="truncate font-mono text-[10px] text-[#A8A5A2]">{session.user.email}</div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 border-2 border-white/20 bg-[#080808] px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#F1EEE8] transition-colors hover:border-[#E51B32] hover:bg-[#E51B32] hover:text-[#F1EEE8]"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#080808] text-[#F1EEE8]">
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
            className="flex-1 bg-black/80"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b-2 border-[#B5FF00] bg-[#080808]/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="border-2 border-[#FF168C] p-1.5 text-[#FFE600] hover:bg-[#FF168C] hover:text-[#080808] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#B5FF00]">
              <span className="inline-block h-2 w-2 bg-[#FF168C]" />
              PROOFAI // FORENSIC WORKSTATION
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!session.user.email_verified && (
              <Link
                href="/dashboard/settings"
                className="hidden border-2 border-[#080808] bg-[#FFE600] px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#080808] hover:bg-[#FF168C] sm:inline-flex"
              >
                Verify Email
              </Link>
            )}
            <Link
              href="/dashboard/new"
              className="punk-shadow-pink inline-flex items-center gap-1.5 border-2 border-[#080808] bg-[#B5FF00] px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#080808]"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              New Investigation
            </Link>
          </div>
        </header>

        <main className="xerox-noise flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
