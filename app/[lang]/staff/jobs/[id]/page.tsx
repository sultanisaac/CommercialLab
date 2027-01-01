import React from "react";
import { notFound } from "next/navigation";
import {
  formatDate,
  formatTimeRange,
  getDictionary,
  normalizeLocale,
  pickLocalized,
} from "@/lib/i18n";
import { getBookingById } from "@/lib/db/repositories";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";
import { StaffJobClient } from "@/components/staff/StaffJobClient";

export const dynamic = "force-dynamic";

export default async function StaffJobDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang: rawLang, id } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const booking = await getBookingById(id);
  if (!booking) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <LocalizedLink href="/staff" lang={lang} className="text-xs font-medium text-umber hover:text-charcoal">
          &larr; {dict.staffPortal.nav.today}
        </LocalizedLink>
        <LocalizedLink
          href={`/staff/checkin?code=${booking.code}`}
          lang={lang}
          className={getButtonClasses("primary", "sm")}
        >
          {dict.staffPortal.nav.checkin}
        </LocalizedLink>
      </div>

      <Card surface="linen" className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="dark">{booking.code}</Badge>
          <Badge tone={getStatusTone(booking.status)}>
            {dict.common.status[booking.status as keyof typeof dict.common.status] || booking.status}
          </Badge>
        </div>
        <h1 className="heading-lg font-medium text-charcoal">
          {pickLocalized(booking.studioName, lang)} · {booking.clientName}
        </h1>
        <p className="text-sm text-umber">
          {formatDate(booking.date, lang)} · {formatTimeRange(booking.startHour, booking.endHour, lang)} ·{" "}
          {booking.guests} {dict.common.people} · {booking.clientPhone}
        </p>
        <div className="rounded-xl border border-mist bg-ivory p-4 text-sm text-charcoal">
          <p className="text-xs font-semibold uppercase tracking-wider text-umber mb-1">
            {dict.booking.brief}
          </p>
          <p>{booking.brief || dict.common.noData}</p>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card surface="ivory" className="space-y-3">
          <h2 className="font-serif text-2xl font-medium text-charcoal">
            {dict.clientPortal.shotListTitle}
          </h2>
          {booking.shotList.length === 0 ? (
            <p className="text-xs text-umber">{dict.common.noData}</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {booking.shotList.map((sl, i) => (
                <li key={sl.id} className="rounded-xl border border-mist bg-linen p-3">
                  <p className="font-medium text-charcoal">
                    {i + 1}. {sl.title}
                  </p>
                  {sl.notes ? <p className="text-xs text-umber mt-0.5">{sl.notes}</p> : null}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card surface="ivory" className="space-y-3">
          <h2 className="font-serif text-2xl font-medium text-charcoal">
            {lang === "id" ? "Daftar Peralatan & Kru" : "Gear & Crew List"}
          </h2>
          <div className="space-y-2 text-sm">
            {booking.gearItems.length === 0 && booking.crewItems.length === 0 ? (
              <p className="text-xs text-umber">{dict.common.noData}</p>
            ) : (
              <>
                {booking.gearItems.map((g) => (
                  <div key={g.gearId} className="flex justify-between rounded-xl border border-mist bg-linen p-3">
                    <span>{g.name}</span>
                    <Badge tone="neutral">x{g.quantity}</Badge>
                  </div>
                ))}
                {booking.crewItems.map((c) => (
                  <div key={c.serviceId} className="flex justify-between rounded-xl border border-mist bg-linen p-3">
                    <span>{pickLocalized(c.name, lang)}</span>
                    <Badge tone="sandstone">x{c.units}</Badge>
                  </div>
                ))}
              </>
            )}
          </div>
        </Card>
      </div>

      <StaffJobClient lang={lang} dict={dict} booking={booking} />
    </div>
  );
}

