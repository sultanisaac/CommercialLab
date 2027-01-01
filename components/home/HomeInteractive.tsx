"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Play, Pause, Volume2, ChevronLeft, ChevronRight, Star, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import {
  formatHour,
  getJakartaDateKey,
  pickLocalized,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";
import type { PortfolioItem, Studio } from "@/lib/types";

export function QuickBookBar({
  lang,
  dict,
  studios,
}: {
  lang: Locale;
  dict: Dictionary;
  studios: Studio[];
}) {
  const router = useRouter();
  const [studioSlug, setStudioSlug] = useState(studios[0]?.slug || "cyclorama");
  const [date, setDate] = useState(() => getJakartaDateKey(new Date(Date.now() + 86400000)));
  const [startHour, setStartHour] = useState(10);
  const [duration, setDuration] = useState(2);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(
      `/${lang}/book?studio=${encodeURIComponent(studioSlug)}&date=${encodeURIComponent(date)}&start=${startHour}&duration=${duration}`
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 rounded-2xl border border-cocoa bg-ivory/95 p-3.5 text-charcoal shadow-2xl backdrop-blur-md grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end"
    >
      <div className="min-w-0">
        <label htmlFor="qb-studio" className="block text-[11px] font-semibold uppercase tracking-wider text-umber mb-1">
          {dict.home.quickBookStudio}
        </label>
        <select
          id="qb-studio"
          value={studioSlug}
          onChange={(e) => setStudioSlug(e.target.value)}
          className="w-full rounded-xl border border-mist bg-linen px-3 py-2.5 text-charcoal"
        >
          {studios.map((s) => (
            <option key={s.slug} value={s.slug}>
              {pickLocalized(s.name, lang)}
            </option>
          ))}
        </select>
      </div>

      <div className="min-w-0">
        <label htmlFor="qb-date" className="block text-[11px] font-semibold uppercase tracking-wider text-umber mb-1">
          {dict.home.quickBookDate}
        </label>
        <input
          id="qb-date"
          type="date"
          min={getJakartaDateKey()}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full rounded-xl border border-mist bg-linen px-3 py-2.5 text-charcoal"
        />
      </div>

      <div className="min-w-0">
        <label htmlFor="qb-start" className="block text-[11px] font-semibold uppercase tracking-wider text-umber mb-1">
          {dict.home.quickBookStart}
        </label>
        <select
          id="qb-start"
          value={startHour}
          onChange={(e) => setStartHour(Number(e.target.value))}
          className="w-full rounded-xl border border-mist bg-linen px-3 py-2.5 text-charcoal"
        >
          {Array.from({ length: 15 }).map((_, i) => {
            const h = 7 + i;
            return (
              <option key={h} value={h}>
                {formatHour(h, lang)} WIB
              </option>
            );
          })}
        </select>
      </div>

      <div className="min-w-0">
        <label htmlFor="qb-dur" className="block text-[11px] font-semibold uppercase tracking-wider text-umber mb-1">
          {dict.home.quickBookDuration}
        </label>
        <select
          id="qb-dur"
          value={duration}
          onChange={(e) => setDuration(Number(e.target.value))}
          className="w-full rounded-xl border border-mist bg-linen px-3 py-2.5 text-charcoal"
        >
          {[1, 2, 3, 4, 6, 8, 10].map((d) => (
            <option key={d} value={d}>
              {d} {dict.common.hours}
            </option>
          ))}
        </select>
      </div>

      <Button type="submit" variant="primary" size="lg" fullWidth>
        <Search className="h-4 w-4" />
        {dict.home.quickBookCta}
      </Button>
    </form>
  );
}

