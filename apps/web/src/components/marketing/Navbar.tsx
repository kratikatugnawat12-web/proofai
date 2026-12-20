"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";
import { useAuth } from "@/lib/auth-context";

const NAV_LINKS = [
  { href: "/product", label: "Product", code: "01" },
  { href: "/how-it-works", label: "How It Works", code: "02" },
  { href: "/use-cases", label: "Use Cases", code: "03" },
  { href: "/security", label: "Security", code: "04" },
  { href: "/pricing", label: "Pricing", code: "05" },
  { href: "/about", label: "About", code: "06" },
];

export function Navbar() {
  const pathname = usePathname();
  const { session } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b-2 border-[#FF168C] bg-[#080808]/95 backdrop-blur-sm">
      {/* Top underground zine issue micro-strip */}
      <div className="hidden border-b border-white/15 bg-[#080808] px-4 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A8A5A2] sm:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <span className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 bg-[#B5FF00]" />
            PROOFAI // DIGITAL CONTENT FORENSICS LABORATORY
          </span>
          <span className="flex items-center gap-3">
            <span className="text-[#FFE600]">TRUST WHAT YOU CAN VERIFY</span>
            <span>/</span>
            <span className="text-[#FF168C]">NO FAKE SCORES</span>
          </span>
        </div>
      </div>

      {/* Main Magazine Label Strip */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="focus:outline-none">
          <ProofLogo size="md" />
        </Link>

        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((item, idx) => {
            const active = pathname === item.href;
            return (
              <React.Fragment key={item.href}>
                {idx > 0 && (
                  <span className="select-none font-mono text-[10px] text-[#FF168C]/70">/</span>
                )}
                <Link
                  href={item.href}
                  className={`group relative inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] transition-all ${
                    active
                      ? "-rotate-1 border-[#080808] bg-[#B5FF00] text-[#080808] shadow-[3px_3px_0px_#FF168C]"
                      : "border-transparent text-[#F1EEE8] hover:border-[#FF168C] hover:bg-[#FF168C] hover:text-[#080808]"
                  }`}
                >
                  <span className={active ? "text-[#080808]/60" : "text-[#A8A5A2] group-hover:text-[#080808]/70"}>
                    {item.code}
                  </span>
                  <span>{item.label}</span>
                </Link>
              </React.Fragment>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {session ? (
            <Link
              href="/dashboard"
              className="punk-shadow-lime inline-flex items-center gap-1.5 border-2 border-[#080808] bg-[#FF168C] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#080808]"
            >
              Open Console
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="border-2 border-[#F1EEE8]/30 bg-[#080808] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#F1EEE8] transition-colors hover:border-[#FFE600] hover:bg-[#FFE600] hover:text-[#080808]"
              >
                Sign In
              </Link>
              <Link
                href="/auth/register"
                className="punk-shadow-blue inline-flex items-center gap-1.5 border-2 border-[#080808] bg-[#B5FF00] px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#080808]"
              >
                Start an Investigation
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center border-2 border-[#FF168C] bg-[#080808] p-2 text-[#FFE600] hover:bg-[#FF168C] hover:text-[#080808] lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Zine Drawer */}
      {open && (
        <div className="border-t-2 border-[#B5FF00] bg-[#080808] px-4 py-5 lg:hidden">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between border-2 px-3 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.14em] ${
                    active
                      ? "border-[#080808] bg-[#B5FF00] text-[#080808]"
                      : "border-white/15 bg-[#111114] text-[#F1EEE8] hover:border-[#FF168C]"
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="opacity-60">{item.code}</span>
                </Link>
              );
            })}
          </div>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-white/15 pt-4">
            {session ? (
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="border-2 border-[#080808] bg-[#FF168C] px-4 py-3 text-center font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#080808]"
              >
                Open Console &rarr;
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  onClick={() => setOpen(false)}
                  className="border-2 border-[#F1EEE8] px-4 py-2.5 text-center font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#F1EEE8]"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setOpen(false)}
                  className="border-2 border-[#080808] bg-[#B5FF00] px-4 py-3 text-center font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#080808]"
                >
                  Start an Investigation &rarr;
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
