import React from "react";
import { MapPin, Clock, Phone, Mail } from "lucide-react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { Card } from "@/components/ui/Card";
import { ContactQuoteForm } from "@/components/contact/ContactQuoteForm";

export default async function ContactPage({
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
        <p className="eyebrow text-umber">{dict.contact.eyebrow}</p>
        <h1 className="heading-xl font-medium text-charcoal">{dict.contact.title}</h1>
        <p className="text-sm sm:text-base text-umber">{dict.contact.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactQuoteForm lang={lang} dict={dict} />
        </div>

        <div className="lg:col-span-5 space-y-5">
          <Card surface="ivory" className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-charcoal">CommercialLab Kemang</h2>
            <div className="space-y-3 text-sm text-umber">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-sandstone shrink-0 mt-1" />
                <span>{dict.footer.address}</span>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-sandstone shrink-0 mt-1" />
                <span>{dict.footer.hours}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-sandstone shrink-0" />
                <a
                  href="https://wa.me/6281200008888"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-charcoal hover:underline"
                >
                  +62 812 0000 8888
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-sandstone shrink-0" />
                <a href="mailto:hello@commerciallab.id" className="text-charcoal hover:underline">
                  hello@commerciallab.id
                </a>
              </div>
            </div>
          </Card>

          <div className="overflow-hidden rounded-2xl border border-mist bg-linen h-64">
            <iframe
              title="CommercialLab Jakarta Selatan Map"
              src="https://www.openstreetmap.org/export/embed.html?bbox=106.805%2C-6.275%2C106.825%2C-6.255&layer=mapnik&marker=-6.265%2C106.815"
              className="h-full w-full border-0"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

