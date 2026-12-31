"use client";

import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export function CyberCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, { stiffness: 320, damping: 28, mass: 0.45 });
  const ringY = useSpring(mouseY, { stiffness: 320, damping: 28, mass: 0.45 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isCoarse || reduced) return;

    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const el = document.elementFromPoint(e.clientX, e.clientY);
      const isHoverTarget = Boolean(
        el?.closest("a, button, input, textarea, select, [role='button']")
      );
      setInteractive(isHoverTarget);
    };
    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [mouseX, mouseY]);

  if (!enabled || !visible) return null;

  return (
    <>
      {/* Outer Orbital Ring */}
      <motion.div
        aria-hidden="true"
        style={{ x: ringX, y: ringY }}
        animate={{
          width: interactive ? 44 : 26,
          height: interactive ? 44 : 26,
          borderColor: interactive ? "#FF1F8F" : "rgba(228, 232, 242, 0.55)",
        }}
        transition={{ duration: 0.16 }}
        className="pointer-events-none fixed left-0 top-0 z-[100] -translate-x-1/2 -translate-y-1/2 rounded-full border mix-blend-difference"
      />
      {/* Core Precision Dot */}
      <motion.div
        aria-hidden="true"
        style={{ x: mouseX, y: mouseY }}
        animate={{
          scale: interactive ? 1.5 : 1,
          backgroundColor: interactive ? "#B8FF00" : "#FFFFFF",
        }}
        transition={{ duration: 0.12 }}
        className="pointer-events-none fixed left-0 top-0 z-[100] h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
      />
    </>
  );
}
