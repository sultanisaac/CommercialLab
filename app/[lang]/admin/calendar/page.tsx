import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getAllBookings, getStudios } from "@/lib/db/repositories";
import { AdminCalendarClient } from "@/components/admin/AdminCalendarClient";

export const dynamic = "force-dynamic";

export default async function AdminCalendarPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const [studios, bookings] = await Promise.all([getStudios(true), getAllBookings()]);

  return (
    <AdminCalendarClient
      lang={lang}
      dict={dict}
      studios={studios}
      initialBookings={bookings}
    />
  );
}
