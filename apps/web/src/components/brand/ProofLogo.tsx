import React from "react";

interface ProofLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export function ProofLogo({ size = "md", showTagline = false }: ProofLogoProps) {
  const iconDim = size === "sm" ? 24 : size === "lg" ? 36 : 28;
  const textClass =
    size === "sm"
      ? "text-sm tracking-[0.2em]"
      : size === "lg"
      ? "text-xl tracking-[0.22em]"
      : "text-[15px] tracking-[0.2em]";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M32 5L54 14.5V33C54 45.8 44.8 55.4 32 59C19.2 55.4 10 45.8 10 33V14.5L32 5Z"
          fill="#0E121B"
          stroke="#7C6BFF"
          strokeWidth="2.4"
        />
        <path
          d="M32 14L46 20V32.5C46 41 40.1 47.6 32 50.5C23.9 47.6 18 41 18 32.5V20L32 14Z"
          stroke="#3B82F6"
          strokeWidth="1.4"
          strokeOpacity="0.8"
        />
        <circle cx="32" cy="31" r="6" stroke="#EEF1F7" strokeWidth="2" />
        <path
          d="M32 20V24.5M32 37.5V42M21 31H25.5M38.5 31H43"
          stroke="#7C6BFF"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span className={`font-semibold text-[#EEF1F7] ${textClass}`}>
          PROOF<span className="text-[#7C6BFF]">AI</span>
        </span>
        {showTagline && (
          <span className="mt-1 text-[10px] tracking-[0.12em] uppercase text-[#667085]">
            Digital Trust &amp; Forensics
          </span>
        )}
      </div>
    </div>
  );
}
