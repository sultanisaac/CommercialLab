import React from "react";
import Image from "next/image";
import { Clock, ArrowRight } from "lucide-react";
import { formatDate, getDictionary, normalizeLocale, pickLocalized } from "@/lib/i18n";
import { SEED_GUIDES } from "@/data/seed/content";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { Badge } from "@/components/ui/Badge";

export default async function GuidesPage({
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
        <p className="eyebrow text-umber">{dict.nav.guides}</p>
        <h1 className="heading-xl font-medium text-charcoal">
          {lang === "id"
            ? "Pusat pengetahuan produksi foto, video, dan podcast"
            : "Commercial photo, video, and podcast production guides"}
        </h1>
        <p className="text-sm sm:text-base text-umber">
          {lang === "id"
            ? "Panduan praktis berbasis pengalaman ribuan sesi di studio CommercialLab Kemang."
            : "Practical playbooks drawn from thousands of commercial sessions inside CommercialLab Kemang."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {SEED_GUIDES.map((guide) => (
          <article
            key={guide.slug}
            className="group rounded-2xl border border-mist bg-linen overflow-hidden flex flex-col justify-between"
          >
            <div>
              <LocalizedLink
                href={`/guides/${guide.slug}`}
                lang={lang}
                className="relative aspect-[16/10] block overflow-hidden bg-bone"
              >
                <Image
                  src={guide.coverImage}
                  alt={pickLocalized(guide.title, lang)}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </LocalizedLink>
              <div className="p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-umber">
                  <Badge tone="sandstone">{pickLocalized(guide.category, lang)}</Badge>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {guide.readMinutes} min
                  </span>
                </div>
                <h2 className="font-serif text-2xl font-medium text-charcoal">
                  <LocalizedLink href={`/guides/${guide.slug}`} lang={lang} className="hover:underline">
                    {pickLocalized(guide.title, lang)}
                  </LocalizedLink>
                </h2>
                <p className="text-xs leading-relaxed text-umber">
                  {pickLocalized(guide.excerpt, lang)}
                </p>
              </div>
            </div>
            <div className="px-5 pb-5 pt-2 flex items-center justify-between text-xs text-umber border-t border-mist">
              <span>{formatDate(guide.publishedAt, lang)}</span>
              <LocalizedLink
                href={`/guides/${guide.slug}`}
                lang={lang}
                className="inline-flex items-center gap-1 font-medium text-charcoal hover:underline"
              >
                {lang === "id" ? "Baca panduan" : "Read guide"}
                <ArrowRight className="h-3.5 w-3.5" />
              </LocalizedLink>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

