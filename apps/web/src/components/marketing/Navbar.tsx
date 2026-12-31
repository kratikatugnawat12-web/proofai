"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";
import { useAuth } from "@/lib/auth-context";

const NAV_LINKS = [
  { href: "/", label: "HOME", num: "01" },
  { href: "/dashboard/new", label: "INVESTIGATE", num: "02" },
  { href: "/about", label: "ABOUT", num: "03" },
  { href: "/about#contact", label: "CONTACT", num: "04" },
];

const EASE = [0.16, 1, 0.3, 1] as const;

export function Navbar() {
  const pathname = usePathname();
  const { session } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/[0.08] bg-[#050508]/75 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5 sm:px-8">
          <Link href="/" onClick={() => setOpen(false)} className="focus:outline-none">
            <ProofLogo size="md" />
          </Link>

          {/* Desktop 4-item Minimal Cyber Navigation */}
          <nav className="hidden items-center gap-10 md:flex" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : item.href === "/about#contact"
                  ? false
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative py-1 font-mono text-[11px] font-medium tracking-[0.2em] transition-colors ${
                    active ? "text-white" : "text-[#9499AD] hover:text-white"
                  }`}
                >
                  <span className="mr-1.5 text-[9px] text-[#FF1F8F]/80">{item.num}</span>
                  <span>{item.label}</span>
                  <span
                    className={`absolute -bottom-0.5 left-0 h-[1.5px] bg-gradient-to-r from-[#FF1F8F] via-[#8B5CF6] to-[#2563FF] transition-all duration-300 ${
                      active ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right Auth Action */}
          <div className="hidden items-center gap-4 md:flex">
            {session ? (
              <Link
                href="/dashboard"
                className="chrome-btn inline-flex items-center gap-1.5 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em]"
              >
                Console
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9499AD] transition-colors hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  href="/dashboard/new"
                  className="chrome-btn inline-flex items-center gap-1.5 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em]"
                >
                  Start
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Trigger */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center border border-white/15 bg-white/[0.03] text-white transition-colors hover:border-[#FF1F8F] md:hidden"
            aria-label="Toggle navigation menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Custom Full-Screen Mobile Navigation Overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="analog-noise fixed inset-0 z-40 flex flex-col justify-between bg-[#050508] px-6 pb-10 pt-24 md:hidden"
          >
            {/* Atmospheric background glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 top-20 h-72 w-72 rounded-full bg-[#FF1F8F]/20 blur-[100px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 bottom-20 h-72 w-72 rounded-full bg-[#2563FF]/25 blur-[100px]"
            />

            <div className="relative z-10 flex flex-col divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {NAV_LINKS.map((item, idx) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.06 + idx * 0.06, ease: EASE }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="group flex items-baseline justify-between py-5"
                  >
                    <span className="font-display text-5xl uppercase tracking-tight text-chrome transition-transform duration-200 group-hover:translate-x-2">
                      {item.label}
                    </span>
                    <span className="font-mono text-xs text-[#FF1F8F]">{item.num}</span>
                  </Link>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3, ease: EASE }}
              className="relative z-10 space-y-3"
            >
              <div className="font-hand text-lg text-[#B8FF00]">
                truth in a world of artificial reality
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href={session ? "/dashboard" : "/auth/login"}
                  onClick={() => setOpen(false)}
                  className="border border-white/20 py-3.5 text-center font-mono text-xs font-medium uppercase tracking-[0.16em] text-white"
                >
                  {session ? "Console" : "Sign In"}
                </Link>
                <Link
                  href="/dashboard/new"
                  onClick={() => setOpen(false)}
                  className="chrome-btn py-3.5 text-center font-mono text-xs font-bold uppercase tracking-[0.16em]"
                >
                  Investigate
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
