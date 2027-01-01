import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getAllBookings, getStudios } from "@/lib/db/repositories";
import { StaffScheduleCalendar } from "@/components/staff/StaffScheduleCalendar";

export const dynamic = "force-dynamic";

export default async function StaffSchedulePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const [studios, bookings] = await Promise.all([getStudios(true), getAllBookings()]);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow text-umber">{dict.staffPortal.title}</p>
        <h1 className="heading-lg mt-1 font-medium text-charcoal">
          {lang === "id" ? "Kalender Jadwal Staf" : "Staff Schedule Calendar"}
        </h1>
        <p className="text-xs text-umber mt-1">
          {lang === "id"
            ? "Jelajahi jadwal studio dan klik sesi mana pun untuk melihat brief, alat, dan tombol check in."
            : "Browse studio sessions across dates and tap any booking to inspect brief, gear, and check in."}
        </p>
      </div>

      <StaffScheduleCalendar
        lang={lang}
        dict={dict}
        studios={studios}
        bookings={bookings}
      />
    </div>
  );
}
