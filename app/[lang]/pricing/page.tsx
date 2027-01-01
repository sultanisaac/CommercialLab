import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getAllGear, getPackages, getStudios } from "@/lib/db/repositories";
import { SEED_CREW_SERVICES } from "@/data/seed/servicesAndPackages";
import { PricingClient } from "@/components/pricing/PricingClient";

export const dynamic = "force-dynamic";

export default async function PricingPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const [studios, gear, packages] = await Promise.all([
    getStudios(),
    getAllGear(),
    getPackages(),
  ]);

  return (
    <PricingClient
      lang={lang}
      dict={dict}
      studios={studios}
      gear={gear}
      crew={SEED_CREW_SERVICES}
      packages={packages}
    />
  );
}

