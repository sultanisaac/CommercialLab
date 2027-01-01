import React from "react";
import { getDictionary, normalizeLocale, pickLocalized } from "@/lib/i18n";
import { SEED_FAQS } from "@/data/seed/content";
import type { FaqItem } from "@/lib/types";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";

const GROUP_LABELS: Record<FaqItem["group"], { id: string; en: string }> = {
  booking: { id: "Booking", en: "Booking" },
  payment: { id: "Pembayaran", en: "Payment" },
  studio: { id: "Penggunaan Studio", en: "Studio Use" },
  gear: { id: "Peralatan", en: "Gear" },
  crew: { id: "Kru & Layanan", en: "Crew" },
  files: { id: "File & Pengiriman", en: "Files & Delivery" },
  podcast: { id: "Podcast", en: "Podcast" },
  policies: { id: "Aturan & Kebijakan", en: "Policies" },
};

export default async function FaqPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);

  const groups = Object.keys(GROUP_LABELS) as FaqItem["group"][];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: SEED_FAQS.map((f) => ({
      "@type": "Question",
      name: pickLocalized(f.question, lang),
      acceptedAnswer: {
        "@type": "Answer",
        text: pickLocalized(f.answer, lang),
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3">
          <p className="eyebrow text-umber">{dict.nav.faq}</p>
          <h1 className="heading-xl font-medium text-charcoal">{dict.home.faqTitle}</h1>
          <p className="text-sm text-umber">
            {lang === "id"
              ? "Jawaban lengkap seputar booking, pembayaran Xendit, fasilitas studio, sewa alat, dan galeri file."
              : "Answers covering hourly reservations, Xendit checkout, studio rules, gear rentals, and file delivery."}
          </p>
        </div>

        <div className="space-y-10">
          {groups.map((grp) => {
            const items = SEED_FAQS.filter((f) => f.group === grp);
            if (items.length === 0) return null;
            return (
              <section key={grp} className="space-y-3">
                <h2 className="eyebrow text-umber border-b border-mist pb-2">
                  {pickLocalized(GROUP_LABELS[grp], lang)}
                </h2>
                <div className="space-y-3">
                  {items.map((faq) => (
                    <details
                      key={faq.id}
                      className="group rounded-2xl border border-mist bg-linen p-5 open:bg-ivory transition-colors"
                    >
                      <summary className="cursor-pointer list-none font-serif text-xl font-medium text-charcoal flex items-center justify-between gap-3">
                        <span>{pickLocalized(faq.question, lang)}</span>
                        <span className="text-sandstone text-xl shrink-0 group-open:rotate-45 transition-transform">
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-sm leading-relaxed text-umber">
                        {pickLocalized(faq.answer, lang)}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <div className="rounded-2xl border border-mist bg-linen p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-charcoal">
            {lang === "id"
              ? "Masih ada pertanyaan khusus untuk tim produksi kami?"
              : "Have a custom requirement not covered above?"}
          </p>
          <LocalizedLink href="/contact" lang={lang} className={getButtonClasses("primary", "sm")}>
            {dict.nav.contact}
          </LocalizedLink>
        </div>
      </div>
    </>
  );
}

