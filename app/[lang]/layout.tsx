import React from "react";
import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "../globals.css";
import { LOCALES, getDictionary, normalizeLocale, type Locale } from "@/lib/i18n";
import { DictionaryProvider } from "@/components/layout/DictionaryProvider";
import { SiteShell } from "@/components/layout/SiteShell";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jakarta",
  display: "swap",
});

export async function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang: Locale = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: dict.meta.defaultTitle,
      template: `%s | ${dict.meta.siteName}`,
    },
    description: dict.meta.defaultDescription,
    alternates: {
      canonical: `/${lang}`,
      languages: {
        id: "/id",
        en: "/en",
      },
    },
    openGraph: {
      title: dict.meta.defaultTitle,
      description: dict.meta.defaultDescription,
      type: "website",
      locale: lang === "id" ? "id_ID" : "en_GB",
      siteName: dict.meta.siteName,
      images: [
        {
          url: "/images/studioCyclorama.jpg",
          width: 1200,
          height: 675,
          alt: dict.meta.defaultTitle,
        },
      ],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang: Locale = normalizeLocale(rawLang);
  const dict = getDictionary(lang);

  return (
    <html lang={lang} className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-ivory text-charcoal antialiased">
        <DictionaryProvider lang={lang} dict={dict}>
          <SiteShell lang={lang} dict={dict}>
            {children}
          </SiteShell>
        </DictionaryProvider>
        {process.env.VERCEL ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
      </body>
    </html>
  );
}

