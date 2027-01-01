import React from "react";
import Image from "next/image";
import { ArrowRight, Check, Clock, Heart, MessageSquare, Download, Sparkles } from "lucide-react";
import {
  formatDate,
  formatHour,
  formatIDR,
  getDictionary,
  normalizeLocale,
  pickLocalized,
} from "@/lib/i18n";
import { getAllGear, getPackages, getStudios } from "@/lib/db/repositories";
import { getNextAvailableSlotsToday } from "@/lib/booking";
import {
  SEED_FAQS,
  SEED_INDUSTRIES,
  SEED_PORTFOLIO,
  SEED_TESTIMONIALS,
} from "@/data/seed/content";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import {
  PodcastAudioSample,
  PortfolioFilterGrid,
  QuickBookBar,
  TestimonialsCarousel,
} from "@/components/home/HomeInteractive";

export const dynamic = "force-dynamic";

const CLIENT_LOGOS = [
  "KARSA APPAREL",
  "SORA BEAUTY",
  "KOPI SENJA",
  "SUARA BISNIS",
  "LUMINA STORE",
  "FRAMEHOUSE",
];

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);

  const [studios, gear, packages, liveSlots] = await Promise.all([
    getStudios(),
    getAllGear(),
    getPackages(),
    getNextAvailableSlotsToday(),
  ]);

  const topPackages = packages.filter((p) => p.popular).slice(0, 3);
  const popularGear = gear.slice(0, 8);
  const topFaqs = SEED_FAQS.slice(0, 6);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "CommercialLab",
    description: dict.meta.defaultDescription,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Jl. Kemang Raya No. 88, Bangka, Mampang Prapatan",
      addressLocality: "Jakarta Selatan",
      postalCode: "12730",
      addressCountry: "ID",
    },
    telephone: "+62 812 0000 8888",
    email: "hello@commerciallab.id",
    openingHours: "Mo-Su 07:00-23:00",
    priceRange: "Rp 350.000 to Rp 18.500.000",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 2. HERO */}
      <section className="relative overflow-hidden bg-espresso text-linen dark-surface">
        <div className="absolute inset-0">
          <Image
            src="/images/studioCyclorama.jpg"
            alt="CommercialLab Jakarta Cyclorama Studio"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-espresso/75 via-espresso/60 to-espresso/95" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="max-w-3xl animate-fade-rise">
            <p className="eyebrow text-sandstone">{dict.home.eyebrow}</p>
            <h1 className="heading-hero mt-3 font-medium text-linen">
              {dict.home.heroTitle}
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-linen/85 max-w-2xl">
              {dict.home.heroSubtext}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <LocalizedLink
                href="/book"
                lang={lang}
                className={getButtonClasses("sandstone", "lg")}
              >
                {dict.home.checkAvailability}
                <ArrowRight className="h-4 w-4" />
              </LocalizedLink>
              <LocalizedLink
                href="/pricing"
                lang={lang}
                className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-linen/50 px-7 py-3 text-sm font-medium text-linen hover:bg-linen hover:text-espresso transition-colors"
              >
                {dict.home.seePriceList}
              </LocalizedLink>
            </div>
          </div>

          <QuickBookBar lang={lang} dict={dict} studios={studios} />
        </div>
      </section>

      {/* 3. TRUST BAR */}
      <section className="border-b border-mist bg-linen">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-center">
            {[
              dict.home.stats.studios,
              dict.home.stats.gear,
              dict.home.stats.sessions,
              dict.home.stats.rating,
            ].map((stat) => (
              <div key={stat} className="rounded-xl border border-mist bg-ivory px-3 py-4">
                <p className="font-serif text-xl sm:text-2xl font-medium text-charcoal">{stat}</p>
              </div>
            ))}
          </div>

          <div className="text-center space-y-3">
            <p className="eyebrow text-umber">{dict.home.trustEyebrow}</p>
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs sm:text-sm font-semibold tracking-[0.2em] text-umber/80">
              {CLIENT_LOGOS.map((brand) => (
                <span key={brand}>{brand}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. STUDIOS GRID */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div className="max-w-2xl">
            <p className="eyebrow text-umber">{dict.home.studiosEyebrow}</p>
            <h2 className="heading-xl mt-2 font-medium text-charcoal">{dict.home.studiosTitle}</h2>
            <p className="mt-3 text-sm sm:text-base text-umber">{dict.home.studiosSubtitle}</p>
          </div>
          <LocalizedLink href="/studios" lang={lang} className={getButtonClasses("secondary", "sm")}>
            {dict.home.viewAllStudios}
          </LocalizedLink>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {studios.map((studio) => (
            <article
              key={studio.slug}
              className="group rounded-2xl border border-mist bg-linen overflow-hidden flex flex-col"
            >
              <LocalizedLink
                href={`/studios/${studio.slug}`}
                lang={lang}
                className="relative aspect-[16/10] w-full overflow-hidden bg-bone block"
              >
                <Image
                  src={studio.images[0]}
                  alt={pickLocalized(studio.name, lang)}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3">
                  <Badge tone="dark">{studio.dimensions}</Badge>
                </span>
              </LocalizedLink>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <h3 className="font-serif text-2xl font-medium text-charcoal">
                    <LocalizedLink href={`/studios/${studio.slug}`} lang={lang} className="hover:underline">
                      {pickLocalized(studio.name, lang)}
                    </LocalizedLink>
                  </h3>
                  <p className="text-sm text-umber">{pickLocalized(studio.shortDesc, lang)}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {studio.bestFor.slice(0, 3).map((tag) => (
                      <Badge key={tag.en} tone="neutral">
                        {pickLocalized(tag, lang)}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-mist pt-4">
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-umber">{dict.common.from}</p>
                    <p className="font-serif text-xl font-semibold text-charcoal">
                      {formatIDR(studio.weekdayRate)}{" "}
                      <span className="font-sans text-xs font-normal text-umber">
                        / {dict.common.hour}
                      </span>
                    </p>
                  </div>
                  <LocalizedLink
                    href={`/book?studio=${studio.slug}`}
                    lang={lang}
                    className={getButtonClasses("primary", "sm")}
                  >
                    {dict.nav.bookNow}
                  </LocalizedLink>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5. HOW IT WORKS (DARK SECTION) */}
      <section className="bg-charcoal text-linen dark-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="eyebrow text-sandstone">{dict.home.howEyebrow}</p>
            <h2 className="heading-xl mt-2 font-medium text-linen">{dict.home.howTitle}</h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {dict.home.howSteps.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-cocoa bg-espresso/60 p-6 space-y-3"
              >
                <span className="font-serif text-3xl text-sandstone">{item.step}</span>
                <h3 className="font-serif text-2xl font-medium text-linen">{item.title}</h3>
                <p className="text-sm leading-relaxed text-taupe">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PACKAGES HIGHLIGHT */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div className="max-w-2xl">
            <p className="eyebrow text-umber">{dict.home.packagesEyebrow}</p>
            <h2 className="heading-xl mt-2 font-medium text-charcoal">{dict.home.packagesTitle}</h2>
            <p className="mt-2 text-sm text-umber">{dict.home.packagesSubtitle}</p>
          </div>
          <LocalizedLink href="/packages" lang={lang} className={getButtonClasses("secondary", "sm")}>
            {dict.home.viewAllPackages}
          </LocalizedLink>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {topPackages.map((pkg) => (
            <Card key={pkg.slug} surface="linen" className="flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="sandstone">
                    {pkg.durationHours} {dict.common.hours}
                  </Badge>
                  <Sparkles className="h-4 w-4 text-sandstone" />
                </div>
                <h3 className="font-serif text-2xl font-medium text-charcoal">
                  {pickLocalized(pkg.name, lang)}
                </h3>
                <p className="text-sm text-umber">{pickLocalized(pkg.tagline, lang)}</p>
                <p className="font-serif text-3xl font-semibold text-charcoal pt-1">
                  {formatIDR(pkg.price)}
                </p>
                <ul className="space-y-2 pt-2 border-t border-mist text-sm text-charcoal">
                  {pkg.includes.map((inc) => (
                    <li key={inc.en} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-olive shrink-0 mt-0.5" />
                      <span>{pickLocalized(inc, lang)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <LocalizedLink
                href={`/book?package=${pkg.slug}`}
                lang={lang}
                className={getButtonClasses("primary", "md", true)}
              >
                {dict.nav.bookNow}
              </LocalizedLink>
            </Card>
          ))}
        </div>
      </section>

      {/* 7. PODCAST SPOTLIGHT */}
      <section className="bg-charcoal text-linen dark-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="eyebrow text-sandstone">{dict.home.podcastEyebrow}</p>
            <h2 className="heading-xl font-medium text-linen">{dict.home.podcastTitle}</h2>
            <p className="text-sm sm:text-base leading-relaxed text-taupe">
              {dict.home.podcastDesc}
            </p>
            <PodcastAudioSample
              title={dict.home.podcastSampleTitle}
              subtitle={dict.home.podcastSampleSubtitle}
            />
            <div className="pt-2">
              <LocalizedLink
                href="/book?studio=podcast"
                lang={lang}
                className={getButtonClasses("sandstone", "lg")}
              >
                {dict.home.podcastCta}
                <ArrowRight className="h-4 w-4" />
              </LocalizedLink>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-cocoa">
              <Image
                src="/images/studioPodcast.jpg"
                alt="CommercialLab Podcast Room Jakarta"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8. GEAR HIGHLIGHT SCROLLER */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-umber">{dict.home.gearEyebrow}</p>
            <h2 className="heading-xl mt-2 font-medium text-charcoal">{dict.home.gearTitle}</h2>
            <p className="mt-2 text-sm text-umber">{dict.home.gearSubtitle}</p>
          </div>
          <LocalizedLink href="/gear" lang={lang} className={getButtonClasses("secondary", "sm")}>
            {dict.home.viewAllGear}
          </LocalizedLink>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar">
          {popularGear.map((item) => (
            <div
              key={item.id}
              className="snap-start shrink-0 w-[260px] sm:w-[290px] rounded-2xl border border-mist bg-linen overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/10] bg-bone">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="290px"
                    className="object-cover"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <p className="text-[11px] uppercase tracking-wider text-umber">{item.brand}</p>
                  <h3 className="font-serif text-lg font-medium text-charcoal">{item.name}</h3>
                  <p className="text-xs text-umber line-clamp-2">
                    {pickLocalized(item.description, lang)}
                  </p>
                </div>
              </div>
              <div className="px-4 pb-4 pt-2 border-t border-mist flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-charcoal">
                  {formatIDR(item.sessionRate)}
                </span>
                <LocalizedLink
                  href={`/book?gear=${item.id}`}
                  lang={lang}
                  className="text-xs font-medium text-charcoal underline underline-offset-4 hover:text-umber"
                >
                  {dict.common.addToBooking}
                </LocalizedLink>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. INDUSTRIES */}
      <section className="border-y border-mist bg-bone/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="eyebrow text-umber">{dict.home.industriesEyebrow}</p>
            <h2 className="heading-xl mt-2 font-medium text-charcoal">{dict.home.industriesTitle}</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SEED_INDUSTRIES.map((ind) => (
              <LocalizedLink
                key={ind.id}
                href={`/studios/${ind.recommendedStudio}`}
                lang={lang}
                className="rounded-2xl border border-mist bg-ivory p-5 hover:border-charcoal transition-colors space-y-2"
              >
                <h3 className="font-serif text-xl font-medium text-charcoal">
                  {pickLocalized(ind.title, lang)}
                </h3>
                <p className="text-xs leading-relaxed text-umber">
                  {pickLocalized(ind.desc, lang)}
                </p>
              </LocalizedLink>
            ))}
          </div>
        </div>
      </section>

      {/* 10. PORTFOLIO PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-umber">{dict.home.portfolioEyebrow}</p>
            <h2 className="heading-xl mt-2 font-medium text-charcoal">{dict.home.portfolioTitle}</h2>
          </div>
          <LocalizedLink href="/portfolio" lang={lang} className={getButtonClasses("secondary", "sm")}>
            {dict.home.viewFullPortfolio}
          </LocalizedLink>
        </div>

        <PortfolioFilterGrid lang={lang} dict={dict} items={SEED_PORTFOLIO} />
      </section>

      {/* 11. CLIENT GALLERY TEASER */}
      <section className="border-y border-mist bg-linen">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="eyebrow text-umber">{dict.home.galleryEyebrow}</p>
            <h2 className="heading-xl font-medium text-charcoal">{dict.home.galleryTitle}</h2>
            <p className="text-sm sm:text-base leading-relaxed text-umber">
              {dict.home.galleryDesc}
            </p>
            <ul className="space-y-2.5 text-sm text-charcoal">
              {dict.home.galleryBenefits.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-olive shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <LocalizedLink href="/login" lang={lang} className={getButtonClasses("primary", "lg")}>
                {dict.home.galleryCta}
                <ArrowRight className="h-4 w-4" />
              </LocalizedLink>
            </div>
          </div>

          <div className="lg:col-span-6">
            <Card surface="ivory" className="space-y-4 shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-mist pb-3">
                <div>
                  <p className="text-xs text-umber">Karsa Apparel · CL-2688</p>
                  <p className="font-serif text-lg font-medium text-charcoal">
                    {lang === "id" ? "Galeri Proofing Klien" : "Client Proofing Gallery"}
                  </p>
                </div>
                <Badge tone="olive">12 / 30 selected</Badge>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {["/images/portfolioFashion.jpg", "/images/studioProduct.jpg", "/images/portfolioFood.jpg", "/images/studioDaylight.jpg"].map(
                  (img, idx) => (
                    <div key={img} className="relative aspect-[4/3] rounded-xl overflow-hidden bg-bone">
                      <Image src={img} alt="Gallery preview" fill sizes="240px" className="object-cover" />
                      <div className="absolute bottom-2 right-2 flex items-center gap-1.5 rounded-full bg-espresso/80 px-2.5 py-1 text-[11px] text-linen">
                        <Heart className={`h-3 w-3 ${idx < 2 ? "fill-rose text-rose" : ""}`} />
                        <MessageSquare className="h-3 w-3" />
                        <Download className="h-3 w-3" />
                      </div>
                    </div>
                  )
                )}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 12. TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8">
          <p className="eyebrow text-umber">{dict.home.testimonialsEyebrow}</p>
          <h2 className="heading-xl mt-2 font-medium text-charcoal">{dict.home.testimonialsTitle}</h2>
        </div>
        <TestimonialsCarousel lang={lang} items={SEED_TESTIMONIALS} />
      </section>

      {/* 13. LIVE AVAILABILITY TEASER */}
      <section className="border-y border-mist bg-linen">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <p className="eyebrow text-umber">{dict.home.liveEyebrow}</p>
            <h2 className="heading-xl mt-2 font-medium text-charcoal">{dict.home.liveTitle}</h2>
            <p className="mt-2 text-sm text-umber">{dict.home.liveSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {liveSlots.map((item) => (
              <Card key={item.studio.slug} surface="ivory" className="flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <Badge tone="olive">
                    <Clock className="h-3 w-3" />
                    {formatHour(item.nextHour, lang)} WIB
                  </Badge>
                  <h3 className="font-serif text-lg font-medium text-charcoal pt-1">
                    {pickLocalized(item.studio.name, lang)}
                  </h3>
                  <p className="text-xs text-umber">{formatDate(item.date, lang)}</p>
                  <p className="text-sm font-semibold text-charcoal">
                    {formatIDR(item.rate)} / {dict.common.hour}
                  </p>
                </div>
                <LocalizedLink
                  href={`/book?studio=${item.studio.slug}&date=${item.date}&start=${item.nextHour}&duration=${item.studio.minHours}`}
                  lang={lang}
                  className={getButtonClasses("secondary", "sm", true)}
                >
                  {dict.nav.bookNow}
                </LocalizedLink>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 14. FAQ PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-umber">{dict.home.faqEyebrow}</p>
            <h2 className="heading-xl mt-2 font-medium text-charcoal">{dict.home.faqTitle}</h2>
          </div>
          <LocalizedLink href="/faq" lang={lang} className={getButtonClasses("secondary", "sm")}>
            {dict.home.viewAllFaq}
          </LocalizedLink>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {topFaqs.map((faq) => (
            <details
              key={faq.id}
              className="group rounded-2xl border border-mist bg-linen p-5 open:bg-ivory transition-colors"
            >
              <summary className="cursor-pointer list-none font-serif text-xl font-medium text-charcoal flex items-center justify-between gap-3">
                <span>{pickLocalized(faq.question, lang)}</span>
                <span className="text-sandstone text-xl shrink-0 group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-umber">
                {pickLocalized(faq.answer, lang)}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* 15. FINAL CTA */}
      <section className="bg-charcoal text-linen dark-surface">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:py-20 text-center space-y-5">
          <p className="eyebrow text-sandstone">{dict.home.ctaEyebrow}</p>
          <h2 className="heading-xl font-medium text-linen">{dict.home.ctaTitle}</h2>
          <p className="text-sm sm:text-base text-taupe max-w-2xl mx-auto">
            {dict.home.ctaSubtext}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <LocalizedLink
              href="/book"
              lang={lang}
              className={getButtonClasses("sandstone", "lg")}
            >
              {dict.home.ctaBook}
              <ArrowRight className="h-4 w-4" />
            </LocalizedLink>
            <a
              href="https://wa.me/6281200008888"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-linen/50 px-7 py-3 text-sm font-medium text-linen hover:bg-linen hover:text-espresso transition-colors"
            >
              {dict.home.ctaWhatsapp}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

