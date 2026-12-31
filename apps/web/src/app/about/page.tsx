"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Github,
  X,
} from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { SpatialUniverseCanvas } from "@/components/cyber/SpatialUniverseCanvas";
import { EditorialReveal, HairlineRule } from "@/components/editorial/MotionPrimitives";
import { PORTFOLIO_DATA, PortfolioProject } from "@/lib/portfolio-data";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function AboutPortfolioPage() {
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedProject(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = selectedProject ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedProject]);

  function copyValue(label: string, val: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(val);
      setCopiedLabel(label);
      setTimeout(() => setCopiedLabel(null), 1800);
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#050508] text-[#F4F4F8]">
      <Navbar />

      {/* ==================================================
          01 — Y2K FUTURISTIC EDITORIAL HERO
         ================================================== */}
      <section className="relative overflow-hidden pt-20">
        <SpatialUniverseCanvas variant="about" className="z-0 opacity-75" />
        <div
          aria-hidden="true"
          className="analog-noise pointer-events-none absolute inset-0 z-[1]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#050508]/60 via-transparent to-[#050508]"
        />

        <div className="relative z-10 mx-auto max-w-[1400px] px-5 pb-20 pt-8 sm:px-8 md:pb-28">
          {/* Top Portfolio Micro-Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.1] pb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-[#9499AD]">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-white transition-colors hover:text-[#FF1F8F]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>BACK TO PROOFAI</span>
            </Link>
            <div className="flex flex-wrap items-center gap-5">
              <a href="#about-me" className="hover:text-[#FF1F8F]">02 About</a>
              <a href="#education" className="hover:text-[#2563FF]">03 Education</a>
              <a href="#skills" className="hover:text-[#8B5CF6]">04 Skills</a>
              <a href="#projects" className="hover:text-[#B8FF00]">05 Projects</a>
              <a href="#experience" className="hover:text-[#FF1F8F]">06 Experience</a>
              <a href="#contact" className="hover:text-white">07 Contact</a>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 items-end gap-12 lg:grid-cols-12">
            {/* Left Monumental Name & Intro */}
            <div className="lg:col-span-8">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: EASE }}
                className="mb-6 flex flex-wrap items-center gap-4"
              >
                <span className="border border-[#FF1F8F]/50 bg-[#FF1F8F]/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#FF1F8F]">
                  01 {"//"} PERSONAL PORTFOLIO
                </span>
                <span className="font-hand text-xl text-[#B8FF00]">
                  creator of proofai
                </span>
              </motion.div>

              <h1 className="select-none uppercase leading-[0.87]">
                <span className="block overflow-hidden">
                  <motion.span
                    initial={{ y: "110%" }}
                    animate={{ y: "0%" }}
                    transition={{ duration: 0.8, delay: 0.04, ease: EASE }}
                    className="block font-display text-[clamp(3.6rem,11vw,9.5rem)] tracking-[-0.02em] text-chrome"
                  >
                    {PORTFOLIO_DATA.nameFirst}
                  </motion.span>
                </span>
                <span className="block overflow-hidden">
                  <motion.span
                    initial={{ y: "110%" }}
                    animate={{ y: "0%" }}
                    transition={{ duration: 0.85, delay: 0.14, ease: EASE }}
                    className="block font-display text-[clamp(3.6rem,11vw,9.5rem)] tracking-[-0.02em] text-[#FF1F8F] drop-shadow-[0_0_28px_rgba(255,31,143,0.35)]"
                  >
                    {PORTFOLIO_DATA.nameLast}
                  </motion.span>
                </span>
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.25, ease: EASE }}
                className="mt-7 font-syne text-xl font-bold tracking-[-0.01em] text-white sm:text-2xl md:text-3xl"
              >
                {PORTFOLIO_DATA.tagline}
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.34, ease: EASE }}
                className="mt-5 max-w-2xl text-sm leading-relaxed text-[#B4B9CC] sm:text-base"
              >
                {PORTFOLIO_DATA.introduction}
              </motion.p>
            </div>

            {/* Right — Cropped Cyber-Editorial Portrait Frame */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.28, ease: EASE }}
              className="lg:col-span-4"
            >
              <div className="group relative overflow-hidden border border-white/15 bg-[#0A0A12]">
                <div className="halftone-dots pointer-events-none absolute inset-0 z-10 opacity-30 mix-blend-screen" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/art/cyber-editorial.jpg"
                  alt="Kratika Tugnawat cyber-editorial artwork"
                  className="aspect-[4/5] w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 z-20 border-t border-white/15 bg-[#050508]/85 p-4 backdrop-blur-md">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
                    <span className="text-white">KRATIKA TUGNAWAT</span>
                    <span className="text-[#B8FF00]">B.TECH CSDS</span>
                  </div>
                  <div className="mt-1 text-[11px] text-[#9499AD]">
                    Full-Stack · Data Science · Applied AI
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <HairlineRule />

        {/* ==================================================
            02 — ABOUT ME
           ================================================== */}
        <section id="about-me" className="relative scroll-mt-20 py-20 md:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <EditorialReveal className="lg:col-span-4">
              <div className="font-display text-7xl leading-none text-outline-chrome opacity-45">
                02
              </div>
              <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF1F8F]">
                ABOUT ME
              </div>
              <h2 className="mt-3 font-syne text-3xl font-extrabold uppercase leading-tight text-white">
                Engineering with vision &amp; craft.
              </h2>
            </EditorialReveal>

            <div className="space-y-8 lg:col-span-8">
              <EditorialReveal delay={0.06}>
                <p className="font-syne text-xl font-bold leading-snug text-chrome sm:text-2xl">
                  {PORTFOLIO_DATA.about.lead}
                </p>
              </EditorialReveal>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {PORTFOLIO_DATA.about.paragraphs.map((para, i) => (
                  <EditorialReveal key={i} delay={0.1 + i * 0.05}>
                    <p className="text-sm leading-relaxed text-[#B4B9CC]">{para}</p>
                  </EditorialReveal>
                ))}
              </div>

              <EditorialReveal delay={0.18}>
                <div className="grid grid-cols-1 gap-4 border-t border-white/[0.1] pt-8 sm:grid-cols-2 md:grid-cols-4">
                  {PORTFOLIO_DATA.about.pillars.map((item) => (
                    <div key={item.label} className="chrome-surface p-4">
                      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8B5CF6]">
                        {item.label}
                      </div>
                      <div className="mt-2 text-xs font-medium text-white">{item.value}</div>
                    </div>
                  ))}
                </div>
              </EditorialReveal>
            </div>
          </div>
        </section>

        <HairlineRule />

        {/* ==================================================
            03 — EDUCATION
           ================================================== */}
        <section id="education" className="scroll-mt-20 py-20 md:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <EditorialReveal className="lg:col-span-4">
              <div className="font-display text-7xl leading-none text-outline-chrome opacity-45">
                03
              </div>
              <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#2563FF]">
                EDUCATION
              </div>
              <h2 className="mt-3 font-syne text-3xl font-extrabold uppercase text-white">
                Academic Foundation
              </h2>
            </EditorialReveal>

            <div className="lg:col-span-8">
              {PORTFOLIO_DATA.education.map((edu) => (
                <EditorialReveal
                  key={edu.degree}
                  className="chrome-surface relative overflow-hidden p-8 sm:p-10"
                >
                  <div className="halftone-cobalt pointer-events-none absolute right-0 top-0 h-44 w-44 opacity-30" />
                  <div className="relative flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.1] pb-6">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B8FF00]">
                        UNDERGRADUATE DEGREE
                      </div>
                      <h3 className="mt-2 font-display text-3xl uppercase tracking-tight text-chrome sm:text-4xl">
                        {edu.degree}
                      </h3>
                      <p className="mt-1 font-syne text-base font-bold text-white">
                        {edu.specialization}
                      </p>
                    </div>
                    <span className="border border-white/15 bg-[#050508] px-3 py-1 font-mono text-xs text-[#9499AD]">
                      {edu.period}
                    </span>
                  </div>

                  <div className="relative mt-6 grid grid-cols-1 gap-6 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7A8094]">
                        Institution
                      </div>
                      <div className="mt-1.5 text-sm font-medium text-[#E4E8F2]">
                        {edu.institution}
                      </div>
                      {edu.isInstitutionPlaceholder && (
                        <div className="mt-1 font-mono text-[10px] text-[#7A8094]">
                          Editable in src/lib/portfolio-data.ts
                        </div>
                      )}
                    </div>
                    <div className="sm:col-span-7">
                      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7A8094]">
                        Core Focus Areas
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {edu.focusAreas.map((area) => (
                          <span
                            key={area}
                            className="border border-white/15 bg-[#050508]/70 px-3 py-1.5 font-mono text-[11px] text-[#E4E8F2]"
                          >
                            {area}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </EditorialReveal>
              ))}
            </div>
          </div>
        </section>

        <HairlineRule />

        {/* ==================================================
            04 — TECHNICAL SKILLS
           ================================================== */}
        <section id="skills" className="scroll-mt-20 py-20 md:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <EditorialReveal className="lg:col-span-4">
              <div className="font-display text-7xl leading-none text-outline-chrome opacity-45">
                04
              </div>
              <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#8B5CF6]">
                TECHNICAL SKILLS
              </div>
              <h2 className="mt-3 font-syne text-3xl font-extrabold uppercase text-white">
                Capabilities Matrix
              </h2>
              <p className="mt-4 font-hand text-xl text-[#FF1F8F]">
                tools used to build real systems
              </p>
            </EditorialReveal>

            <div className="divide-y divide-white/[0.1] border-y border-white/[0.1] lg:col-span-8">
              {PORTFOLIO_DATA.skills.map((group, idx) => (
                <EditorialReveal
                  key={group.category}
                  delay={idx * 0.04}
                  className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-12 sm:items-baseline"
                >
                  <div className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-white sm:col-span-4">
                    {group.category}
                  </div>
                  <div className="flex flex-wrap gap-2 sm:col-span-8">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="border border-white/12 bg-[#0B0B14] px-3 py-1.5 font-mono text-[11px] text-[#D0D4E2] transition-colors hover:border-[#FF1F8F] hover:text-white"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </EditorialReveal>
              ))}
            </div>
          </div>
        </section>

        <HairlineRule />

        {/* ==================================================
            05 — SELECTED PROJECTS
           ================================================== */}
        <section id="projects" className="scroll-mt-20 py-20 md:py-28">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <EditorialReveal>
              <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#B8FF00]">
                05 {"//"} SELECTED PROJECTS
              </div>
              <h2 className="mt-3 font-display text-5xl uppercase leading-[0.9] text-chrome sm:text-7xl">
                FEATURED WORK
              </h2>
            </EditorialReveal>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9499AD]">
              CLICK ANY PROJECT TO INSPECT
            </span>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-12">
            {PORTFOLIO_DATA.projects.map((project, idx) => {
              const isFeatured = idx === 0;
              return (
                <EditorialReveal
                  key={project.id}
                  delay={idx * 0.06}
                  className={isFeatured ? "lg:col-span-12" : "lg:col-span-6"}
                >
                  <article
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedProject(project)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedProject(project);
                      }
                    }}
                    className={`group cursor-pointer overflow-hidden border border-white/[0.12] bg-[#0A0A12] transition-all duration-300 hover:-translate-y-1 hover:border-[#FF1F8F]/70 hover:shadow-[0_0_40px_rgba(255,31,143,0.16)] ${
                      isFeatured ? "grid grid-cols-1 lg:grid-cols-12" : "flex h-full flex-col justify-between"
                    }`}
                  >
                    {/* Visual Cyber Plate */}
                    <div
                      className={`relative overflow-hidden border-b border-white/[0.1] p-8 ${
                        isFeatured
                          ? "flex flex-col justify-between bg-gradient-to-br from-[#12091E] via-[#080914] to-[#081228] lg:col-span-5 lg:border-b-0 lg:border-r"
                          : "bg-gradient-to-br from-[#0F0F1A] to-[#090910]"
                      }`}
                    >
                      <div className="halftone-dots pointer-events-none absolute inset-0 opacity-20" />
                      <div className="relative flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#9499AD]">
                        <span className="text-[#FF1F8F]">PROJECT {project.index}</span>
                        <span>{project.year}</span>
                      </div>

                      <div className="relative my-10 transition-transform duration-500 group-hover:translate-x-1">
                        <div className="font-display text-5xl uppercase tracking-tight text-chrome sm:text-6xl">
                          {project.name}
                        </div>
                        <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#8B5CF6]">
                          {project.category}
                        </div>
                      </div>

                      <div className="relative grid grid-cols-2 gap-3 border-t border-white/[0.12] pt-5 font-mono text-[11px]">
                        {project.previewMetrics.slice(0, 4).map((m) => (
                          <div key={m.label}>
                            <div className="text-[9px] uppercase tracking-[0.16em] text-[#7A8094]">
                              {m.label}
                            </div>
                            <div className="mt-0.5 truncate text-[#E4E8F2]">{m.value}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Editorial Body */}
                    <div
                      className={`flex flex-col justify-between p-8 sm:p-10 ${
                        isFeatured ? "lg:col-span-7" : "flex-1"
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="font-syne text-2xl font-extrabold uppercase text-white">
                            {project.name}
                          </h3>
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-white/15 text-white transition-all group-hover:border-[#FF1F8F] group-hover:bg-[#FF1F8F] group-hover:text-[#050508]">
                            <ArrowUpRight className="h-4 w-4" />
                          </span>
                        </div>

                        <p className="mt-4 text-sm leading-relaxed text-[#B4B9CC]">
                          {project.overview}
                        </p>

                        <div className="mt-6 flex flex-wrap gap-1.5">
                          {project.technologies.slice(0, isFeatured ? 8 : 5).map((tech) => (
                            <span
                              key={tech}
                              className="border border-white/12 bg-[#050508] px-2.5 py-1 font-mono text-[10px] text-[#D0D4E2]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.1] pt-5 font-mono text-[11px] uppercase tracking-[0.16em]">
                        <span className="text-[#B8FF00] group-hover:underline">
                          OPEN CASE STUDY →
                        </span>
                        <div
                          className="flex items-center gap-4 text-[#9499AD]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 hover:text-white"
                            >
                              <Github className="h-3.5 w-3.5" /> GitHub
                            </a>
                          )}
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 hover:text-[#FF1F8F]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" /> Live
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </EditorialReveal>
              );
            })}
          </div>
        </section>

        <HairlineRule />

        {/* ==================================================
            06 — EXPERIENCE AND ACHIEVEMENTS
           ================================================== */}
        <section id="experience" className="scroll-mt-20 py-20 md:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <EditorialReveal className="lg:col-span-4">
              <div className="font-display text-7xl leading-none text-outline-chrome opacity-45">
                06
              </div>
              <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF1F8F]">
                EXPERIENCE &amp; ACHIEVEMENTS
              </div>
              <h2 className="mt-3 font-syne text-3xl font-extrabold uppercase text-white">
                Track Record
              </h2>
            </EditorialReveal>

            <div className="divide-y divide-white/[0.1] border-y border-white/[0.1] lg:col-span-8">
              {PORTFOLIO_DATA.experience.map((item, idx) => (
                <EditorialReveal
                  key={item.index}
                  delay={idx * 0.05}
                  className="grid grid-cols-1 gap-4 py-7 sm:grid-cols-12"
                >
                  <div className="font-mono text-xs text-[#8B5CF6] sm:col-span-3">
                    {item.period}
                  </div>
                  <div className="sm:col-span-9">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-syne text-lg font-bold text-white">{item.role}</h3>
                      <span className="font-mono text-xs text-[#9499AD]">{item.organization}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#B4B9CC]">{item.summary}</p>
                  </div>
                </EditorialReveal>
              ))}
            </div>
          </div>
        </section>

        <HairlineRule />

        {/* ==================================================
            07 — CONTACT
           ================================================== */}
        <section id="contact" className="scroll-mt-20 py-24 md:py-32">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <EditorialReveal className="lg:col-span-4">
              <div className="font-display text-7xl leading-none text-outline-chrome opacity-45">
                07
              </div>
              <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#B8FF00]">
                CONTACT
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#9499AD]">
                Open to software engineering, applied AI, and data science collaborations.
              </p>
            </EditorialReveal>

            <div className="lg:col-span-8">
              <div className="divide-y divide-white/[0.1] border-y border-white/[0.1]">
                {PORTFOLIO_DATA.contact.map((c) => (
                  <div
                    key={c.label}
                    className="flex flex-wrap items-center justify-between gap-4 py-5"
                  >
                    <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#9499AD]">
                      {c.label}
                    </span>
                    <div className="flex items-center gap-3">
                      {c.href ? (
                        <a
                          href={c.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-white hover:text-[#FF1F8F]"
                        >
                          <span>{c.value}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="font-mono text-xs text-[#7A8094]">{c.value}</span>
                      )}

                      {!c.isEditablePlaceholder && (
                        <button
                          type="button"
                          onClick={() => copyValue(c.label, c.href || c.value)}
                          className="inline-flex items-center gap-1 border border-white/15 px-2.5 py-1 font-mono text-[10px] uppercase text-[#B4B9CC] hover:border-[#B8FF00] hover:text-[#B8FF00]"
                        >
                          {copiedLabel === c.label ? (
                            <>
                              <Check className="h-3 w-3 text-[#B8FF00]" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Closing Statement */}
          <EditorialReveal className="mt-24 border-t border-white/[0.15] pt-12">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
              <h2 className="font-display text-[clamp(2.6rem,7.2vw,6.2rem)] uppercase leading-[0.9] tracking-[-0.02em] text-chrome">
                LET&apos;S CREATE
                <br />
                SOMETHING <span className="text-[#FF1F8F]">MEANINGFUL.</span>
              </h2>
              <Link
                href="/"
                className="chrome-btn inline-flex items-center gap-2 px-7 py-4 font-mono text-xs font-bold uppercase tracking-[0.2em]"
              >
                RETURN TO PROOFAI <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </EditorialReveal>
        </section>
      </main>

      <Footer />

      {/* ==================================================
          PROJECT DETAIL OVERLAY
         ================================================== */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={selectedProject.name}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.35, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-white/20 bg-[#0A0A12] p-7 text-white shadow-[0_0_60px_rgba(255,31,143,0.18)] sm:p-10"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-6">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF1F8F]">
                    PROJECT {selectedProject.index} {"//"} {selectedProject.year}
                  </div>
                  <h3 className="mt-2 font-display text-4xl uppercase tracking-tight text-chrome sm:text-5xl">
                    {selectedProject.name}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#9499AD]">
                    {selectedProject.category}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="inline-flex h-10 w-10 items-center justify-center border border-white/20 text-white transition-colors hover:border-[#FF1F8F] hover:bg-[#FF1F8F] hover:text-[#050508]"
                  aria-label="Close project detail"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-7 space-y-7">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8B5CF6]">
                    Overview
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#E4E8F2]">
                    {selectedProject.overview}
                  </p>
                </div>

                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8B5CF6]">
                    Problem Solved
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#B4B9CC]">
                    {selectedProject.problem}
                  </p>
                </div>

                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8B5CF6]">
                    Key Functionality
                  </div>
                  <ul className="mt-3 space-y-2.5 text-sm text-[#E4E8F2]">
                    {selectedProject.functionality.map((fn, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="mt-1 font-mono text-[10px] text-[#B8FF00]">
                          0{idx + 1}
                        </span>
                        <span className="leading-relaxed">{fn}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8B5CF6]">
                    Technologies
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedProject.technologies.map((t) => (
                      <span
                        key={t}
                        className="border border-white/15 bg-[#050508] px-3 py-1 font-mono text-[11px] text-[#E4E8F2]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {(selectedProject.githubUrl || selectedProject.liveUrl) && (
                  <div className="flex flex-wrap gap-3 border-t border-white/10 pt-6">
                    {selectedProject.liveUrl && (
                      <a
                        href={selectedProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="chrome-btn inline-flex items-center gap-2 px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em]"
                      >
                        Open Live Project <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {selectedProject.githubUrl && (
                      <a
                        href={selectedProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 border border-white/20 px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:border-[#FF1F8F]"
                      >
                        View on GitHub <Github className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
