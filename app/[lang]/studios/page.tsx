import React from "react";
import Image from "next/image";
import { Users, Maximize2, Clock, ArrowRight } from "lucide-react";
import { formatIDR, getDictionary, normalizeLocale, pickLocalized } from "@/lib/i18n";
import { getStudios } from "@/lib/db/repositories";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { Badge } from "@/components/ui/Badge";
import { getButtonClasses } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export default async function StudiosPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const studios = await getStudios();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="eyebrow text-umber">{dict.studios.eyebrow}</p>
        <h1 className="heading-xl font-medium text-charcoal">{dict.studios.title}</h1>
        <p className="text-sm sm:text-base text-umber">{dict.studios.subtitle}</p>
        <p className="text-xs text-umber">{dict.common.beforeTaxNote}</p>
      </div>

      <div className="space-y-8">
        {studios.map((studio) => (
          <article
            key={studio.slug}
            className="rounded-2xl border border-mist bg-linen overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            <div className="relative aspect-[16/10] lg:aspect-auto lg:col-span-5 bg-bone min-h-[240px]">
              <Image
                src={studio.images[0]}
                alt={pickLocalized(studio.name, lang)}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
            <div className="p-6 sm:p-8 lg:col-span-7 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="sandstone">
                    <Maximize2 className="h-3 w-3" />
                    {studio.dimensions} · {studio.ceilingHeight}
                  </Badge>
                  <Badge tone="neutral">
                    <Users className="h-3 w-3" />
                    {studio.maxPeople} {dict.common.people}
                  </Badge>
                  <Badge tone="neutral">
                    <Clock className="h-3 w-3" />
                    {dict.common.minHours} {studio.minHours} {dict.common.hours}
                  </Badge>
                </div>

                <h2 className="heading-lg font-medium text-charcoal">
                  {pickLocalized(studio.name, lang)}
                </h2>
                <p className="text-sm leading-relaxed text-umber">
                  {pickLocalized(studio.description, lang)}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {studio.bestFor.map((b) => (
                    <Badge key={b.en} tone="neutral">
                      {pickLocalized(b, lang)}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-mist pt-5">
                <div className="flex flex-wrap gap-6">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-umber">
                      {dict.common.weekday}
                    </p>
                    <p className="font-serif text-2xl font-semibold text-charcoal">
                      {formatIDR(studio.weekdayRate)}
                      <span className="font-sans text-xs font-normal text-umber">
                        {" "}
                        / {dict.common.hour}
                      </span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-umber">
                      {dict.common.weekendPeak}
                    </p>
                    <p className="font-serif text-2xl font-semibold text-charcoal">
                      {formatIDR(studio.weekendPeakRate)}
                      <span className="font-sans text-xs font-normal text-umber">
                        {" "}
                        / {dict.common.hour}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <LocalizedLink
                    href={`/studios/${studio.slug}`}
                    lang={lang}
                    className={getButtonClasses("secondary", "sm")}
                  >
                    {dict.common.viewDetails}
                  </LocalizedLink>
                  <LocalizedLink
                    href={`/book?studio=${studio.slug}`}
                    lang={lang}
                    className={getButtonClasses("primary", "sm")}
                  >
                    {dict.nav.bookNow}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </LocalizedLink>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

