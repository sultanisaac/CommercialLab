import React from "react";
import { ArrowRight, QrCode, UploadCloud, Clock } from "lucide-react";
import {
  formatDate,
  formatTimeRange,
  getDictionary,
  getJakartaDateKey,
  normalizeLocale,
  pickLocalized,
} from "@/lib/i18n";
import { getAllBookings, getAllGalleries, getStudios } from "@/lib/db/repositories";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";
import { StaffScheduleCalendar } from "@/components/staff/StaffScheduleCalendar";

export const dynamic = "force-dynamic";

export default async function StaffTodayPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);

  const today = getJakartaDateKey();
  const [studios, bookings, galleries] = await Promise.all([
    getStudios(true),
    getAllBookings(),
    getAllGalleries(),
  ]);

  const todaySessions = bookings
    .filter((b) => b.date === today && b.status !== "cancelled" && b.status !== "expired")
    .sort((a, b) => a.startHour - b.startHour);

  const awaitingUpload = galleries.filter((g) => g.status === "waitingFiles" || g.status === "proofing");

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-umber">{formatDate(today, lang)}</p>
          <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.staffPortal.todaySessions}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <LocalizedLink href="/staff/checkin" lang={lang} className={getButtonClasses("primary", "sm")}>
            <QrCode className="h-4 w-4" />
            {dict.staffPortal.nav.checkin}
          </LocalizedLink>
          <LocalizedLink href="/staff/uploads" lang={lang} className={getButtonClasses("secondary", "sm")}>
            <UploadCloud className="h-4 w-4" />
            {dict.staffPortal.nav.uploads}
          </LocalizedLink>
        </div>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card surface="linen">
          <p className="text-xs text-umber">{dict.staffPortal.todaySessions}</p>
          <p className="font-serif text-3xl font-semibold text-charcoal mt-1">{todaySessions.length}</p>
        </Card>
        <Card surface="linen">
          <p className="text-xs text-umber">{dict.staffPortal.checkinQueue}</p>
          <p className="font-serif text-3xl font-semibold text-charcoal mt-1">
            {todaySessions.filter((s) => s.status === "confirmed").length}
          </p>
        </Card>
        <Card surface="linen">
          <p className="text-xs text-umber">
            {lang === "id" ? "Galeri Menunggu Unggahan" : "Galleries Awaiting Files"}
          </p>
          <p className="font-serif text-3xl font-semibold text-charcoal mt-1">{awaitingUpload.length}</p>
        </Card>
      </div>

      {/* Today's Studio Schedule */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-medium text-charcoal">{dict.staffPortal.assignedJobs}</h2>
        <div className="space-y-3">
          {todaySessions.map((b) => (
            <Card key={b.id} surface="ivory" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="dark">{b.code}</Badge>
                  <Badge tone={getStatusTone(b.status)}>
                    {dict.common.status[b.status as keyof typeof dict.common.status] || b.status}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-charcoal">
                    <Clock className="h-3.5 w-3.5 text-sandstone" />
                    {formatTimeRange(b.startHour, b.endHour, lang)}
                  </span>
                </div>
                <h3 className="font-serif text-xl font-medium text-charcoal">
                  {pickLocalized(b.studioName, lang)} · {b.clientName}
                </h3>
                <p className="text-xs text-umber line-clamp-2">{b.brief || b.shootType}</p>
                {b.gearItems.length > 0 ? (
                  <p className="text-xs text-navy">
                    Gear: {b.gearItems.map((g) => `${g.name} x${g.quantity}`).join(", ")}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <LocalizedLink
                  href={`/staff/jobs/${b.id}`}
                  lang={lang}
                  className={getButtonClasses("secondary", "sm")}
                >
                  {dict.common.viewDetails}
                </LocalizedLink>
                <LocalizedLink
                  href={`/staff/checkin?code=${b.code}`}
                  lang={lang}
                  className={getButtonClasses("primary", "sm")}
                >
                  {dict.staffPortal.nav.checkin}
                  <ArrowRight className="h-3.5 w-3.5" />
                </LocalizedLink>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Interactive Staff Schedule Calendar directly on Today view */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-2xl font-medium text-charcoal">
            {lang === "id" ? "Kalender Jadwal Lengkap" : "Interactive Schedule Calendar"}
          </h2>
          <LocalizedLink
            href="/staff/schedule"
            lang={lang}
            className="text-xs font-medium text-charcoal underline underline-offset-4"
          >
            {lang === "id" ? "Buka tampilan penuh" : "Open full calendar"}
          </LocalizedLink>
        </div>
        <StaffScheduleCalendar
          lang={lang}
          dict={dict}
          studios={studios}
          bookings={bookings}
          showFilters={false}
        />
      </section>

      {/* Galleries Awaiting Upload */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-medium text-charcoal">
          {lang === "id" ? "Antrean Unggah Galeri Klien" : "Client Galleries Queue"}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {awaitingUpload.map((gal) => (
            <Card key={gal.id} surface="linen" className="flex items-center justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <Badge tone="dark">{gal.bookingCode}</Badge>
                  <Badge tone={getStatusTone(gal.status)}>
                    {dict.common.status[gal.status as keyof typeof dict.common.status] || gal.status}
                  </Badge>
                </div>
                <p className="font-serif text-lg font-medium text-charcoal truncate">
                  {pickLocalized(gal.title, lang)}
                </p>
                <p className="text-xs text-umber">{gal.clientName}</p>
              </div>
              <LocalizedLink
                href={`/staff/uploads?gallery=${gal.id}`}
                lang={lang}
                className={getButtonClasses("primary", "sm")}
              >
                {dict.staffPortal.nav.uploads}
              </LocalizedLink>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
