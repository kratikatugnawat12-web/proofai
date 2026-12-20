import React from "react";

interface ProofLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  inverted?: boolean;
}

export function ProofLogo({
  size = "md",
  showTagline = false,
  inverted = false,
}: ProofLogoProps) {
  const iconDim = size === "sm" ? 26 : size === "lg" ? 40 : 32;
  const textClass =
    size === "sm"
      ? "text-lg"
      : size === "lg"
      ? "text-3xl"
      : "text-2xl";

  return (
    <div className="group inline-flex items-center gap-2.5 select-none">
      <div className="relative shrink-0">
        <span
          className="absolute inset-0 translate-x-[3px] translate-y-[3px] bg-[#142DFF] transition-transform duration-150 group-hover:translate-x-[4px] group-hover:translate-y-[4px]"
          aria-hidden="true"
        />
        <svg
          width={iconDim}
          height={iconDim}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="relative border-2 border-[#080808] bg-[#FF168C]"
        >
          <path
            d="M32 7C34.5 22 42 29.5 57 32C42 34.5 34.5 42 32 57C29.5 42 22 34.5 7 32C22 29.5 29.5 22 32 7Z"
            fill="#080808"
          />
          <circle cx="32" cy="32" r="6" fill="#B5FF00" />
          <path
            d="M32 16V23M32 41V48M16 32H23M41 32H48"
            stroke="#FFE600"
            strokeWidth="2.5"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display uppercase tracking-[0.06em] ${textClass} ${
            inverted ? "text-[#080808]" : "text-[#F1EEE8]"
          } text-misregister-sm`}
        >
          PROOF<span className="text-[#FF168C]">AI</span>
        </span>
        {showTagline && (
          <span
            className={`mt-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.18em] ${
              inverted ? "text-[#080808]/75" : "text-[#B5FF00]"
            }`}
          >
            FORENSIC LAB // ISSUE 01
          </span>
        )}
      </div>
    </div>
  );
}
