"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ProofLogo } from "@/components/brand/ProofLogo";
import { useAuth } from "@/lib/auth-context";

const NAV_LINKS = [
  { href: "/", label: "HOME" },
  { href: "/product", label: "PLATFORM" },
  { href: "/about", label: "ABOUT" },
  { href: "/about#contact", label: "CONTACT" },
];

export function Navbar({ theme = "dark" }: { theme?: "dark" | "light" }) {
  const pathname = usePathname();
  const { session } = useAuth();
  const [open, setOpen] = useState(false);

  const isLight = theme === "light";

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors ${
        isLight
          ? "border-[#E4E4E7] bg-[#FAFAFA]/92 text-[#0A0A0A]"
          : "border-white/[0.08] bg-[#09090B]/92 text-[#FAFAFA]"
      } backdrop-blur-md`}
    >
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-6 sm:px-10">
        <Link href="/" className="focus:outline-none">
          <ProofLogo size="md" inverted={isLight} />
        </Link>

        {/* Clean 4-item Swiss Navigation */}
        <nav
          className="hidden items-center gap-9 md:flex"
          aria-label="Primary navigation"
        >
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
                className={`relative text-[11px] font-medium tracking-[0.18em] transition-colors ${
                  active
                    ? isLight
                      ? "text-[#0A0A0A]"
                      : "text-[#FAFAFA]"
                    : isLight
                    ? "text-[#71717A] hover:text-[#0A0A0A]"
                    : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className={`absolute -bottom-[22px] left-0 right-0 h-px ${
                      isLight ? "bg-[#0A0A0A]" : "bg-[#FAFAFA]"
                    }`}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Action */}
        <div className="hidden items-center gap-5 md:flex">
          {session ? (
            <Link
              href="/dashboard"
              className={`inline-flex items-center gap-1.5 border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                isLight
                  ? "border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFAFA] hover:bg-transparent hover:text-[#0A0A0A]"
                  : "border-[#FAFAFA] bg-[#FAFAFA] text-[#09090B] hover:bg-transparent hover:text-[#FAFAFA]"
              }`}
            >
              Console
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/auth/login"
                className={`text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  isLight
                    ? "text-[#71717A] hover:text-[#0A0A0A]"
                    : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                }`}
              >
                Sign In
              </Link>
              <Link
                href="/dashboard/new"
                className={`inline-flex items-center gap-1.5 border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                  isLight
                    ? "border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFAFA] hover:bg-transparent hover:text-[#0A0A0A]"
                    : "border-[#FAFAFA] bg-[#FAFAFA] text-[#09090B] hover:bg-transparent hover:text-[#FAFAFA]"
                }`}
              >
                Start
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`inline-flex items-center justify-center p-2 md:hidden ${
            isLight ? "text-[#0A0A0A]" : "text-[#FAFAFA]"
          }`}
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div
          className={`border-t px-6 py-6 md:hidden ${
            isLight
              ? "border-[#E4E4E7] bg-[#FAFAFA] text-[#0A0A0A]"
              : "border-white/[0.08] bg-[#09090B] text-[#FAFAFA]"
          }`}
        >
          <nav className="flex flex-col gap-4">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="font-display text-lg font-medium tracking-[0.06em]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div
            className={`mt-6 flex flex-col gap-3 border-t pt-6 ${
              isLight ? "border-[#E4E4E7]" : "border-white/[0.08]"
            }`}
          >
            {session ? (
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className={`py-3 text-center text-xs font-medium uppercase tracking-[0.16em] ${
                  isLight ? "bg-[#0A0A0A] text-[#FAFAFA]" : "bg-[#FAFAFA] text-[#09090B]"
                }`}
              >
                Open Console
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  onClick={() => setOpen(false)}
                  className={`border py-3 text-center text-xs font-medium uppercase tracking-[0.16em] ${
                    isLight ? "border-[#D4D4D8] text-[#0A0A0A]" : "border-white/15 text-[#FAFAFA]"
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  href="/dashboard/new"
                  onClick={() => setOpen(false)}
                  className={`py-3 text-center text-xs font-medium uppercase tracking-[0.16em] ${
                    isLight ? "bg-[#0A0A0A] text-[#FAFAFA]" : "bg-[#FAFAFA] text-[#09090B]"
                  }`}
                >
                  Start Investigation
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
