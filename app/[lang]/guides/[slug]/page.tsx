import React from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Check, Download, ArrowRight } from "lucide-react";
import { formatDate, getDictionary, normalizeLocale, pickLocalized } from "@/lib/i18n";
import { SEED_GUIDES } from "@/data/seed/content";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { getButtonClasses } from "@/components/ui/Button";

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const guide = SEED_GUIDES.find((g) => g.slug === slug);
  if (!guide) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: pickLocalized(guide.title, lang),
    datePublished: guide.publishedAt,
    author: { "@type": "Organization", name: "CommercialLab Jakarta" },
  };

  const templateContent = encodeURIComponent(
    `COMMERCIALLAB CREATIVE BRIEF TEMPLATE\n\n1. Brand & Campaign Name:\n2. Target Channels & Aspect Ratios (1:1, 4:5, 9:16, 16:9):\n3. Preferred Studio & Hours:\n4. Priority Shot List (Top 10 Frames):\n5. Props, Wardrobe & Surface Notes:\n6. Day of Shoot Point of Contact:\n`
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-8">
        <LocalizedLink href="/guides" lang={lang} className="text-xs font-medium text-umber hover:text-charcoal">
          &larr; {dict.nav.guides}
        </LocalizedLink>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-umber">
            <Badge tone="sandstone">{pickLocalized(guide.category, lang)}</Badge>
            <span>{formatDate(guide.publishedAt, lang)}</span>
            <span>{guide.readMinutes} min</span>
          </div>
          <h1 className="heading-xl font-medium text-charcoal">
            {pickLocalized(guide.title, lang)}
          </h1>
          <p className="text-base text-umber leading-relaxed">{pickLocalized(guide.excerpt, lang)}</p>
        </header>

        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-mist bg-bone">
          <Image
            src={guide.coverImage}
            alt={pickLocalized(guide.title, lang)}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
        </div>

        <div className="space-y-8">
          {guide.sections.map((sec) => (
            <section key={sec.heading.en} className="space-y-3">
              <h2 className="heading-md font-medium text-charcoal">
                {pickLocalized(sec.heading, lang)}
              </h2>
              {sec.body.map((p, idx) => (
                <p key={idx} className="text-sm sm:text-base leading-relaxed text-charcoal/90">
                  {pickLocalized(p, lang)}
                </p>
              ))}
              {sec.bullets ? (
                <ul className="space-y-2 pt-1">
                  {sec.bullets.map((b) => (
                    <li key={b.en} className="flex items-start gap-2.5 text-sm text-charcoal">
                      <Check className="h-4 w-4 text-olive shrink-0 mt-1" />
                      <span>{pickLocalized(b, lang)}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        {guide.hasDownloadableTemplate ? (
          <Card surface="linen" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-xl font-medium text-charcoal">
                {lang === "id" ? "Template Brief Kreatif Siap Pakai" : "Downloadable Creative Brief Template"}
              </h3>
              <p className="text-xs text-umber mt-1">
                {lang === "id"
                  ? "Unduh dan isi sebelum sesi agar fotografer serta tim lampu langsung siap."
                  : "Download and share with your team before arriving on set."}
              </p>
            </div>
            <a
              href={`data:text/plain;charset=utf-8,${templateContent}`}
              download="CommercialLab-Creative-Brief-Template.txt"
              className={getButtonClasses("secondary", "sm")}
            >
              <Download className="h-4 w-4" />
              {dict.common.download}
            </a>
          </Card>
        ) : null}

        <Card surface="charcoal" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-serif text-2xl font-medium text-linen">{dict.home.ctaTitle}</h3>
            <p className="text-xs text-taupe">{dict.meta.tagline}</p>
          </div>
          <LocalizedLink href="/book" lang={lang} className={getButtonClasses("sandstone", "md")}>
            {dict.nav.bookNow}
            <ArrowRight className="h-4 w-4" />
          </LocalizedLink>
        </Card>
      </article>
    </>
  );
}

