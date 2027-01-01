import React from "react";
import { ArrowRight } from "lucide-react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { Card } from "@/components/ui/Card";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";

export default async function ProcessPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="eyebrow text-umber">{dict.home.howEyebrow}</p>
        <h1 className="heading-xl font-medium text-charcoal">{dict.home.howTitle}</h1>
        <p className="text-sm sm:text-base text-umber">
          {lang === "id"
            ? "Alur kerja terintegrasi kami menghilangkan negosiasi lambat dan tautan file yang tercecer."
            : "Our streamlined workflow removes back and forth scheduling delays and scattered file transfers."}
        </p>
      </div>

      <div className="space-y-5">
        {dict.home.howSteps.map((step) => (
          <Card key={step.step} surface="linen" className="flex flex-col sm:flex-row gap-5 items-start">
            <span className="font-serif text-4xl font-medium text-sandstone shrink-0">{step.step}</span>
            <div className="space-y-2">
              <h2 className="font-serif text-2xl font-medium text-charcoal">{step.title}</h2>
              <p className="text-sm leading-relaxed text-umber">{step.desc}</p>
            </div>
          </Card>
        ))}
      </div>

      <Card surface="charcoal" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-medium text-linen">{dict.home.ctaTitle}</h2>
          <p className="text-sm text-taupe">{dict.home.ctaSubtext}</p>
        </div>
        <LocalizedLink href="/book" lang={lang} className={getButtonClasses("sandstone", "md")}>
          {dict.nav.bookNow}
          <ArrowRight className="h-4 w-4" />
        </LocalizedLink>
      </Card>
    </div>
  );
}

