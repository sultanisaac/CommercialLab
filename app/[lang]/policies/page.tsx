import React from "react";
import { getDictionary, normalizeLocale, pickLocalized } from "@/lib/i18n";
import { SEED_POLICIES } from "@/data/seed/content";
import { Card } from "@/components/ui/Card";

export default async function PoliciesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-3">
        <p className="eyebrow text-umber">{dict.nav.policies}</p>
        <h1 className="heading-xl font-medium text-charcoal">
          {lang === "id"
            ? "Aturan Studio, Pembatalan, Privasi, dan Ketentuan Layanan"
            : "Studio Rules, Cancellation, Privacy, and Terms of Service"}
        </h1>
        <p className="text-sm text-umber">
          {lang === "id"
            ? "Berlaku untuk seluruh pemesanan ruang, sewa alat, layanan kru, dan penggunaan galeri klien CommercialLab."
            : "Applies to all studio reservations, equipment rentals, crew bookings, and client delivery galleries at CommercialLab."}
        </p>
      </div>

      <div className="space-y-4">
        {SEED_POLICIES.map((pol) => (
          <Card key={pol.id} surface="linen" className="space-y-2">
            <h2 className="font-serif text-2xl font-medium text-charcoal">
              {pickLocalized(pol.title, lang)}
            </h2>
            <p className="text-sm leading-relaxed text-umber">{pickLocalized(pol.body, lang)}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

