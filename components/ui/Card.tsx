import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  surface?: "ivory" | "linen" | "bone" | "charcoal" | "espresso";
}

const SURFACES = {
  ivory: "bg-ivory border-mist text-charcoal",
  linen: "bg-linen border-mist text-charcoal",
  bone: "bg-bone border-mist text-charcoal",
  charcoal: "bg-charcoal border-cocoa text-linen dark-surface",
  espresso: "bg-espresso border-cocoa text-linen dark-surface",
};

export function Card({ children, className = "", surface = "linen" }: CardProps) {
  return (
    <div className={`rounded-2xl border p-5 sm:p-6 min-w-0 ${SURFACES[surface]} ${className}`.trim()}>
      {children}
    </div>
  );
}

