import React, { Suspense } from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getAllBookings } from "@/lib/db/repositories";
import { StaffCheckInClient } from "@/components/staff/StaffCheckInClient";

export const dynamic = "force-dynamic";

export default async function StaffCheckInPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const bookings = await getAllBookings();

  return (
    <Suspense fallback={<div className="p-8 text-sm text-umber">{dict.common.loading}</div>}>
      <StaffCheckInClient lang={lang} dict={dict} initialBookings={bookings} />
    </Suspense>
  );
}

