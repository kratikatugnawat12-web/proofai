"use client";

import React from "react";
import { motion } from "framer-motion";

const SWISS_EASE = [0.16, 1, 0.3, 1] as const;

export function EditorialReveal({
  children,
  delay = 0,
  y = 18,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.65, delay, ease: SWISS_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HeadlineMask({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className="overflow-hidden">
      <motion.div
        initial={{ y: "100%", opacity: 0.2 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: 0.78, delay, ease: SWISS_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function HairlineRule({
  className = "",
  light = false,
}: {
  className?: string;
  light?: boolean;
}) {
  return (
    <motion.div
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.85, ease: SWISS_EASE }}
      style={{ transformOrigin: "left center" }}
      className={`h-px w-full ${light ? "bg-[#E4E4E7]" : "bg-white/[0.1]"} ${className}`}
    />
  );
}

export function PageFade({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45, ease: SWISS_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
