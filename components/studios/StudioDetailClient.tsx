"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Share2, Check, Eye } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";
import { formatIDR, type Dictionary, type Locale } from "@/lib/i18n";

export function StudioGalleryAndShare({
  lang,
  dict,
  slug,
  name,
  images,
  weekdayRate,
}: {
  lang: Locale;
  dict: Dictionary;
  slug: string;
  name: string;
  images: string[];
  weekdayRate: number;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [pan, setPan] = useState(50);

  const shareAvailability = async () => {
    const url = `${window.location.origin}/${lang}/book?studio=${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <>
      <div className="space-y-3">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-mist bg-bone">
          <Image
            src={images[activeIdx] || images[0]}
            alt={name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover"
          />
          <button
            type="button"
            onClick={shareAvailability}
            className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ivory/95 border border-mist px-3.5 py-2 text-xs font-medium text-charcoal shadow-sm hover:bg-linen cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-olive" /> : <Share2 className="h-3.5 w-3.5" />}
            <span>{copied ? dict.common.copied : dict.studios.shareAvailability}</span>
          </button>
        </div>

        <div className="flex gap-2.5 overflow-x-auto pb-1 hide-scrollbar">
          {images.map((img, i) => (
            <button
              key={`${img}-${i}`}
              type="button"
              onClick={() => setActiveIdx(i)}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border transition-all cursor-pointer ${
                activeIdx === i ? "border-charcoal ring-2 ring-charcoal" : "border-mist opacity-75 hover:opacity-100"
              }`}
            >
              <Image src={img} alt={`${name} ${i + 1}`} fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>

        {/* 360 Interactive View Placeholder */}
        <div className="rounded-2xl border border-mist bg-linen p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-charcoal">
            <span className="inline-flex items-center gap-1.5">
              <Eye className="h-4 w-4 text-umber" />
              {dict.studios.tour360}
            </span>
            <span className="text-umber">{pan * 3.6 >= 360 ? 360 : Math.round(pan * 3.6)}&deg;</span>
          </div>
          <div className="relative h-36 w-full overflow-hidden rounded-xl bg-bone">
            <Image
              src={images[0]}
              alt={`${name} 360`}
              fill
              sizes="600px"
              style={{ objectPosition: `${pan}% 50%` }}
              className="object-cover transition-all duration-150 scale-125"
            />
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={pan}
            aria-label={dict.studios.tour360}
            onChange={(e) => setPan(Number(e.target.value))}
            className="w-full accent-charcoal"
          />
          <p className="text-[11px] text-umber">{dict.studios.tour360Note}</p>
        </div>
      </div>

      {/* Mobile Sticky Book Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-mist bg-ivory/95 backdrop-blur-md px-4 pt-3 pb-safe md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-umber">{dict.common.from}</p>
            <p className="font-serif text-xl font-semibold text-charcoal truncate">
              {formatIDR(weekdayRate)} / {dict.common.hour}
            </p>
          </div>
          <LocalizedLink
            href={`/book?studio=${slug}`}
            lang={lang}
            className={getButtonClasses("primary", "md")}
          >
            {dict.common.bookStudio}
          </LocalizedLink>
        </div>
      </div>
    </>
  );
}

