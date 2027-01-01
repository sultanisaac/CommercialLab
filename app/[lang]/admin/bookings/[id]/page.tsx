import React from "react";
import { notFound } from "next/navigation";
import {
  formatDate,
  formatIDR,
  formatTimeRange,
  getDictionary,
  normalizeLocale,
  pickLocalized,
} from "@/lib/i18n";
import { getAuditLogs, getBookingById } from "@/lib/db/repositories";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { LocalizedLink } from "@/components/layout/LocalizedLink";

export const dynamic = "force-dynamic";

export default async function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang: rawLang, id } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const [booking, logs] = await Promise.all([getBookingById(id), getAuditLogs(50)]);
  if (!booking) notFound();

  const relatedLogs = logs.filter((l) => l.targetId === booking.id);

  return (
    <div className="space-y-6">
      <LocalizedLink href="/admin/bookings" lang={lang} className="text-xs font-medium text-navy hover:underline">
        &larr; {dict.adminPortal.nav.bookings}
      </LocalizedLink>

      <Card surface="linen" className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="dark">{booking.code}</Badge>
          <Badge tone={getStatusTone(booking.status)}>{booking.status}</Badge>
          <Badge tone={getStatusTone(booking.paymentStatus)}>{booking.paymentStatus}</Badge>
        </div>
        <h1 className="heading-lg font-medium text-charcoal">
          {pickLocalized(booking.studioName, lang)} · {booking.clientName}
        </h1>
        <p className="text-sm text-umber">
          {booking.clientEmail} · {booking.clientPhone}
          {booking.company ? ` · ${booking.company}` : ""}
          {booking.npwp ? ` · NPWP ${booking.npwp}` : ""}
        </p>
        <p className="text-sm text-charcoal">
          {formatDate(booking.date, lang)} · {formatTimeRange(booking.startHour, booking.endHour, lang)} ·{" "}
          <strong>{formatIDR(booking.pricing.total)}</strong>
        </p>
        {booking.brief ? (
          <div className="rounded-xl border border-mist bg-ivory p-4 text-sm text-charcoal">
            {booking.brief}
          </div>
        ) : null}
      </Card>

      <Card surface="ivory" className="space-y-3">
        <h2 className="font-serif text-2xl font-medium text-charcoal">{dict.adminPortal.auditLog}</h2>
        {relatedLogs.length === 0 ? (
          <p className="text-xs text-umber">{dict.common.noData}</p>
        ) : (
          <div className="space-y-2 text-xs">
            {relatedLogs.map((l) => (
              <div key={l.id} className="rounded-xl border border-mist bg-linen p-3 flex justify-between gap-2">
                <div>
                  <span className="font-semibold text-charcoal">{l.action}</span> · {l.summary}
                </div>
                <span className="text-umber shrink-0">
                  {l.actorName} ({formatDate(l.createdAt, lang)})
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

