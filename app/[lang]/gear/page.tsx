import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getAllGear } from "@/lib/db/repositories";
import { SEED_GEAR_BUNDLES } from "@/data/seed/gear";
import { GearCatalogClient } from "@/components/gear/GearCatalogClient";

export const dynamic = "force-dynamic";

export default async function GearPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const gear = await getAllGear();

  return <GearCatalogClient lang={lang} dict={dict} gear={gear} bundles={SEED_GEAR_BUNDLES} />;
}

