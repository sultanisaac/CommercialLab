import React from "react";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getBookingById } from "@/lib/db/repositories";
import { BookingStatusClient } from "@/components/booking/BookingStatusClient";

export const dynamic = "force-dynamic";

export default async function BookingStatusPage({
  params,
}: {
  params: Promise<{ lang: string; bookingId: string }>;
}) {
  const { lang: rawLang, bookingId } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const booking = await getBookingById(bookingId);
  if (!booking) notFound();

  const qrDataUrl = await QRCode.toDataURL(`COMMERCIALLAB:${booking.code}`, {
    width: 220,
    margin: 1,
    color: { dark: "#1E1D1B", light: "#FFFFFF" },
  });

  return (
    <BookingStatusClient
      lang={lang}
      dict={dict}
      initialBooking={booking}
      qrDataUrl={qrDataUrl}
    />
  );
}

