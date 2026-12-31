import React from "react";

interface ProofLogoProps {
  size?: "sm" | "md" | "lg";
}

export function ProofLogo({ size = "md" }: ProofLogoProps) {
  const iconDim = size === "sm" ? 20 : size === "lg" ? 30 : 24;
  const textClass =
    size === "sm"
      ? "text-sm tracking-[0.2em]"
      : size === "lg"
      ? "text-xl tracking-[0.22em]"
      : "text-base tracking-[0.2em]";

  return (
    <div className="group inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-300 group-hover:rotate-45"
      >
        <defs>
          <linearGradient id="proofChrome" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#FF1F8F" />
            <stop offset="100%" stopColor="#2563FF" />
          </linearGradient>
        </defs>
        <path
          d="M16 2L19.5 12.5L30 16L19.5 19.5L16 30L12.5 19.5L2 16L12.5 12.5L16 2Z"
          stroke="url(#proofChrome)"
          strokeWidth="1.6"
          fill="rgba(255,31,143,0.12)"
        />
        <circle cx="16" cy="16" r="2.6" fill="#FFFFFF" />
      </svg>
      <span className={`font-syne font-extrabold uppercase text-chrome ${textClass}`}>
        PROOFAI
      </span>
    </div>
  );
}
