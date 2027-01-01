import React from "react";

export type BadgeTone = "neutral" | "sandstone" | "olive" | "brick" | "rose" | "navy" | "dark";

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-bone text-charcoal border-mist",
  sandstone: "bg-sandstone/35 text-charcoal border-sandstone",
  olive: "bg-olive/15 text-olive border-olive/35",
  brick: "bg-brick/15 text-brick border-brick/35",
  rose: "bg-rose/30 text-charcoal border-rose",
  navy: "bg-navy/15 text-navy border-navy/30",
  dark: "bg-charcoal text-linen border-cocoa",
};

export function Badge({ tone = "neutral", children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 whitespace-nowrap shrink-0 ${TONES[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}

export function getStatusTone(status: string): BadgeTone {
  switch (status) {
    case "confirmed":
    case "paid":
    case "completed":
    case "delivered":
    case "done":
    case "available":
      return "olive";
    case "pending":
    case "partial":
    case "proofing":
    case "inProgress":
    case "checkedOut":
      return "rose";
    case "checkedIn":
    case "final":
      return "navy";
    case "cancelled":
    case "expired":
    case "failed":
    case "maintenance":
      return "brick";
    case "refunded":
      return "sandstone";
    default:
      return "neutral";
  }
}

