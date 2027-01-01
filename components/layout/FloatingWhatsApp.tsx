"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import type { Locale } from "@/lib/i18n";

export function FloatingWhatsApp({ lang }: { lang: Locale }) {
  const pathname = usePathname() || "";
  // Lift button higher on pages with a mobile sticky booking bar
  const hasStickyBar =
    pathname.includes("/book") || /\/(id|en)\/studios\/[^/]+/.test(pathname);

  const message =
    lang === "id"
      ? "Halo CommercialLab, saya ingin menanyakan ketersediaan studio."
      : "Hello CommercialLab, I would like to ask about studio availability.";

  const href = `https://wa.me/6281200008888?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp CommercialLab"
      className={`fixed right-4 z-30 inline-flex h-12 w-12 items-center justify-center rounded-full bg-whatsapp text-white shadow-lg transition-transform hover:scale-105 no-print ${
        hasStickyBar ? "bottom-24 md:bottom-6" : "bottom-5"
      }`}
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}

