"use client";

import React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LANG_COOKIE, type Locale } from "@/lib/i18n";

interface LanguageToggleProps {
  lang: Locale;
  inverted?: boolean;
}

export function LanguageToggle({ lang, inverted = false }: LanguageToggleProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const switchTo = (nextLang: Locale) => {
    if (nextLang === lang) return;
    document.cookie = `${LANG_COOKIE}=${nextLang}; path=/; max-age=31536000; samesite=lax`;

    const currentPath = pathname || `/${lang}`;
    const segments = currentPath.split("/");
    if (segments[1] === "id" || segments[1] === "en") {
      segments[1] = nextLang;
    } else {
      segments.splice(1, 0, nextLang);
    }
    const nextPath = segments.join("/") || `/${nextLang}`;
    const query = searchParams?.toString();
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    const target = `${nextPath}${query ? `?${query}` : ""}${hash}`;
    router.replace(target, { scroll: false });
  };

  return (
    <div
      role="group"
      aria-label="Language switch ID EN"
      className={`inline-flex items-center rounded-full border p-0.5 text-xs font-medium tracking-wider shrink-0 ${
        inverted ? "border-cocoa bg-espresso/60" : "border-mist bg-linen"
      }`}
    >
      <button
        type="button"
        onClick={() => switchTo("id")}
        aria-pressed={lang === "id"}
        className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
          lang === "id"
            ? inverted
              ? "bg-sandstone text-espresso"
              : "bg-charcoal text-linen"
            : inverted
            ? "text-taupe hover:text-linen"
            : "text-umber hover:text-charcoal"
        }`}
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => switchTo("en")}
        aria-pressed={lang === "en"}
        className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
          lang === "en"
            ? inverted
              ? "bg-sandstone text-espresso"
              : "bg-charcoal text-linen"
            : inverted
            ? "text-taupe hover:text-linen"
            : "text-umber hover:text-charcoal"
        }`}
      >
        EN
      </button>
    </div>
  );
}

