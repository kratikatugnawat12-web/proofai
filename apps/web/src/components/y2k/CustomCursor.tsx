"use client";

import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

/**
 * Experimental Desktop-Only Graphic Sticker / Ink Reticle Cursor.
 * Automatically disabled on touch devices and prefers-reduced-motion.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const x = useSpring(mouseX, { stiffness: 520, damping: 32, mass: 0.35 });
  const y = useSpring(mouseY, { stiffness: 520, damping: 32, mass: 0.35 });

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) {
      return;
    }
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);
      const target = e.target as HTMLElement | null;
      const isClickable = Boolean(
        target?.closest("a, button, input, select, textarea, [role='button']")
      );
      setInteractive(isClickable);
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [mouseX, mouseY]);

  if (!enabled || !visible) return null;

  return (
    <motion.div
      style={{ x, y }}
      className="pointer-events-none fixed left-0 top-0 z-[9999] -translate-x-1/2 -translate-y-1/2 mix-blend-difference"
      aria-hidden="true"
    >
      <motion.div
        animate={{
          scale: pressed ? 0.8 : interactive ? 1.55 : 1,
          rotate: interactive ? 45 : 0,
        }}
        transition={{ duration: 0.14 }}
        className="flex items-center justify-center"
      >
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none">
          <path
            d="M16 1C17.4 10.2 21.8 14.6 31 16C21.8 17.4 17.4 21.8 16 31C14.6 21.8 10.2 17.4 1 16C10.2 14.6 14.6 10.2 16 1Z"
            fill={interactive ? "#B5FF00" : "#FF168C"}
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <circle cx="16" cy="16" r="2.2" fill="#080808" />
        </svg>
      </motion.div>
    </motion.div>
  );
}
