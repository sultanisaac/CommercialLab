import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getAllBookings, getAllGear, getGearLogs } from "@/lib/db/repositories";
import { StaffGearClient } from "@/components/staff/StaffGearClient";

export const dynamic = "force-dynamic";

export default async function StaffGearPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const [logs, gear, bookings] = await Promise.all([
    getGearLogs(),
    getAllGear(),
    getAllBookings(),
  ]);

  return (
    <StaffGearClient
      lang={lang}
      dict={dict}
      initialLogs={logs}
      gearCatalog={gear}
      bookings={bookings}
    />
  );
}

