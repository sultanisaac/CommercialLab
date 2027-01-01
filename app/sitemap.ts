import type { MetadataRoute } from "next";
import { LOCALES } from "@/lib/i18n";

const STATIC_PATHS = [
  "",
  "/studios",
  "/studios/cyclorama",
  "/studios/daylight",
  "/studios/product",
  "/studios/podcast",
  "/studios/live",
  "/gear",
  "/pricing",
  "/packages",
  "/services",
  "/industries",
  "/portfolio",
  "/process",
  "/guides",
  "/faq",
  "/policies",
  "/about",
  "/contact",
  "/book",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const lang of LOCALES) {
    for (const p of STATIC_PATHS) {
      entries.push({
        url: `${baseUrl}/${lang}${p}`,
        lastModified: now,
        changeFrequency: p === "" || p === "/pricing" ? "daily" : "weekly",
        priority: p === "" ? 1 : p === "/pricing" || p === "/book" ? 0.9 : 0.7,
      });
    }
  }

  return entries;
}

