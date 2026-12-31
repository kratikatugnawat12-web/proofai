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
import {
  EditorialReveal,
  HairlineRule,
  HeadlineMask,
} from "@/components/editorial/MotionPrimitives";
import { PORTFOLIO_DATA, PortfolioProject } from "@/lib/portfolio-data";

const SWISS_EASE = [0.16, 1, 0.3, 1] as const;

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
    if (selectedProject) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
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
    <div className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] selection:bg-[#0A0A0A] selection:text-[#FAFAFA]">
      <Navbar theme="light" />

      <main className="mx-auto max-w-[1360px] px-6 sm:px-10">
        {/* Back link & portfolio micro-index */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E7] py-5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#71717A]">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[#0A0A0A] transition-opacity hover:opacity-60"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to PROOFAI</span>
          </Link>
          <div className="flex items-center gap-5">
            <a href="#about-me" className="hover:text-[#0A0A0A]">About</a>
            <a href="#education" className="hover:text-[#0A0A0A]">Education</a>
            <a href="#skills" className="hover:text-[#0A0A0A]">Skills</a>
            <a href="#projects" className="hover:text-[#0A0A0A]">Projects</a>
            <a href="#contact" className="hover:text-[#0A0A0A]">Contact</a>
          </div>
        </div>

        {/* ==================================================
            SECTION 01 — INTRODUCTION
           ================================================== */}
        <section className="py-20 md:py-28 lg:py-32">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: SWISS_EASE }}
                className="mb-8 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#71717A]"
              >
                <span className="text-[#1D4ED8]">01</span>
                <span>/</span>
                <span>Personal Portfolio</span>
              </motion.div>

              <h1 className="font-display text-[clamp(3.2rem,9.2vw,8.25rem)] font-medium leading-[0.9] tracking-[-0.045em] text-[#0A0A0A]">
                <HeadlineMask delay={0.04}>{PORTFOLIO_DATA.nameFirst}</HeadlineMask>
                <HeadlineMask delay={0.12}>{PORTFOLIO_DATA.nameLast}</HeadlineMask>
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.22, ease: SWISS_EASE }}
                className="mt-8 font-display text-xl font-normal tracking-[-0.02em] text-[#27272A] sm:text-2xl md:text-3xl"
              >
                {PORTFOLIO_DATA.tagline}
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.3, ease: SWISS_EASE }}
                className="mt-6 max-w-2xl text-base leading-relaxed text-[#52525B] sm:text-[17px]"
              >
                {PORTFOLIO_DATA.introduction}
              </motion.p>
            </div>

            {/* Asymmetrical Editorial Portrait / Monogram Frame */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.24, ease: SWISS_EASE }}
              className="lg:col-span-4"
            >
              <div className="swiss-grid-light relative flex aspect-[4/5] flex-col justify-between border border-[#E4E4E7] bg-white p-7">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
                  <span>Profile Dossier</span>
                  <span>CSDS · B.Tech</span>
                </div>

                <div className="my-auto py-8">
                  <div className="font-display text-7xl font-medium tracking-[-0.06em] text-[#0A0A0A]">
                    KT.
                  </div>
                  <p className="mt-4 max-w-[240px] text-xs leading-relaxed text-[#71717A]">
                    {PORTFOLIO_DATA.roleLine}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[#E4E4E7] pt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717A]">
                  <span>Creator of PROOFAI</span>
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-1 text-[#0A0A0A] hover:text-[#1D4ED8]"
                  >
                    Selected Work <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <HairlineRule light />

        {/* ==================================================
            SECTION 02 — ABOUT ME
           ================================================== */}
        <section id="about-me" className="scroll-mt-20 py-20 md:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <EditorialReveal className="lg:col-span-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#71717A]">
                <span className="text-[#1D4ED8]">02</span> / About Me
              </div>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-[-0.025em] text-[#0A0A0A] sm:text-4xl">
                Engineering with precision and intent.
              </h2>
            </EditorialReveal>

            <div className="space-y-8 lg:col-span-8">
              <EditorialReveal delay={0.06}>
                <p className="font-display text-xl leading-snug tracking-[-0.015em] text-[#0A0A0A] sm:text-2xl">
                  {PORTFOLIO_DATA.about.lead}
                </p>
              </EditorialReveal>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {PORTFOLIO_DATA.about.paragraphs.map((para, i) => (
                  <EditorialReveal key={i} delay={0.1 + i * 0.05}>
                    <p className="text-sm leading-relaxed text-[#52525B]">{para}</p>
                  </EditorialReveal>
                ))}
              </div>

              <EditorialReveal delay={0.2}>
                <div className="grid grid-cols-1 gap-6 border-t border-[#E4E4E7] pt-8 sm:grid-cols-2 md:grid-cols-4">
                  {PORTFOLIO_DATA.about.pillars.map((item) => (
                    <div key={item.label}>
                      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
                        {item.label}
                      </div>
                      <div className="mt-2 text-sm font-medium text-[#0A0A0A]">{item.value}</div>
                    </div>
                  ))}
                </div>
              </EditorialReveal>
            </div>
          </div>
        </section>

        <HairlineRule light />

        {/* ==================================================
            SECTION 03 — EDUCATION
           ================================================== */}
        <section id="education" className="scroll-mt-20 py-20 md:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <EditorialReveal className="lg:col-span-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#71717A]">
                <span className="text-[#1D4ED8]">03</span> / Education
              </div>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-[-0.025em] text-[#0A0A0A] sm:text-4xl">
                Academic Foundation
              </h2>
            </EditorialReveal>

            <div className="lg:col-span-8">
              {PORTFOLIO_DATA.education.map((edu) => (
                <EditorialReveal
                  key={edu.degree}
                  className="border border-[#E4E4E7] bg-white p-8 sm:p-10"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4E4E7] pb-6">
                    <div>
                      <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1D4ED8]">
                        Undergraduate Degree
                      </div>
                      <h3 className="mt-2 font-display text-2xl font-medium tracking-[-0.02em] text-[#0A0A0A] sm:text-3xl">
                        {edu.degree}
                      </h3>
                      <p className="mt-1 text-base text-[#3F3F46]">{edu.specialization}</p>
                    </div>
                    <span className="font-mono text-xs text-[#71717A]">{edu.period}</span>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
                        Institution
                      </div>
                      <div className="mt-1.5 text-sm font-medium text-[#52525B]">
                        {edu.institution}
                      </div>
                      {edu.isInstitutionPlaceholder && (
                        <div className="mt-1 font-mono text-[10px] text-[#A1A1AA]">
                          Editable in src/lib/portfolio-data.ts
                        </div>
                      )}
                    </div>
                    <div className="sm:col-span-7">
                      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
                        Core Focus Areas
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {edu.focusAreas.map((area) => (
                          <span
                            key={area}
                            className="border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 text-xs text-[#27272A]"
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

        <HairlineRule light />

        {/* ==================================================
            SECTION 04 — SKILLS
           ================================================== */}
        <section id="skills" className="scroll-mt-20 py-20 md:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <EditorialReveal className="lg:col-span-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#71717A]">
                <span className="text-[#1D4ED8]">04</span> / Skills
              </div>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-[-0.025em] text-[#0A0A0A] sm:text-4xl">
                Technical Index
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#71717A]">
                Core languages, frameworks, data science libraries, and production tooling actively
                applied in built systems.
              </p>
            </EditorialReveal>

            <div className="divide-y divide-[#E4E4E7] border-y border-[#E4E4E7] lg:col-span-8">
              {PORTFOLIO_DATA.skills.map((group, idx) => (
                <EditorialReveal
                  key={group.category}
                  delay={idx * 0.04}
                  className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-12 sm:items-baseline"
                >
                  <div className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#0A0A0A] sm:col-span-4">
                    {group.category}
                  </div>
                  <div className="flex flex-wrap gap-2 sm:col-span-8">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs text-[#27272A] transition-colors hover:border-[#0A0A0A]"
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

        <HairlineRule light />

        {/* ==================================================
            SECTION 05 — SELECTED PROJECTS
           ================================================== */}
        <section id="projects" className="scroll-mt-20 py-20 md:py-28">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <EditorialReveal>
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#71717A]">
                <span className="text-[#1D4ED8]">05</span> / Selected Projects
              </div>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-[-0.025em] text-[#0A0A0A] sm:text-5xl">
                Built &amp; Shipped Work
              </h2>
            </EditorialReveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#71717A]">
              Click any project to inspect details
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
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
                    className={`group cursor-pointer border border-[#E4E4E7] bg-white transition-all duration-300 hover:border-[#0A0A0A] ${
                      isFeatured ? "grid grid-cols-1 lg:grid-cols-12" : "flex h-full flex-col justify-between"
                    }`}
                  >
                    {/* Visual Architectural Preview */}
                    <div
                      className={`relative overflow-hidden border-b border-[#E4E4E7] bg-[#09090B] p-8 text-[#FAFAFA] ${
                        isFeatured
                          ? "flex flex-col justify-between lg:col-span-5 lg:border-b-0 lg:border-r"
                          : "bg-[#F4F4F5] text-[#0A0A0A]"
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] opacity-60">
                        <span>Project {project.index}</span>
                        <span>{project.year}</span>
                      </div>

                      <div className="my-10 transition-transform duration-500 ease-out group-hover:translate-x-1">
                        <div className="font-display text-4xl font-medium tracking-[-0.03em] sm:text-5xl">
                          {project.name}
                        </div>
                        <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] opacity-65">
                          {project.category}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 border-t border-current/15 pt-5 font-mono text-[11px]">
                        {project.previewMetrics.slice(0, 4).map((m) => (
                          <div key={m.label}>
                            <div className="text-[9px] uppercase tracking-[0.16em] opacity-55">
                              {m.label}
                            </div>
                            <div className="mt-0.5 truncate">{m.value}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Editorial Content */}
                    <div
                      className={`flex flex-col justify-between p-8 sm:p-10 ${
                        isFeatured ? "lg:col-span-7" : "flex-1"
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#0A0A0A]">
                            {project.name}
                          </h3>
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#E4E4E7] text-[#0A0A0A] transition-colors group-hover:border-[#0A0A0A] group-hover:bg-[#0A0A0A] group-hover:text-white">
                            <ArrowUpRight className="h-4 w-4" />
                          </span>
                        </div>

                        <p className="mt-4 text-sm leading-relaxed text-[#52525B]">
                          {project.overview}
                        </p>

                        <div className="mt-6 flex flex-wrap gap-1.5">
                          {project.technologies.slice(0, isFeatured ? 8 : 5).map((tech) => (
                            <span
                              key={tech}
                              className="border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 font-mono text-[10px] text-[#3F3F46]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E4E7] pt-5 font-mono text-[11px] uppercase tracking-[0.14em]">
                        <span className="text-[#1D4ED8] group-hover:underline">
                          View Case Study &rarr;
                        </span>
                        <div
                          className="flex items-center gap-4 text-[#52525B]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 hover:text-[#0A0A0A]"
                            >
                              <Github className="h-3.5 w-3.5" /> GitHub
                            </a>
                          )}
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 hover:text-[#0A0A0A]"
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

        <HairlineRule light />

        {/* ==================================================
            SECTION 06 — EXPERIENCE AND ACHIEVEMENTS
           ================================================== */}
        <section id="experience" className="scroll-mt-20 py-20 md:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <EditorialReveal className="lg:col-span-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#71717A]">
                <span className="text-[#1D4ED8]">06</span> / Experience &amp; Achievements
              </div>
              <h2 className="mt-4 font-display text-3xl font-medium tracking-[-0.025em] text-[#0A0A0A] sm:text-4xl">
                Track Record
              </h2>
            </EditorialReveal>

            <div className="divide-y divide-[#E4E4E7] border-y border-[#E4E4E7] lg:col-span-8">
              {PORTFOLIO_DATA.experience.map((item, idx) => (
                <EditorialReveal
                  key={item.index}
                  delay={idx * 0.05}
                  className="grid grid-cols-1 gap-4 py-7 sm:grid-cols-12"
                >
                  <div className="font-mono text-xs text-[#71717A] sm:col-span-3">
                    {item.period}
                  </div>
                  <div className="sm:col-span-9">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-medium text-[#0A0A0A]">
                        {item.role}
                      </h3>
                      <span className="font-mono text-xs text-[#71717A]">{item.organization}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#52525B]">{item.summary}</p>
                  </div>
                </EditorialReveal>
              ))}
            </div>
          </div>
        </section>

        <HairlineRule light />

        {/* ==================================================
            SECTION 07 — CONTACT
           ================================================== */}
        <section id="contact" className="scroll-mt-20 py-24 md:py-32">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <EditorialReveal className="lg:col-span-4">
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#71717A]">
                <span className="text-[#1D4ED8]">07</span> / Contact
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#52525B]">
                Open to software engineering, applied AI, and data science opportunities,
                collaborations, and thoughtful product conversations.
              </p>
            </EditorialReveal>

            <div className="lg:col-span-8">
              <div className="divide-y divide-[#E4E4E7] border-y border-[#E4E4E7]">
                {PORTFOLIO_DATA.contact.map((c) => (
                  <div
                    key={c.label}
                    className="flex flex-wrap items-center justify-between gap-4 py-5"
                  >
                    <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#71717A]">
                      {c.label}
                    </span>
                    <div className="flex items-center gap-3">
                      {c.href ? (
                        <a
                          href={c.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0A0A0A] hover:text-[#1D4ED8]"
                        >
                          <span>{c.value}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="font-mono text-xs text-[#71717A]">{c.value}</span>
                      )}

                      {!c.isEditablePlaceholder && (
                        <button
                          type="button"
                          onClick={() => copyValue(c.label, c.href || c.value)}
                          className="inline-flex items-center gap-1 border border-[#E4E4E7] px-2 py-1 font-mono text-[10px] uppercase text-[#52525B] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
                          aria-label={`Copy ${c.label}`}
                        >
                          {copiedLabel === c.label ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" /> Copied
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

          {/* Closing Monumental Statement */}
          <EditorialReveal className="mt-24 border-t border-[#0A0A0A] pt-12">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
              <h2 className="font-display text-[clamp(2.25rem,6vw,5.25rem)] font-medium leading-[0.95] tracking-[-0.04em] text-[#0A0A0A]">
                LET&apos;S CREATE
                <br />
                SOMETHING MEANINGFUL.
              </h2>
              <Link
                href="/"
                className="inline-flex items-center gap-2 border border-[#0A0A0A] bg-[#0A0A0A] px-6 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAFAFA] transition-colors hover:bg-transparent hover:text-[#0A0A0A]"
              >
                Explore PROOFAI <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </EditorialReveal>
        </section>
      </main>

      <Footer theme="light" />

      {/* ==================================================
          PROJECT DETAIL EDITORIAL OVERLAY
         ================================================== */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A0A0A]/60 p-4 backdrop-blur-sm sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={selectedProject.name}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.35, ease: SWISS_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-[#E4E4E7] bg-white p-7 text-[#0A0A0A] sm:p-10"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] pb-6">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#1D4ED8]">
                    Project {selectedProject.index} · {selectedProject.year}
                  </div>
                  <h3 className="mt-2 font-display text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
                    {selectedProject.name}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-[#71717A]">
                    {selectedProject.category}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="inline-flex h-10 w-10 items-center justify-center border border-[#E4E4E7] text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white"
                  aria-label="Close project detail"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-7 space-y-7">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
                    Overview
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#27272A]">
                    {selectedProject.overview}
                  </p>
                </div>

                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
                    Problem Being Solved
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                    {selectedProject.problem}
                  </p>
                </div>

                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
                    Key Functionality
                  </div>
                  <ul className="mt-3 space-y-2.5 text-sm text-[#27272A]">
                    {selectedProject.functionality.map((fn, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="mt-1 font-mono text-[10px] text-[#71717A]">
                          0{idx + 1}
                        </span>
                        <span className="leading-relaxed">{fn}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#71717A]">
                    Technologies Used
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedProject.technologies.map((t) => (
                      <span
                        key={t}
                        className="border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1 font-mono text-[11px] text-[#27272A]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {(selectedProject.githubUrl || selectedProject.liveUrl) && (
                  <div className="flex flex-wrap gap-3 border-t border-[#E4E4E7] pt-6">
                    {selectedProject.liveUrl && (
                      <a
                        href={selectedProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 border border-[#0A0A0A] bg-[#0A0A0A] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-transparent hover:text-[#0A0A0A]"
                      >
                        Open Live Project <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {selectedProject.githubUrl && (
                      <a
                        href={selectedProject.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 border border-[#D4D4D8] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0A0A0A] transition-colors hover:border-[#0A0A0A]"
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
