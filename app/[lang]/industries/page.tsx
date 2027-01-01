import React from "react";
import { ArrowRight } from "lucide-react";
import { getDictionary, normalizeLocale, pickLocalized } from "@/lib/i18n";
import { SEED_INDUSTRIES } from "@/data/seed/content";
import { Card } from "@/components/ui/Card";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";

export default async function IndustriesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="eyebrow text-umber">{dict.home.industriesEyebrow}</p>
        <h1 className="heading-xl font-medium text-charcoal">{dict.home.industriesTitle}</h1>
        <p className="text-sm sm:text-base text-umber">
          {lang === "id"
            ? "Setiap industri memiliki alur kerja berbeda. Temukan rekomendasi studio dan paket CommercialLab yang paling efisien untuk tim Anda."
            : "Every sector shoots differently. Explore the spaces and workflows tailored to your commercial output."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {SEED_INDUSTRIES.map((ind) => (
          <Card key={ind.id} surface="linen" className="flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {pickLocalized(ind.title, lang)}
              </h2>
              <p className="text-sm leading-relaxed text-umber">{pickLocalized(ind.desc, lang)}</p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-mist">
              <LocalizedLink
                href={`/studios/${ind.recommendedStudio}`}
                lang={lang}
                className={getButtonClasses("secondary", "sm")}
              >
                {dict.common.viewDetails}
              </LocalizedLink>
              <LocalizedLink
                href={`/book?studio=${ind.recommendedStudio}`}
                lang={lang}
                className={getButtonClasses("primary", "sm")}
              >
                {dict.nav.bookNow}
                <ArrowRight className="h-3.5 w-3.5" />
              </LocalizedLink>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

