"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Gift, Award, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { formatIDR, pickLocalized, type Dictionary, type Locale } from "@/lib/i18n";
import type { CrewService, GearItem, Studio, StudioPackage } from "@/lib/types";
import {
  GIFT_VOUCHERS,
  LOYALTY_TIERS,
  MEMBERSHIP_CREDIT_PACKS,
} from "@/data/seed/servicesAndPackages";

interface PricingClientProps {
  lang: Locale;
  dict: Dictionary;
  studios: Studio[];
  gear: GearItem[];
  crew: CrewService[];
  packages: StudioPackage[];
}

type TabKey = "studios" | "gear" | "crew" | "packages" | "membership";

export function PricingClient({
  lang,
  dict,
  studios,
  gear,
  crew,
  packages,
}: PricingClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("studios");
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [buyNotice, setBuyNotice] = useState("");

  const handlePurchase = async (kind: "voucher" | "membership", itemId: string) => {
    setBuyingId(itemId);
    setBuyNotice("");
    try {
      const res = await fetch("/api/payments/voucher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, itemId, lang }),
      });
      const data = await res.json();
      if (res.status === 401) {
        router.push(`/${lang}/login?next=${encodeURIComponent(`/${lang}/pricing`)}`);
        return;
      }
      if (!res.ok) {
        setBuyNotice(data.error || "Unable to create invoice.");
        setBuyingId(null);
        return;
      }
      const url = data.invoice?.invoiceUrl as string;
      if (url?.startsWith("http")) window.location.href = url;
      else if (url) router.push(url);
    } catch {
      setBuyNotice("Network error.");
      setBuyingId(null);
    }
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: "studios", label: dict.pricing.tabs.studios },
    { key: "gear", label: dict.pricing.tabs.gear },
    { key: "crew", label: dict.pricing.tabs.crew },
    { key: "packages", label: dict.pricing.tabs.packages },
    { key: "membership", label: dict.pricing.tabs.membership },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-3xl space-y-3">
        <p className="eyebrow text-umber">{dict.pricing.eyebrow}</p>
        <h1 className="heading-xl font-medium text-charcoal">{dict.pricing.title}</h1>
        <p className="text-sm sm:text-base text-umber">{dict.pricing.subtitle}</p>
        <div className="rounded-xl border border-olive/35 bg-olive/10 px-4 py-3 text-xs text-olive font-medium">
          {dict.pricing.peakNote}
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`shrink-0 min-h-[42px] rounded-full border px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
              tab === t.key
                ? "border-charcoal bg-charcoal text-linen"
                : "border-mist bg-linen text-charcoal hover:border-sandstone"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {buyNotice ? (
        <div className="rounded-xl border border-brick/40 bg-brick/10 px-4 py-3 text-sm text-brick">
          {buyNotice}
        </div>
      ) : null}

      {/* STUDIOS RATES: table on desktop, stacked cards on mobile (<768px) */}
      {tab === "studios" ? (
        <div className="space-y-4">
          {/* Mobile stacked cards */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {studios.map((st) => (
              <Card key={st.slug} surface="linen" className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-serif text-2xl font-medium text-charcoal">
                    {pickLocalized(st.name, lang)}
                  </h2>
                  <Badge tone="neutral">{st.dimensions}</Badge>
                </div>
                <p className="text-xs text-umber">{pickLocalized(st.shortDesc, lang)}</p>
                <div className="grid grid-cols-2 gap-3 border-t border-mist pt-3 text-sm">
                  <div>
                    <p className="text-[11px] text-umber">{dict.common.weekday}</p>
                    <p className="font-semibold">{formatIDR(st.weekdayRate)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-umber">{dict.common.weekendPeak}</p>
                    <p className="font-semibold">{formatIDR(st.weekendPeakRate)}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-umber">
                    {dict.common.minHours} {st.minHours} {dict.common.hours}
                  </span>
                  <LocalizedLink
                    href={`/book?studio=${st.slug}`}
                    lang={lang}
                    className={getButtonClasses("primary", "sm")}
                  >
                    {dict.nav.bookNow}
                  </LocalizedLink>
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block rounded-2xl border border-mist bg-linen overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-mist bg-bone/70 text-xs uppercase tracking-wider text-umber">
                  <th className="p-4">{dict.nav.studios}</th>
                  <th className="p-4">{dict.studios.specs}</th>
                  <th className="p-4">{dict.common.weekday}</th>
                  <th className="p-4">{dict.common.weekendPeak}</th>
                  <th className="p-4">{dict.common.minHours}</th>
                  <th className="p-4 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mist text-sm">
                {studios.map((st) => (
                  <tr key={st.slug} className="hover:bg-ivory/60">
                    <td className="p-4">
                      <LocalizedLink
                        href={`/studios/${st.slug}`}
                        lang={lang}
                        className="font-serif text-xl font-medium text-charcoal hover:underline"
                      >
                        {pickLocalized(st.name, lang)}
                      </LocalizedLink>
                    </td>
                    <td className="p-4 text-xs text-umber max-w-xs">
                      {st.dimensions} · {st.ceilingHeight} · {pickLocalized(st.shortDesc, lang)}
                    </td>
                    <td className="p-4 font-semibold whitespace-nowrap">{formatIDR(st.weekdayRate)} / {dict.common.hour}</td>
                    <td className="p-4 font-semibold whitespace-nowrap">{formatIDR(st.weekendPeakRate)} / {dict.common.hour}</td>
                    <td className="p-4 text-umber whitespace-nowrap">
                      {st.minHours} {dict.common.hours}
                    </td>
                    <td className="p-4 text-right">
                      <LocalizedLink
                        href={`/book?studio=${st.slug}`}
                        lang={lang}
                        className={getButtonClasses("primary", "sm")}
                      >
                        {dict.nav.bookNow}
                      </LocalizedLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* GEAR RATES */}
      {tab === "gear" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gear.map((item) => (
            <Card key={item.id} surface="linen" className="flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs text-umber">
                  <span>{item.brand}</span>
                  <Badge tone="neutral">{dict.gear.categories[item.category]}</Badge>
                </div>
                <h2 className="font-serif text-xl font-medium text-charcoal">{item.name}</h2>
                <p className="text-xs text-umber">{pickLocalized(item.description, lang)}</p>
              </div>
              <div className="border-t border-mist pt-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-charcoal">{formatIDR(item.sessionRate)}</p>
                  <p className="text-[11px] text-umber">
                    {formatIDR(item.hourlyRate)} / {dict.common.hour}
                  </p>
                </div>
                <LocalizedLink
                  href={`/book?gear=${item.id}`}
                  lang={lang}
                  className={getButtonClasses("secondary", "sm")}
                >
                  {dict.common.addToBooking}
                </LocalizedLink>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {/* CREW & SERVICES */}
      {tab === "crew" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {crew.map((svc) => (
            <Card key={svc.id} surface="linen" className="flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <h2 className="font-serif text-2xl font-medium text-charcoal">
                  {pickLocalized(svc.name, lang)}
                </h2>
                <p className="text-xs text-umber">{pickLocalized(svc.description, lang)}</p>
              </div>
              <div className="flex items-center justify-between border-t border-mist pt-3">
                <span className="font-serif text-2xl font-semibold text-charcoal">
                  {formatIDR(svc.rate)}{" "}
                  <span className="font-sans text-xs font-normal text-umber">/ {svc.unit}</span>
                </span>
                <LocalizedLink href="/book" lang={lang} className={getButtonClasses("secondary", "sm")}>
                  {dict.nav.bookNow}
                </LocalizedLink>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {/* PACKAGES */}
      {tab === "packages" ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <Card key={pkg.slug} surface="linen" className="flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <Badge tone="sandstone">
                  {pkg.durationHours} {dict.common.hours}
                </Badge>
                <h2 className="font-serif text-2xl font-medium text-charcoal">
                  {pickLocalized(pkg.name, lang)}
                </h2>
                <p className="text-xs text-umber">{pickLocalized(pkg.tagline, lang)}</p>
                <p className="font-serif text-3xl font-semibold text-charcoal">{formatIDR(pkg.price)}</p>
                <ul className="space-y-2 border-t border-mist pt-3 text-sm text-charcoal">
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
      ) : null}

      {/* MEMBERSHIP & VOUCHERS */}
      {tab === "membership" ? (
        <div className="space-y-10">
          <div className="space-y-4">
            <h2 className="heading-lg font-medium text-charcoal">{dict.pricing.membershipTitle}</h2>
            <p className="text-sm text-umber max-w-2xl">{dict.pricing.membershipSubtitle}</p>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {MEMBERSHIP_CREDIT_PACKS.map((pack) => (
                <Card key={pack.id} surface="linen" className="flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <Badge tone="olive">
                      <Sparkles className="h-3 w-3" />
                      Save {pack.savingsPercent}%
                    </Badge>
                    <h3 className="font-serif text-2xl font-medium text-charcoal">
                      {pickLocalized(pack.name, lang)}
                    </h3>
                    <p className="text-sm text-umber">{pickLocalized(pack.desc, lang)}</p>
                    <p className="font-serif text-3xl font-semibold text-charcoal pt-2">
                      {formatIDR(pack.price)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    fullWidth
                    disabled={buyingId === pack.id}
                    onClick={() => handlePurchase("membership", pack.id)}
                  >
                    {buyingId === pack.id ? dict.common.loading : dict.nav.bookNow}
                  </Button>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="heading-lg font-medium text-charcoal">{dict.pricing.tiersTitle}</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {LOYALTY_TIERS.map((tier) => (
                <Card key={tier.tier} surface="ivory" className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-2xl font-medium text-charcoal">{tier.tier}</h3>
                    <Award className="h-5 w-5 text-sandstone" />
                  </div>
                  <p className="text-xs font-semibold text-olive">
                    {tier.discountPercent}% off · {tier.thresholdHours}+ {dict.common.hours}
                  </p>
                  <p className="text-sm text-umber">{pickLocalized(tier.perks, lang)}</p>
                </Card>
              ))}
            </div>
          </div>

          <Card surface="charcoal" className="space-y-2">
            <h3 className="font-serif text-2xl font-medium text-linen">{dict.pricing.referralTitle}</h3>
            <p className="text-sm text-taupe">{dict.pricing.referralDesc}</p>
          </Card>

          <div className="space-y-4">
            <h2 className="heading-lg font-medium text-charcoal">{dict.pricing.giftCardsTitle}</h2>
            <p className="text-sm text-umber">{dict.pricing.giftCardsDesc}</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {GIFT_VOUCHERS.map((v) => (
                <Card key={v.id} surface="linen" className="space-y-4 text-center">
                  <Gift className="h-7 w-7 text-sandstone mx-auto" />
                  <p className="font-serif text-3xl font-semibold text-charcoal">{v.label}</p>
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    fullWidth
                    disabled={buyingId === v.id}
                    onClick={() => handlePurchase("voucher", v.id)}
                  >
                    {buyingId === v.id ? dict.common.loading : dict.pricing.buyVoucher}
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

