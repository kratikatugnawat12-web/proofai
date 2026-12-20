"use client";

import React from "react";

export function SparkStar({
  className = "h-8 w-8",
  fill = "#FFE600",
  stroke = "#080808",
}: {
  className?: string;
  fill?: string;
  stroke?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 2C34 20 44 30 62 32C44 34 34 44 32 62C30 44 20 34 2 32C20 30 30 20 32 2Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="2.5"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export function HandStarOutline({
  className = "h-10 w-10",
  stroke = "#F1EEE8",
}: {
  className?: string;
  stroke?: string;
}) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M33 6L40 24L59 23L44 36L50 56L32 45L14 55L20 35L6 23L25 24L33 6Z"
        stroke={stroke}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ComicBurst({
  className = "h-24 w-24",
  fill = "#142DFF",
  stroke = "#080808",
  label,
  textColor = "#FFE600",
}: {
  className?: string;
  fill?: string;
  stroke?: string;
  label?: string;
  textColor?: string;
}) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 120 120" fill="none" className="h-full w-full" aria-hidden="true">
        <path
          d="M60 4L71 26L96 14L89 40L116 44L95 62L114 84L86 85L88 113L64 96L47 116L43 89L15 97L29 72L4 60L28 48L14 23L42 32L44 6L60 22Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="3"
          strokeLinejoin="miter"
        />
      </svg>
      {label && (
        <span
          className="absolute px-2 text-center font-display text-xs uppercase leading-none tracking-wider"
          style={{ color: textColor }}
        >
          {label}
        </span>
      )}
    </div>
  );
}

export function MarkerScribble({
  className = "w-48 h-4",
  stroke = "#FF168C",
}: {
  className?: string;
  stroke?: string;
}) {
  return (
    <svg viewBox="0 0 220 20" fill="none" className={className} aria-hidden="true">
      <path
        d="M3 13C38 5 76 17 112 9C148 2 184 15 217 7"
        stroke={stroke}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M12 17C54 10 105 18 158 12C182 9 199 13 213 11"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
    </svg>
  );
}

export function TornPaperEdge({
  fill = "#080808",
  flip = false,
  className = "w-full h-7",
}: {
  fill?: string;
  flip?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 1440 40"
      preserveAspectRatio="none"
      className={`block ${className} ${flip ? "rotate-180" : ""}`}
      aria-hidden="true"
    >
      <path
        d="M0,40 L0,18 L34,26 L68,11 L104,24 L145,8 L188,27 L232,14 L277,25 L319,6 L362,22 L408,13 L452,29 L496,10 L542,24 L590,14 L636,27 L681,9 L728,23 L774,12 L819,28 L866,7 L912,24 L958,15 L1005,27 L1051,9 L1098,25 L1145,12 L1190,28 L1238,8 L1284,23 L1331,14 L1378,26 L1412,11 L1440,21 L1440,40 Z"
        fill={fill}
      />
    </svg>
  );
}

export function TapeStrip({
  className = "",
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={`inline-flex items-center justify-center border border-[#080808]/40 bg-[#F1EEE8]/85 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#080808] shadow-sm backdrop-blur-[1px] ${className}`}
    >
      {label || "EVIDENCE TAPE // DO NOT ALTER"}
    </div>
  );
}

export function ForensicStamp({
  topText = "VERIFIED SIGNAL",
  bottomText = "PROOFAI LAB // 01",
  color = "#FF168C",
  className = "h-24 w-24",
}: {
  topText?: string;
  bottomText?: string;
  color?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center rounded-full border-2 border-dashed p-2 text-center ${className}`}
      style={{ borderColor: color, color }}
    >
      <div
        className="flex h-full w-full flex-col items-center justify-center rounded-full border px-2"
        style={{ borderColor: color }}
      >
        <span className="font-mono text-[9px] font-bold uppercase leading-tight tracking-[0.12em]">
          {topText}
        </span>
        <span className="my-1 h-[1px] w-8" style={{ backgroundColor: color }} />
        <span className="font-mono text-[8px] uppercase leading-tight tracking-[0.1em] opacity-85">
          {bottomText}
        </span>
      </div>
    </div>
  );
}

export function ZineMarquee({
  items,
  bgClass = "bg-[#B5FF00] text-[#080808]",
}: {
  items: string[];
  bgClass?: string;
}) {
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <div className={`overflow-hidden border-y-2 border-[#080808] py-2.5 ${bgClass}`}>
      <div className="animate-zine-marquee flex items-center gap-6">
        {repeated.map((txt, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-6 whitespace-nowrap font-display text-lg uppercase tracking-[0.06em]"
          >
            <span>{txt}</span>
            <span className="inline-block h-2.5 w-2.5 rotate-45 bg-current" />
          </span>
        ))}
      </div>
    </div>
  );
}
