"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

/**
 * Editorial Photocopier Flash + Screen-Print Registration Cut on Route Navigation.
 */
export function PageTransitionFX() {
  const pathname = usePathname();
  const prevPath = useRef(pathname);
  const [flashing, setFlashing] = useState(false);

  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    setFlashing(true);
    const t = setTimeout(() => setFlashing(false), 320);
    return () => clearTimeout(t);
  }, [pathname]);

  return (
    <AnimatePresence>
      {flashing && (
        <motion.div
          key={pathname}
          initial={{ opacity: 0.85, scaleY: 0.08 }}
          animate={{ opacity: 0, scaleY: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed inset-0 z-[9990] origin-top"
          aria-hidden="true"
        >
          <div className="h-full w-full bg-[#F1EEE8] mix-blend-difference" />
          <div className="absolute inset-x-0 top-0 h-2 bg-[#FF168C]" />
          <div className="absolute inset-x-0 bottom-0 h-2 bg-[#B5FF00]" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
