import React from "react";

interface BrandLogoProps {
  inverted?: boolean;
  compact?: boolean;
}

export function BrandLogo({ inverted = false, compact = false }: BrandLogoProps) {
  const strokeColor = inverted ? "#F4F1EA" : "#1E1D1B";
  const accentColor = "#C8B9A6";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={compact ? 24 : 28}
        height={compact ? 24 : 28}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2" y="2" width="24" height="24" rx="2" stroke={strokeColor} strokeWidth="1.5" />
        <path d="M9 2V9H2" stroke={accentColor} strokeWidth="1.5" />
        <path d="M19 26V19H26" stroke={accentColor} strokeWidth="1.5" />
        <circle cx="14" cy="14" r="4.25" stroke={strokeColor} strokeWidth="1.5" />
      </svg>
      <span
        className={`font-serif tracking-tight leading-none ${
          compact ? "text-xl" : "text-2xl"
        } ${inverted ? "text-linen" : "text-charcoal"}`}
      >
        <span className="font-medium">Commercial</span>
        <span className="italic font-normal">Lab</span>
      </span>
    </span>
  );
}

