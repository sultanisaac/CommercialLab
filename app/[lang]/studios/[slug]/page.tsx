import React from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Check, Zap, Truck, Star, Users, Maximize2, Clock } from "lucide-react";
import {
  formatDate,
  formatIDR,
  formatWeekdayShort,
  getDictionary,
  getJakartaDateKey,
  normalizeLocale,
  pickLocalized,
} from "@/lib/i18n";
import { getStudioBySlug } from "@/lib/db/repositories";
import { getStudioAvailability } from "@/lib/booking";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { getButtonClasses } from "@/components/ui/Button";
import { StudioGalleryAndShare } from "@/components/studios/StudioDetailClient";

export const dynamic = "force-dynamic";

export default async function StudioDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const studio = await getStudioBySlug(slug);
  if (!studio) notFound();

  const days = Array.from({ length: 7 }).map((_, i) =>
    getJakartaDateKey(new Date(Date.now() + i * 86400000))
  );
  const weekPreview = await Promise.all(
    days.map(async (d) => {
      const avail = await getStudioAvailability(studio.slug, d);
      const openCount = avail?.slots.filter((s) => s.state === "available").length ?? 0;
      return { date: d, openCount };
    })
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `CommercialLab ${pickLocalized(studio.name, lang)}`,
    description: pickLocalized(studio.description, lang),
    offers: {
      "@type": "Offer",
      priceCurrency: "IDR",
      price: studio.weekdayRate,
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 pb-28 md:pb-16 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3">
          <LocalizedLink href="/studios" lang={lang} className="text-xs font-medium text-umber hover:text-charcoal">
            &larr; {dict.nav.studios}
          </LocalizedLink>
          <h1 className="heading-xl font-medium text-charcoal">{pickLocalized(studio.name, lang)}</h1>
          <div className="flex flex-wrap gap-2">
            <Badge tone="sandstone">
              <Maximize2 className="h-3 w-3" />
              {studio.dimensions} · {studio.ceilingHeight}
            </Badge>
            <Badge tone="neutral">
              <Users className="h-3 w-3" />
              {dict.common.maxCapacity} {studio.maxPeople} {dict.common.people}
            </Badge>
            <Badge tone="neutral">
              <Clock className="h-3 w-3" />
              {dict.common.minHours} {studio.minHours} {dict.common.hours}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-8 min-w-0">
            <StudioGalleryAndShare
              lang={lang}
              dict={dict}
              slug={studio.slug}
              name={pickLocalized(studio.name, lang)}
              images={studio.images}
              weekdayRate={studio.weekdayRate}
            />

            <div className="space-y-3">
              <p className="text-base leading-relaxed text-charcoal">
                {pickLocalized(studio.description, lang)}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {studio.bestFor.map((tag) => (
                  <Badge key={tag.en} tone="sandstone">
                    {pickLocalized(tag, lang)}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Specs & Included */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Card surface="linen" className="space-y-3">
                <h2 className="font-serif text-2xl font-medium text-charcoal">{dict.studios.specs}</h2>
                <ul className="space-y-2 text-sm text-charcoal">
                  {studio.specs.map((sp) => (
                    <li key={sp.en} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-sandstone shrink-0 mt-0.5" />
                      <span>{pickLocalized(sp, lang)}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card surface="linen" className="space-y-3">
                <h2 className="font-serif text-2xl font-medium text-charcoal">{dict.studios.included}</h2>
                <ul className="space-y-2 text-sm text-charcoal">
                  {studio.included.map((inc) => (
                    <li key={inc.en} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-olive shrink-0 mt-0.5" />
                      <span>{pickLocalized(inc, lang)}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            {/* Power & Load In */}
            <Card surface="ivory" className="space-y-4">
              <h2 className="font-serif text-2xl font-medium text-charcoal">{dict.studios.powerLoadIn}</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                <div className="flex items-start gap-3">
                  <Zap className="h-5 w-5 text-sandstone shrink-0 mt-0.5" />
                  <p className="text-umber">{pickLocalized(studio.powerSpecs, lang)}</p>
                </div>
                <div className="flex items-start gap-3">
                  <Truck className="h-5 w-5 text-sandstone shrink-0 mt-0.5" />
                  <p className="text-umber">{pickLocalized(studio.loadInInfo, lang)}</p>
                </div>
              </div>
            </Card>

            {/* Floor Plan */}
            <Card surface="linen" className="space-y-3">
              <h2 className="font-serif text-2xl font-medium text-charcoal">{dict.studios.floorPlan}</h2>
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-mist bg-ivory">
                <Image
                  src={studio.floorPlanImage}
                  alt={`${pickLocalized(studio.name, lang)} floor plan`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-contain p-2"
                />
              </div>
            </Card>

            {/* 7 Day Availability Preview */}
            <Card surface="linen" className="space-y-4">
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {dict.studios.availabilityPreview}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                {weekPreview.map((day) => (
                  <LocalizedLink
                    key={day.date}
                    href={`/book?studio=${studio.slug}&date=${day.date}`}
                    lang={lang}
                    className="rounded-xl border border-mist bg-ivory p-3 text-center hover:border-charcoal transition-colors"
                  >
                    <p className="text-[11px] uppercase text-umber">{formatWeekdayShort(day.date, lang)}</p>
                    <p className="font-serif text-xl font-medium text-charcoal">{day.date.slice(8, 10)}</p>
                    <p className={`text-[11px] font-medium mt-1 ${day.openCount > 0 ? "text-olive" : "text-brick"}`}>
                      {day.openCount} {dict.common.hours}
                    </p>
                  </LocalizedLink>
                ))}
              </div>
            </Card>

            {/* Reviews */}
            {studio.reviews.length > 0 ? (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-medium text-charcoal">{dict.studios.reviews}</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {studio.reviews.map((rev) => (
                    <Card key={rev.id} surface="ivory" className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex gap-0.5 text-sandstone">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-sandstone" />
                          ))}
                        </div>
                        <span className="text-xs text-umber">{formatDate(rev.date, lang)}</span>
                      </div>
                      <p className="text-sm text-charcoal">{pickLocalized(rev.comment, lang)}</p>
                      <p className="text-xs font-semibold text-umber">
                        {rev.author} · {rev.company}
                      </p>
                    </Card>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Sticky Pricing & Book Card */}
          <aside className="lg:col-span-4 min-w-0">
            <Card surface="ivory" className="lg:sticky lg:top-24 space-y-5">
              <div className="space-y-3">
                <p className="eyebrow text-umber">{dict.nav.pricing}</p>
                <div className="flex justify-between items-baseline border-b border-mist pb-3">
                  <span className="text-sm text-umber">{dict.common.weekday}</span>
                  <span className="font-serif text-2xl font-semibold text-charcoal">
                    {formatIDR(studio.weekdayRate)} / {dict.common.hour}
                  </span>
                </div>
                <div className="flex justify-between items-baseline border-b border-mist pb-3">
                  <span className="text-sm text-umber">{dict.common.weekendPeak}</span>
                  <span className="font-serif text-2xl font-semibold text-charcoal">
                    {formatIDR(studio.weekendPeakRate)} / {dict.common.hour}
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-olive/10 border border-olive/30 p-3 text-xs text-olive font-medium">
                {dict.common.offPeakBadge}
              </div>

              <p className="text-xs text-umber leading-relaxed">{dict.studios.peakInfo}</p>
              <p className="text-xs text-umber">{dict.common.beforeTaxNote}</p>

              <LocalizedLink
                href={`/book?studio=${studio.slug}`}
                lang={lang}
                className={getButtonClasses("primary", "lg", true)}
              >
                {dict.common.bookStudio}
              </LocalizedLink>
              <LocalizedLink
                href="/gear"
                lang={lang}
                className={getButtonClasses("secondary", "md", true)}
              >
                {dict.studios.addOns}
              </LocalizedLink>
            </Card>
          </aside>
        </div>
      </div>
    </>
  );
}

