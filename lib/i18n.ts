import idDict from "@/dictionaries/id.json";
import enDict from "@/dictionaries/en.json";

export const LOCALES = ["id", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "id";
export const LANG_COOKIE = "cl_lang";

export type Dictionary = typeof idDict;

export interface LocalizedText {
  id: string;
  en: string;
}

// Type-level check ensuring English dictionary matches Indonesian dictionary keys
const _enTypeCheck: Dictionary = enDict;
void _enTypeCheck;

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "id" || value === "en";
}

export function normalizeLocale(value: string | undefined | null): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export function getDictionary(lang: Locale): Dictionary {
  return lang === "en" ? enDict : idDict;
}

export function pickLocalized(text: LocalizedText, lang: Locale): string {
  return lang === "en" ? text.en : text.id;
}

export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safe);
  return formatted.replace(/\u00a0/g, " ");
}

export function formatDate(
  input: Date | string,
  lang: Locale,
  options?: Intl.DateTimeFormatOptions
): string {
  const date = typeof input === "string" ? new Date(input.includes("T") ? input : `${input}T00:00:00+07:00`) : input;
  const localeTag = lang === "id" ? "id-ID" : "en-GB";
  return new Intl.DateTimeFormat(localeTag, {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  }).format(date);
}

export function formatWeekdayShort(input: Date | string, lang: Locale): string {
  const date = typeof input === "string" ? new Date(input.includes("T") ? input : `${input}T00:00:00+07:00`) : input;
  return new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-GB", {
    timeZone: "Asia/Jakarta",
    weekday: "short",
  }).format(date);
}

export function formatHour(hour: number, lang: Locale): string {
  const hh = String(Math.floor(hour)).padStart(2, "0");
  const mm = Math.round((hour % 1) * 60);
  const mmStr = String(mm).padStart(2, "0");
  return lang === "id" ? `${hh}.${mmStr}` : `${hh}:${mmStr}`;
}

export function formatTimeRange(startHour: number, endHour: number, lang: Locale): string {
  const connector = lang === "id" ? "sampai" : "to";
  return `${formatHour(startHour, lang)} ${connector} ${formatHour(endHour, lang)} WIB`;
}

export function getJakartaDateKey(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const y = parts.find((p) => p.type === "year")?.value ?? "2027";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

export function getJakartaCompactDate(dateKey: string): string {
  return dateKey.replace(/-/g, "");
}

export function getJakartaHourNow(): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  return Number(parts.find((p) => p.type === "hour")?.value ?? "0");
}

export function localizePath(lang: Locale, href: string): string {
  if (!href) return `/${lang}`;
  if (
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("#") ||
    href.startsWith("/api/")
  ) {
    return href;
  }
  const clean = href.startsWith("/") ? href : `/${href}`;
  if (clean === "/id" || clean.startsWith("/id/") || clean === "/en" || clean.startsWith("/en/")) {
    return clean;
  }
  if (clean === "/") return `/${lang}`;
  return `/${lang}${clean}`;
}

