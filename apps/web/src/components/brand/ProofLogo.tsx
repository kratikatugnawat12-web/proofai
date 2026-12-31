import React from "react";

interface ProofLogoProps {
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
}

export function ProofLogo({ size = "md", inverted = false }: ProofLogoProps) {
  const iconDim = size === "sm" ? 18 : size === "lg" ? 26 : 20;
  const textClass =
    size === "sm"
      ? "text-[13px] tracking-[0.18em]"
      : size === "lg"
      ? "text-lg tracking-[0.2em]"
      : "text-sm tracking-[0.18em]";

  const strokeColor = inverted ? "#0A0A0A" : "#FAFAFA";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="2"
          width="20"
          height="20"
          stroke={strokeColor}
          strokeWidth="1.5"
        />
        <path
          d="M12 6.5V17.5M6.5 12H17.5"
          stroke={strokeColor}
          strokeWidth="1.25"
          strokeOpacity="0.45"
        />
        <rect x="9.5" y="9.5" width="5" height="5" fill={strokeColor} />
      </svg>
      <span
        className={`font-display font-semibold uppercase ${textClass} ${
          inverted ? "text-[#0A0A0A]" : "text-[#FAFAFA]"
        }`}
      >
        PROOFAI
      </span>
    </div>
  );
}
