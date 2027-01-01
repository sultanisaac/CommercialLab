import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getAllBookings, getStudios } from "@/lib/db/repositories";
import { AdminBookingsClient } from "@/components/admin/AdminBookingsClient";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const [bookings, studios] = await Promise.all([getAllBookings(), getStudios(true)]);

  return (
    <AdminBookingsClient
      lang={lang}
      dict={dict}
      initialBookings={bookings}
      studios={studios}
    />
  );
}

