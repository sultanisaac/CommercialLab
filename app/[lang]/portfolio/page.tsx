import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { SEED_PORTFOLIO } from "@/data/seed/content";
import { PortfolioFilterGrid } from "@/components/home/HomeInteractive";

export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-3xl space-y-3">
        <p className="eyebrow text-umber">{dict.home.portfolioEyebrow}</p>
        <h1 className="heading-xl font-medium text-charcoal">{dict.home.portfolioTitle}</h1>
        <p className="text-sm sm:text-base text-umber">
          {lang === "id"
            ? "Contoh hasil pemotretan katalog, kampanye video, siaran langsung, dan podcast yang direkam di CommercialLab Kemang."
            : "Selected commercial stills, brand films, livestreams, and video podcasts produced at CommercialLab Kemang."}
        </p>
      </div>

      <PortfolioFilterGrid lang={lang} dict={dict} items={SEED_PORTFOLIO} />
    </div>
  );
}

