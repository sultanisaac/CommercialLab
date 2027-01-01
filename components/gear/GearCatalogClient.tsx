"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Search, ShieldCheck, Info, Check, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import {
  formatIDR,
  getJakartaDateKey,
  pickLocalized,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";
import type { GearBundle, GearCategory, GearItem } from "@/lib/types";

interface GearCatalogClientProps {
  lang: Locale;
  dict: Dictionary;
  gear: GearItem[];
  bundles: GearBundle[];
}

const CATEGORIES: ("all" | GearCategory)[] = [
  "all",
  "cameras",
  "lenses",
  "lighting",
  "modifiers",
  "audio",
  "motion",
  "monitoring",
  "backdrops",
];

export function GearCatalogClient({ lang, dict, gear, bundles }: GearCatalogClientProps) {
  const [category, setCategory] = useState<"all" | GearCategory>("all");
  const [brand, setBrand] = useState("all");
  const [query, setQuery] = useState("");
  const [date, setDate] = useState(() => getJakartaDateKey());
  const [availMap, setAvailMap] = useState<Record<string, number>>({});
  const [activeItem, setActiveItem] = useState<GearItem | null>(null);

  const brands = useMemo(() => {
    const set = new Set(gear.map((g) => g.brand));
    return ["all", ...Array.from(set).sort()];
  }, [gear]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/availability?studio=cyclorama&date=${encodeURIComponent(date)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.gearAvailability) return;
        const mins: Record<string, number> = {};
        for (const [gearId, byHour] of Object.entries(
          data.gearAvailability as Record<string, Record<string, number>>
        )) {
          const vals = Object.values(byHour);
          mins[gearId] = vals.length > 0 ? Math.min(...vals) : 0;
        }
        setAvailMap(mins);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [date]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return gear.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (brand !== "all" && item.brand !== brand) return false;
      if (q) {
        const hay = `${item.name} ${item.brand} ${item.description.id} ${item.description.en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [gear, category, brand, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="eyebrow text-umber">{dict.gear.eyebrow}</p>
        <h1 className="heading-xl font-medium text-charcoal">{dict.gear.title}</h1>
        <p className="text-sm sm:text-base text-umber">{dict.gear.subtitle}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Badge tone="olive">
            <ShieldCheck className="h-3.5 w-3.5" />
            {dict.gear.inStudioNoDeposit}
          </Badge>
          <Badge tone="neutral">
            <Info className="h-3.5 w-3.5" />
            {dict.gear.externalDepositNote}
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <Card surface="linen" className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="h-4 w-4 text-umber absolute left-3.5 top-3.5" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={dict.gear.searchPlaceholder}
              className="w-full rounded-xl border border-mist bg-ivory pl-10 pr-4 py-2.5 text-charcoal"
            />
          </div>
          <select
            aria-label="Filter by brand"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="rounded-xl border border-mist bg-ivory px-3.5 py-2.5 text-charcoal"
          >
            {brands.map((b) => (
              <option key={b} value={b}>
                {b === "all" ? dict.common.all : b}
              </option>
            ))}
          </select>
          <input
            type="date"
            aria-label={dict.gear.checkDateLabel}
            min={getJakartaDateKey()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-xl border border-mist bg-ivory px-3.5 py-2.5 text-charcoal"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 min-h-[38px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                category === cat
                  ? "border-charcoal bg-charcoal text-linen"
                  : "border-mist bg-ivory text-charcoal hover:border-sandstone"
              }`}
            >
              {dict.gear.categories[cat]}
            </button>
          ))}
        </div>
      </Card>

      {/* Gear Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => {
          const liveStock = availMap[item.id] ?? item.stock;
          return (
            <article
              key={item.id}
              className="rounded-2xl border border-mist bg-linen overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/10] bg-bone">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                  <span className="absolute left-3 top-3">
                    <Badge tone={liveStock > 0 ? "olive" : "brick"}>
                      {liveStock} {dict.gear.stockAvailable}
                    </Badge>
                  </span>
                </div>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-umber">
                    <span>{item.brand}</span>
                    <span>{dict.gear.categories[item.category]}</span>
                  </div>
                  <h2 className="font-serif text-xl font-medium text-charcoal">{item.name}</h2>
                  <p className="text-xs leading-relaxed text-umber">
                    {pickLocalized(item.description, lang)}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-mist space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-umber">{dict.common.perSession}</p>
                    <p className="font-serif text-xl font-semibold text-charcoal">
                      {formatIDR(item.sessionRate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-umber">{dict.common.perHour}</p>
                    <p className="text-sm font-medium text-charcoal">{formatIDR(item.hourlyRate)}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    fullWidth
                    onClick={() => setActiveItem(item)}
                  >
                    {dict.common.viewDetails}
                  </Button>
                  <LocalizedLink
                    href={`/book?gear=${item.id}&date=${date}`}
                    lang={lang}
                    className={getButtonClasses("primary", "sm", true)}
                  >
                    {dict.common.addToBooking}
                  </LocalizedLink>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Discounted Gear Bundles */}
      <section className="space-y-6 pt-6 border-t border-mist">
        <div>
          <p className="eyebrow text-umber">{dict.gear.bundlesEyebrow}</p>
          <h2 className="heading-lg mt-1 font-medium text-charcoal">{dict.gear.bundlesTitle}</h2>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {bundles.map((b) => (
            <Card key={b.id} surface="ivory" className="flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <Badge tone="sandstone">
                  <Sparkles className="h-3 w-3" />
                  Save {formatIDR(b.regularPrice - b.bundlePrice)}
                </Badge>
                <h3 className="font-serif text-2xl font-medium text-charcoal">
                  {pickLocalized(b.name, lang)}
                </h3>
                <p className="text-xs leading-relaxed text-umber">
                  {pickLocalized(b.description, lang)}
                </p>
              </div>
              <div className="pt-3 border-t border-mist flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs line-through text-umber">{formatIDR(b.regularPrice)}</p>
                  <p className="font-serif text-2xl font-semibold text-charcoal">
                    {formatIDR(b.bundlePrice)}
                  </p>
                </div>
                <LocalizedLink
                  href={`/book?gear=${b.gearIds[0]}`}
                  lang={lang}
                  className={getButtonClasses("primary", "sm")}
                >
                  {dict.nav.bookNow}
                </LocalizedLink>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Gear Detail Modal */}
      <ModalSheet
        open={Boolean(activeItem)}
        onClose={() => setActiveItem(null)}
        title={activeItem?.name || ""}
      >
        {activeItem ? (
          <div className="space-y-5">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-bone">
              <Image
                src={activeItem.image}
                alt={activeItem.name}
                fill
                sizes="600px"
                className="object-cover"
              />
            </div>
            <p className="text-sm leading-relaxed text-charcoal">
              {pickLocalized(activeItem.description, lang)}
            </p>
            <ul className="space-y-2 text-sm text-charcoal">
              {activeItem.specs.map((sp) => (
                <li key={sp.en} className="flex items-start gap-2">
                  <Check className="h-4 w-4 text-olive shrink-0 mt-0.5" />
                  <span>{pickLocalized(sp, lang)}</span>
                </li>
              ))}
            </ul>
            <div className="rounded-xl border border-mist bg-linen p-4 space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-umber">{dict.gear.sessionRate}</span>
                <span className="font-semibold">{formatIDR(activeItem.sessionRate)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-umber">{dict.gear.hourlyRate}</span>
                <span className="font-semibold">{formatIDR(activeItem.hourlyRate)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-umber">{dict.gear.depositLabel}</span>
                <span className="font-medium">
                  {activeItem.deposit > 0 ? formatIDR(activeItem.deposit) : "Rp 0"}
                </span>
              </div>
              <p className="text-xs text-olive pt-1">{dict.gear.inStudioNoDeposit}</p>
            </div>
            <LocalizedLink
              href={`/book?gear=${activeItem.id}&date=${date}`}
              lang={lang}
              className={getButtonClasses("primary", "lg", true)}
            >
              {dict.common.addToBooking}
            </LocalizedLink>
          </div>
        ) : null}
      </ModalSheet>
    </div>
  );
}

