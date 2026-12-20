"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { SparkStar, TapeStrip } from "@/components/y2k/ZineGraphics";

interface Stage3DCardProps {
  imageSrc: string;
  imageAlt: string;
  accentBack?: string;
  accentOffset?: string;
  stickerTop?: string;
  stickerBottom?: string;
  aspectClass?: string;
  cutoutMode?: "hero" | "jagged" | "rect";
  children?: React.ReactNode;
}

/**
 * Interactive 3D Y2K Punk Collage Stage.
 * Renders multi-plane Z-depth extrusion (misregistered electric-blue slab,
 * extruded hot-pink cutout plate, monochrome/risograph photo plane, floating
 * 4-point stars, forensic reticles, and dynamic specular photocopy sheen).
 */
export function Stage3DCard({
  imageSrc,
  imageAlt,
  accentBack = "#FF168C",
  accentOffset = "#142DFF",
  stickerTop = "CASE // 001-Y2K",
  stickerBottom = "RAW SIGNAL CAPTURE",
  aspectClass = "aspect-[4/5]",
  cutoutMode = "hero",
  children,
}: Stage3DCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springCfg = { stiffness: 190, damping: 18, mass: 0.6 };
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-16, 16]), springCfg);
  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [14, -14]), springCfg);

  const shiftXBack = useSpring(useTransform(rawX, [-0.5, 0.5], [16, -16]), springCfg);
  const shiftYBack = useSpring(useTransform(rawY, [-0.5, 0.5], [14, -14]), springCfg);

  const shiftXFront = useSpring(useTransform(rawX, [-0.5, 0.5], [-18, 18]), springCfg);
  const shiftYFront = useSpring(useTransform(rawY, [-0.5, 0.5], [-14, 14]), springCfg);

  const glareX = useTransform(rawX, [-0.5, 0.5], ["10%", "90%"]);
  const glareY = useTransform(rawY, [-0.5, 0.5], ["10%", "90%"]);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx);
    rawY.set(ny);
  }

  function handleMouseLeave() {
    setHovered(false);
    rawX.set(0);
    rawY.set(0);
  }

  const clipClass =
    cutoutMode === "hero"
      ? "cutout-poster-hero"
      : cutoutMode === "jagged"
      ? "cutout-jagged"
      : "";

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="relative select-none"
      style={{ perspective: 1200 }}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className={`relative w-full ${aspectClass}`}
      >
        {/* DEPTH PLANE -2: Misregistered Electric Blue Extrusion Plate */}
        <motion.div
          style={{
            x: shiftXBack,
            y: shiftYBack,
            transform: "translateZ(-36px) translate(16px, 16px)",
            backgroundColor: accentOffset,
          }}
          className={`pointer-events-none absolute inset-0 border-2 border-[#080808] ${clipClass}`}
        />

        {/* DEPTH PLANE -1: Extruded Hot-Pink Polygon Slab */}
        <motion.div
          style={{
            transform: "translateZ(-16px) translate(8px, 8px)",
            backgroundColor: accentBack,
          }}
          className={`pointer-events-none absolute inset-0 border-2 border-[#080808] ${clipClass}`}
        />

        {/* DEPTH PLANE 0: Primary Cutout Artwork + Halftone & Specular Print Gloss */}
        <div
          style={{ transform: "translateZ(0px)" }}
          className={`relative h-full w-full overflow-hidden border-2 border-[#080808] bg-[#080808] ${clipClass}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt={imageAlt}
            className={`h-full w-full object-cover transition-all duration-300 ${
              hovered ? "scale-[1.04] contrast-125 saturate-125" : "scale-100 contrast-110"
            }`}
          />

          {/* Subtle Xerox halftone overlay that intensifies on hover */}
          <div
            className={`pointer-events-none absolute inset-0 halftone-pink transition-opacity duration-300 mix-blend-screen ${
              hovered ? "opacity-30" : "opacity-10"
            }`}
          />

          {/* Interactive specular print-gloss highlight */}
          <motion.div
            style={{
              background: useTransform(
                [glareX, glareY],
                ([gx, gy]) =>
                  `radial-gradient(circle at ${gx} ${gy}, rgba(255,255,255,0.22) 0%, rgba(255,22,140,0.08) 32%, transparent 64%)`
              ),
            }}
            className="pointer-events-none absolute inset-0 mix-blend-overlay"
          />

          {/* Forensic Corner Calibration Crosshairs */}
          <div className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l-2 border-t-2 border-[#B5FF00]" />
          <div className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r-2 border-t-2 border-[#B5FF00]" />
          <div className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b-2 border-l-2 border-[#B5FF00]" />
          <div className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b-2 border-r-2 border-[#B5FF00]" />
        </div>

        {/* DEPTH PLANE +1: Floating Tape Sticker & Z-Elevated Stars */}
        <motion.div
          style={{
            x: shiftXFront,
            y: shiftYFront,
            transform: "translateZ(36px)",
          }}
          className="pointer-events-none absolute -left-4 -top-4 z-20 -rotate-6"
        >
          <TapeStrip label={stickerTop} />
        </motion.div>

        <motion.div
          style={{
            x: shiftXFront,
            y: shiftYFront,
            transform: "translateZ(46px)",
          }}
          className="pointer-events-none absolute -right-5 top-8 z-20"
          animate={{ rotate: [0, 10, -8, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <SparkStar className="h-12 w-12 drop-shadow-[3px_3px_0px_#080808]" fill="#FFE600" />
        </motion.div>

        <motion.div
          style={{
            x: shiftXFront,
            y: shiftYFront,
            transform: "translateZ(42px)",
          }}
          className="pointer-events-none absolute -bottom-3 -left-4 z-20"
        >
          <SparkStar className="h-9 w-9 drop-shadow-[3px_3px_0px_#080808]" fill="#B5FF00" />
        </motion.div>

        <motion.div
          style={{
            x: shiftXFront,
            y: shiftYFront,
            transform: "translateZ(48px)",
          }}
          className="pointer-events-none absolute -bottom-4 right-3 z-20 rotate-2 border-2 border-[#080808] bg-[#FFE600] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#080808] shadow-[4px_4px_0px_#FF168C]"
        >
          {stickerBottom}
        </motion.div>

        {children && (
          <motion.div
            style={{
              x: shiftXFront,
              y: shiftYFront,
              transform: "translateZ(52px)",
            }}
            className="pointer-events-none absolute inset-0 z-30"
          >
            {children}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
