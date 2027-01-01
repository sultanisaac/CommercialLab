import React, { Suspense } from "react";
import { MapPin, Clock, Mail, Phone } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { LocalizedLink } from "./LocalizedLink";
import { LanguageToggle } from "./LanguageToggle";
import type { Dictionary, Locale } from "@/lib/i18n";

interface FooterProps {
  lang: Locale;
  dict: Dictionary;
}

const PAYMENT_BADGES = [
  "QRIS",
  "BCA VA",
  "BNI VA",
  "BRI VA",
  "Mandiri VA",
  "Permata VA",
  "OVO",
  "DANA",
  "ShopeePay",
  "LinkAja",
  "Visa / Mastercard",
];

export function Footer({ lang, dict }: FooterProps) {
  return (
    <footer className="bg-espresso text-linen dark-surface border-t border-cocoa no-print">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <LocalizedLink href="/" lang={lang} className="inline-block">
              <BrandLogo inverted />
            </LocalizedLink>
            <p className="text-sm leading-relaxed text-taupe">{dict.footer.description}</p>
            <div className="pt-2">
              <Suspense fallback={null}>
                <LanguageToggle lang={lang} inverted />
              </Suspense>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <p className="eyebrow text-sandstone">{dict.footer.addressLabel}</p>
            <div className="flex items-start gap-2.5 text-taupe">
              <MapPin className="h-4 w-4 text-sandstone shrink-0 mt-1" />
              <p>{dict.footer.address}</p>
            </div>
            <div className="flex items-start gap-2.5 text-taupe">
              <Clock className="h-4 w-4 text-sandstone shrink-0 mt-1" />
              <p>{dict.footer.hours}</p>
            </div>
            <div className="flex items-center gap-2.5 text-taupe">
              <Phone className="h-4 w-4 text-sandstone shrink-0" />
              <a
                href="https://wa.me/6281200008888"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-linen transition-colors"
              >
                +62 812 0000 8888
              </a>
            </div>
            <div className="flex items-center gap-2.5 text-taupe">
              <Mail className="h-4 w-4 text-sandstone shrink-0" />
              <a href="mailto:hello@commerciallab.id" className="hover:text-linen transition-colors">
                hello@commerciallab.id
              </a>
            </div>
          </div>

          <div className="space-y-3">
            <p className="eyebrow text-sandstone">{dict.footer.quickLinks}</p>
            <ul className="space-y-2 text-sm text-taupe">
              <li>
                <LocalizedLink href="/studios" lang={lang} className="hover:text-linen">
                  {dict.nav.studios}
                </LocalizedLink>
              </li>
              <li>
                <LocalizedLink href="/gear" lang={lang} className="hover:text-linen">
                  {dict.nav.gear}
                </LocalizedLink>
              </li>
              <li>
                <LocalizedLink href="/pricing" lang={lang} className="hover:text-linen">
                  {dict.nav.pricing}
                </LocalizedLink>
              </li>
              <li>
                <LocalizedLink href="/packages" lang={lang} className="hover:text-linen">
                  {dict.nav.packages}
                </LocalizedLink>
              </li>
              <li>
                <LocalizedLink href="/services" lang={lang} className="hover:text-linen">
                  {dict.nav.services}
                </LocalizedLink>
              </li>
              <li>
                <LocalizedLink href="/book" lang={lang} className="hover:text-linen">
                  {dict.nav.bookNow}
                </LocalizedLink>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="eyebrow text-sandstone">{dict.footer.companyLinks}</p>
            <ul className="space-y-2 text-sm text-taupe">
              <li>
                <LocalizedLink href="/industries" lang={lang} className="hover:text-linen">
                  {dict.nav.industries}
                </LocalizedLink>
              </li>
              <li>
                <LocalizedLink href="/portfolio" lang={lang} className="hover:text-linen">
                  {dict.nav.portfolio}
                </LocalizedLink>
              </li>
              <li>
                <LocalizedLink href="/process" lang={lang} className="hover:text-linen">
                  {dict.nav.process}
                </LocalizedLink>
              </li>
              <li>
                <LocalizedLink href="/guides" lang={lang} className="hover:text-linen">
                  {dict.nav.guides}
                </LocalizedLink>
              </li>
              <li>
                <LocalizedLink href="/faq" lang={lang} className="hover:text-linen">
                  {dict.nav.faq}
                </LocalizedLink>
              </li>
              <li>
                <LocalizedLink href="/policies" lang={lang} className="hover:text-linen">
                  {dict.nav.policies}
                </LocalizedLink>
              </li>
              <li>
                <LocalizedLink href="/about" lang={lang} className="hover:text-linen">
                  {dict.nav.about}
                </LocalizedLink>
              </li>
              <li>
                <LocalizedLink href="/contact" lang={lang} className="hover:text-linen">
                  {dict.nav.contact}
                </LocalizedLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-cocoa pt-8">
          <p className="eyebrow text-taupe mb-3">{dict.footer.paymentMethods}</p>
          <div className="flex flex-wrap gap-2">
            {PAYMENT_BADGES.map((method) => (
              <span
                key={method}
                className="rounded-md border border-cocoa bg-charcoal px-2.5 py-1 text-xs text-linen/90"
              >
                {method}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-cocoa pt-6 text-xs text-taupe sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; 2027 CommercialLab Jakarta. {dict.footer.rights}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Instagram @commerciallab.id</span>
            <span>TikTok @commerciallab.id</span>
            <span>YouTube @commerciallab.id</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