export function PodcastAudioSample({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  const bars = [28, 52, 74, 42, 88, 64, 96, 48, 70, 56, 84, 38, 92, 60, 78, 44, 66, 82, 50, 36, 72, 58, 86, 42];

  return (
    <div className="rounded-2xl border border-cocoa bg-espresso/90 p-4 sm:p-5 space-y-3">
      <audio
        ref={audioRef}
        src="/audio/podcastSample.wav"
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (el.duration) setProgress((el.currentTime / el.duration) * 100);
        }}
        onEnded={() => {
          setPlaying(false);
          setProgress(0);
        }}
      />
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause audio sample" : "Play audio sample"}
          className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-sandstone text-espresso hover:bg-linen transition-colors cursor-pointer shrink-0"
        >
          {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-linen truncate">{title}</p>
          <p className="text-xs text-taupe truncate">{subtitle}</p>
        </div>
        <Volume2 className="h-4 w-4 text-sandstone shrink-0 hidden sm:block" />
      </div>

      <div className="flex items-end gap-1 h-10 pt-1" aria-hidden="true">
        {bars.map((height, idx) => {
          const pct = ((idx + 1) / bars.length) * 100;
          const active = pct <= progress;
          return (
            <span
              key={idx}
              style={{ height: `${height}%` }}
              className={`flex-1 rounded-full transition-colors ${
                active ? "bg-sandstone" : "bg-cocoa"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}

export function PortfolioFilterGrid({
  lang,
  dict,
  items,
}: {
  lang: Locale;
  dict: Dictionary;
  items: PortfolioItem[];
}) {
  const [filter, setFilter] = useState<"all" | "photo" | "video" | "podcast">("all");
  const visible = filter === "all" ? items : items.filter((i) => i.category === filter);

  const tabs: { key: "all" | "photo" | "video" | "podcast"; label: string }[] = [
    { key: "all", label: dict.common.all },
    { key: "photo", label: lang === "id" ? "Foto" : "Photo" },
    { key: "video", label: "Video" },
    { key: "podcast", label: "Podcast" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setFilter(t.key)}
            className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              filter === t.key
                ? "border-charcoal bg-charcoal text-linen"
                : "border-mist bg-linen text-charcoal hover:border-sandstone"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <article
            key={item.id}
            className="group rounded-2xl border border-mist bg-linen overflow-hidden flex flex-col"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-bone">
              <Image
                src={item.image}
                alt={pickLocalized(item.title, lang)}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3">
                <Badge tone="dark" className="uppercase tracking-wider text-[10px]">
                  {item.category}
                </Badge>
              </span>
            </div>
            <div className="p-4 space-y-1.5 flex-1">
              <p className="text-xs text-umber">{item.client}</p>
              <h3 className="font-serif text-xl font-medium text-charcoal">
                {pickLocalized(item.title, lang)}
              </h3>
              <p className="text-xs text-umber">{pickLocalized(item.deliverableNote, lang)}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function TestimonialsCarousel({
  lang,
  items,
}: {
  lang: Locale;
  items: {
    id: string;
    name: string;
    company: string;
    rating: number;
    quote: { id: string; en: string };
  }[];
}) {
  const [startIdx, setStartIdx] = useState(0);

  const prev = () => setStartIdx((i) => (i === 0 ? items.length - 1 : i - 1));
  const next = () => setStartIdx((i) => (i + 1) % items.length);

  const shown = [
    items[startIdx % items.length],
    items[(startIdx + 1) % items.length],
    items[(startIdx + 2) % items.length],
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {shown.map((t) => (
          <Card key={t.id} surface="ivory" className="flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex gap-1 text-sandstone" aria-label={`${t.rating} out of 5 stars`}>
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-sandstone" />
                ))}
              </div>
              <p className="text-sm leading-relaxed text-charcoal">
                &ldquo;{pickLocalized(t.quote, lang)}&rdquo;
              </p>
            </div>
            <div className="border-t border-mist pt-3">
              <p className="text-sm font-semibold text-charcoal">{t.name}</p>
              <p className="text-xs text-umber">{t.company}</p>
            </div>
          </Card>
        ))}
      </div>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous testimonial"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-mist bg-linen text-charcoal hover:bg-bone cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next testimonial"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-mist bg-linen text-charcoal hover:bg-bone cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

