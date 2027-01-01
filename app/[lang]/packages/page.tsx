import React from "react";
import { Check, ArrowRight } from "lucide-react";
import { formatIDR, getDictionary, normalizeLocale, pickLocalized } from "@/lib/i18n";
import { getPackages } from "@/lib/db/repositories";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export default async function PackagesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const packages = await getPackages();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="eyebrow text-umber">{dict.home.packagesEyebrow}</p>
        <h1 className="heading-xl font-medium text-charcoal">{dict.home.packagesTitle}</h1>
        <p className="text-sm sm:text-base text-umber">{dict.home.packagesSubtitle}</p>
        <p className="text-xs text-umber">{dict.common.beforeTaxNote}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {packages.map((pkg) => (
          <Card key={pkg.slug} surface="linen" className="flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="sandstone">
                  {pkg.durationHours} {dict.common.hours}
                </Badge>
                {pkg.popular ? (
                  <Badge tone="olive">{lang === "id" ? "Terpopuler" : "Best Seller"}</Badge>
                ) : null}
              </div>
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {pickLocalized(pkg.name, lang)}
              </h2>
              <p className="text-sm text-umber">{pickLocalized(pkg.tagline, lang)}</p>
              <p className="font-serif text-3xl font-semibold text-charcoal pt-1">
                {formatIDR(pkg.price)}
              </p>
              <ul className="space-y-2 border-t border-mist pt-3 text-sm text-charcoal">
                {pkg.includes.map((inc) => (
                  <li key={inc.en} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-olive shrink-0 mt-0.5" />
                    <span>{pickLocalized(inc, lang)}</span>
                  </li>
                ))}
              </ul>
              <p className="rounded-xl bg-ivory border border-mist p-3 text-xs text-umber">
                <strong>{lang === "id" ? "Hasil akhir:" : "Deliverables:"}</strong>{" "}
                {pickLocalized(pkg.deliverables, lang)}
              </p>
            </div>
            <LocalizedLink
              href={`/book?package=${pkg.slug}`}
              lang={lang}
              className={getButtonClasses("primary", "md", true)}
            >
              {dict.nav.bookNow}
              <ArrowRight className="h-4 w-4" />
            </LocalizedLink>
          </Card>
        ))}
      </div>
    </div>
  );
}

