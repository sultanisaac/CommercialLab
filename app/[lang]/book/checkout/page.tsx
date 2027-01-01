import React, { Suspense } from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getAllGear, getPackages, getSettings, getStudios } from "@/lib/db/repositories";
import { SEED_CREW_SERVICES } from "@/data/seed/servicesAndPackages";
import { getCurrentSessionUser, sanitizeUser } from "@/lib/auth";
import { BookingWizard } from "@/components/booking/BookingWizard";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const [studios, gear, packages, settings, user] = await Promise.all([
    getStudios(),
    getAllGear(),
    getPackages(),
    getSettings(),
    getCurrentSessionUser(),
  ]);

  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-umber">{dict.common.loading}</div>}>
      <BookingWizard
        lang={lang}
        dict={dict}
        studios={studios}
        gear={gear}
        crew={SEED_CREW_SERVICES}
        packages={packages}
        settings={settings}
        user={user ? sanitizeUser(user) : null}
        initialStep={5}
      />
    </Suspense>
  );
}

