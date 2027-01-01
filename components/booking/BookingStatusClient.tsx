"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Clock, XCircle, CalendarPlus, Download, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";
import {
  formatDate,
  formatIDR,
  formatTimeRange,
  pickLocalized,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";
import type { Booking } from "@/lib/types";

interface BookingStatusClientProps {
  lang: Locale;
  dict: Dictionary;
  initialBooking: Booking;
  qrDataUrl: string;
}

export function BookingStatusClient({
  lang,
  dict,
  initialBooking,
  qrDataUrl,
}: BookingStatusClientProps) {
  const [booking, setBooking] = useState<Booking>(initialBooking);

  useEffect(() => {
    if (booking.status !== "pending") return;
    let elapsed = 0;
    const interval = setInterval(async () => {
      elapsed += 3000;
      if (elapsed > 120000) {
        clearInterval(interval);
        return;
      }
      try {
        const res = await fetch(`/api/bookings/${booking.id}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.booking) {
            setBooking(data.booking);
            if (data.booking.status !== "pending") {
              clearInterval(interval);
            }
          }
        }
      } catch {
        // Ignore transient network poll error
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [booking.id, booking.status]);

  const isConfirmed =
    booking.status === "confirmed" ||
    booking.status === "checkedIn" ||
    booking.status === "completed";
  const isPending = booking.status === "pending";

  const gcalDates = `${booking.date.replace(/-/g, "")}T${String(booking.startHour).padStart(2, "0")}0000/${booking.date.replace(/-/g, "")}T${String(booking.endHour).padStart(2, "0")}0000`;
  const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    `CommercialLab ${pickLocalized(booking.studioName, lang)} (${booking.code})`
  )}&dates=${gcalDates}&ctz=Asia/Jakarta&location=${encodeURIComponent(
    "CommercialLab, Jl. Kemang Raya No. 88, Jakarta Selatan"
  )}`;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:py-16 space-y-6">
      <Card surface="linen" className="text-center space-y-4">
        <div className="flex justify-center">
          {isConfirmed ? (
            <CheckCircle2 className="h-14 w-14 text-olive" />
          ) : isPending ? (
            <Clock className="h-14 w-14 text-sandstone animate-pulse" />
          ) : (
            <XCircle className="h-14 w-14 text-brick" />
          )}
        </div>
        <div className="flex justify-center">
          <Badge tone={getStatusTone(booking.status)}>
            {dict.common.status[booking.status as keyof typeof dict.common.status] || booking.status}
          </Badge>
        </div>
        <h1 className="heading-lg font-medium text-charcoal">
          {isConfirmed
            ? dict.booking.statusConfirmed
            : isPending
            ? dict.booking.statusPending
            : booking.status === "expired"
            ? dict.booking.statusExpired
            : dict.booking.statusFailed}
        </h1>
        <p className="text-sm text-umber">
          {dict.booking.bookingCode}: <strong className="text-charcoal">{booking.code}</strong>
        </p>

        <div className="rounded-xl border border-mist bg-ivory p-4 text-left text-sm space-y-2 mt-4">
          <div className="flex justify-between gap-2">
            <span className="text-umber">{dict.booking.steps.studio}</span>
            <span className="font-medium">{pickLocalized(booking.studioName, lang)}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-umber">{dict.booking.steps.date}</span>
            <span className="font-medium">{formatDate(booking.date, lang)}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-umber">{dict.booking.steps.slots}</span>
            <span className="font-medium">{formatTimeRange(booking.startHour, booking.endHour, lang)}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-umber">{dict.booking.totalLabel}</span>
            <span className="font-semibold text-charcoal">{formatIDR(booking.pricing.amountDueNow)}</span>
          </div>
        </div>

        {isConfirmed && qrDataUrl ? (
          <div className="pt-4 flex flex-col items-center gap-3">
            <p className="eyebrow text-umber">{dict.booking.checkinQr}</p>
            <div className="rounded-2xl border border-mist bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrDataUrl} alt={booking.code} width={180} height={180} />
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <a
                href={gcalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={getButtonClasses("secondary", "sm")}
              >
                <CalendarPlus className="h-4 w-4" />
                {dict.booking.addGoogleCal}
              </a>
              <a
                href={`/api/bookings/${booking.id}/ics`}
                className={getButtonClasses("secondary", "sm")}
              >
                <Download className="h-4 w-4" />
                {dict.booking.downloadIcs}
              </a>
            </div>
          </div>
        ) : null}

        <div className="pt-4 flex flex-wrap justify-center gap-3">
          {isConfirmed ? (
            <LocalizedLink href="/client" lang={lang} className={getButtonClasses("primary", "md")}>
              {dict.booking.goToPortal}
              <ArrowRight className="h-4 w-4" />
            </LocalizedLink>
          ) : isPending && booking.invoiceId ? (
            <LocalizedLink
              href={`/pay/mock/${booking.invoiceId}`}
              lang={lang}
              className={getButtonClasses("primary", "md")}
            >
              {dict.booking.payNow}
            </LocalizedLink>
          ) : (
            <LocalizedLink href="/book" lang={lang} className={getButtonClasses("primary", "md")}>
              {dict.booking.retryPayment}
            </LocalizedLink>
          )}
        </div>
      </Card>
    </div>
  );
}

