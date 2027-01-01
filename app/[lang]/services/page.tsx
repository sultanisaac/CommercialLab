import React from "react";
import { ArrowRight } from "lucide-react";
import { formatIDR, getDictionary, normalizeLocale, pickLocalized } from "@/lib/i18n";
import { SEED_CREW_SERVICES } from "@/data/seed/servicesAndPackages";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);

  const crewOnly = SEED_CREW_SERVICES.filter((s) => s.category === "crew");
  const postOnly = SEED_CREW_SERVICES.filter((s) => s.category !== "crew");

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-3xl space-y-3">
        <p className="eyebrow text-umber">{dict.nav.services}</p>
        <h1 className="heading-xl font-medium text-charcoal">
          {lang === "id"
            ? "Kru produksi dan layanan pasca produksi siap bergabung"
            : "On set production crew and post production services"}
        </h1>
        <p className="text-sm sm:text-base text-umber">
          {lang === "id"
            ? "Tambahkan fotografer, videografer, teknisi podcast, operator livestream, MUA, atau retouching langsung saat booking studio."
            : "Add photographers, videographers, podcast engineers, livestream operators, MUA, or retouching directly inside your studio booking."}
        </p>
      </div>

      <section className="space-y-5">
        <h2 className="heading-lg font-medium text-charcoal">
          {lang === "id" ? "Kru di Lokasi" : "On Set Crew"}
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {crewOnly.map((svc) => (
            <Card key={svc.id} surface="linen" className="flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <Badge tone="sandstone">
                  {dict.common.minHours} {svc.minUnits} {svc.unit}
                </Badge>
                <h3 className="font-serif text-2xl font-medium text-charcoal">
                  {pickLocalized(svc.name, lang)}
                </h3>
                <p className="text-sm text-umber">{pickLocalized(svc.description, lang)}</p>
              </div>
              <div className="flex items-center justify-between border-t border-mist pt-4">
                <p className="font-serif text-2xl font-semibold text-charcoal">
                  {formatIDR(svc.rate)}{" "}
                  <span className="font-sans text-xs font-normal text-umber">/ {svc.unit}</span>
                </p>
                <LocalizedLink href="/book" lang={lang} className={getButtonClasses("secondary", "sm")}>
                  {dict.nav.bookNow}
                </LocalizedLink>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="heading-lg font-medium text-charcoal">
          {lang === "id" ? "Retouching, Editing & Pengiriman Kilat" : "Retouching, Editing & Rush Delivery"}
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {postOnly.map((svc) => (
            <Card key={svc.id} surface="ivory" className="flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <h3 className="font-serif text-2xl font-medium text-charcoal">
                  {pickLocalized(svc.name, lang)}
                </h3>
                <p className="text-sm text-umber">{pickLocalized(svc.description, lang)}</p>
              </div>
              <div className="flex items-center justify-between border-t border-mist pt-4">
                <p className="font-serif text-2xl font-semibold text-charcoal">
                  {formatIDR(svc.rate)}{" "}
                  <span className="font-sans text-xs font-normal text-umber">/ {svc.unit}</span>
                </p>
                <LocalizedLink href="/book" lang={lang} className={getButtonClasses("primary", "sm")}>
                  {dict.nav.bookNow}
                  <ArrowRight className="h-3.5 w-3.5" />
                </LocalizedLink>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

