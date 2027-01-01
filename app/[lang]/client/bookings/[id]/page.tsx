import React from "react";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { Download, Images } from "lucide-react";
import {
  formatDate,
  formatIDR,
  formatTimeRange,
  getDictionary,
  normalizeLocale,
  pickLocalized,
} from "@/lib/i18n";
import { getCurrentSessionUser } from "@/lib/auth";
import {
  getAllGear,
  getBookingById,
  getGalleryByBookingId,
} from "@/lib/db/repositories";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";
import { ClientBookingActions } from "@/components/client/ClientBookingActions";

export const dynamic = "force-dynamic";

export default async function ClientBookingDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang: rawLang, id } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const user = await getCurrentSessionUser();
  if (!user) return null;

  const booking = await getBookingById(id);
  if (!booking || (booking.userId !== user.id && user.role !== "admin")) notFound();

  const [gallery, gearCatalog, qrDataUrl] = await Promise.all([
    getGalleryByBookingId(booking.id),
    getAllGear(),
    QRCode.toDataURL(`COMMERCIALLAB:${booking.code}`, {
      width: 200,
      margin: 1,
      color: { dark: "#1E1D1B", light: "#FFFFFF" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <LocalizedLink href="/client/bookings" lang={lang} className="text-xs font-medium text-umber hover:text-charcoal no-print">
        &larr; {dict.clientPortal.nav.bookings}
      </LocalizedLink>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6 min-w-0">
          <Card surface="linen" className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="dark">{booking.code}</Badge>
              <Badge tone={getStatusTone(booking.status)}>
                {dict.common.status[booking.status as keyof typeof dict.common.status] || booking.status}
              </Badge>
              <Badge tone={getStatusTone(booking.paymentStatus)}>
                {dict.common.status[booking.paymentStatus as keyof typeof dict.common.status] || booking.paymentStatus}
              </Badge>
            </div>

            <h1 className="heading-lg font-medium text-charcoal">
              {pickLocalized(booking.studioName, lang)}
            </h1>
            <p className="text-sm text-umber">
              {formatDate(booking.date, lang)} · {formatTimeRange(booking.startHour, booking.endHour, lang)} ·{" "}
              {booking.guests} {dict.common.people}
            </p>

            {/* Itemized Breakdown */}
            <div className="border-t border-mist pt-4 space-y-2 text-sm">
              {booking.pricing.packageSubtotal > 0 ? (
                <div className="flex justify-between">
                  <span className="text-umber">{booking.packageName ? pickLocalized(booking.packageName, lang) : dict.booking.packageSubtotal}</span>
                  <span>{formatIDR(booking.pricing.packageSubtotal)}</span>
                </div>
              ) : (
                <div className="flex justify-between">
                  <span className="text-umber">{dict.booking.studioSubtotal}</span>
                  <span>{formatIDR(booking.pricing.studioBase)}</span>
                </div>
              )}
              {booking.gearItems.map((g) => (
                <div key={g.gearId} className="flex justify-between">
                  <span className="text-umber">
                    {g.name} x{g.quantity}
                  </span>
                  <span>{formatIDR(g.subtotal)}</span>
                </div>
              ))}
              {booking.crewItems.map((c) => (
                <div key={c.serviceId} className="flex justify-between">
                  <span className="text-umber">
                    {pickLocalized(c.name, lang)} x{c.units}
                  </span>
                  <span>{formatIDR(c.subtotal)}</span>
                </div>
              ))}
              {booking.overtimeCharge > 0 ? (
                <div className="flex justify-between text-brick">
                  <span>Overtime ({booking.overtimeMinutes} min)</span>
                  <span>{formatIDR(booking.overtimeCharge)}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-xs text-umber pt-1">
                <span>PPN ({booking.pricing.taxRate}%)</span>
                <span>{formatIDR(booking.pricing.taxAmount)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base border-t border-mist pt-2">
                <span>{dict.booking.totalLabel}</span>
                <span>{formatIDR(booking.pricing.total + booking.overtimeCharge)}</span>
              </div>
              {booking.pricing.remainingBalance > 0 ? (
                <div className="flex justify-between text-xs text-brick">
                  <span>{lang === "id" ? "Sisa pelunasan (jatuh tempo 24 jam sebelum sesi)" : "Remaining balance (due 24h before session)"}</span>
                  <span>{formatIDR(booking.pricing.remainingBalance)}</span>
                </div>
              ) : null}
            </div>
          </Card>

          <ClientBookingActions
            lang={lang}
            dict={dict}
            booking={booking}
            gearCatalog={gearCatalog}
          />
        </div>

        {/* QR Pass & Quick Links */}
        <aside className="lg:col-span-4 space-y-5 min-w-0">
          <Card surface="ivory" className="text-center space-y-3">
            <p className="eyebrow text-umber">{dict.booking.checkinQr}</p>
            <div className="inline-block rounded-2xl border border-mist bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrDataUrl} alt={booking.code} width={180} height={180} />
            </div>
            <p className="font-mono text-sm font-semibold text-charcoal">{booking.code}</p>
            <a
              href={`/api/bookings/${booking.id}/ics`}
              className={getButtonClasses("secondary", "sm", true)}
            >
              <Download className="h-4 w-4" />
              {dict.booking.downloadIcs}
            </a>
          </Card>

          {gallery ? (
            <Card surface="linen" className="space-y-3">
              <p className="eyebrow text-umber">{dict.clientPortal.nav.galleries}</p>
              <h3 className="font-serif text-xl font-medium text-charcoal">
                {pickLocalized(gallery.title, lang)}
              </h3>
              <Badge tone={getStatusTone(gallery.status)}>
                {dict.common.status[gallery.status as keyof typeof dict.common.status] || gallery.status}
              </Badge>
              <LocalizedLink
                href={`/client/galleries/${gallery.id}`}
                lang={lang}
                className={getButtonClasses("primary", "sm", true)}
              >
                <Images className="h-4 w-4" />
                {lang === "id" ? "Buka Galeri File" : "Open Delivery Gallery"}
              </LocalizedLink>
            </Card>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

