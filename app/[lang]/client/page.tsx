import React from "react";
import { CalendarDays, Images, Clock, ArrowRight, RotateCcw } from "lucide-react";
import {
  formatDate,
  formatIDR,
  formatTimeRange,
  getDictionary,
  getJakartaDateKey,
  normalizeLocale,
  pickLocalized,
} from "@/lib/i18n";
import { getCurrentSessionUser } from "@/lib/auth";
import { getAllGalleries, getBookingsByUser } from "@/lib/db/repositories";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export default async function ClientDashboardPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const user = await getCurrentSessionUser();
  if (!user) return null;

  const [bookings, allGalleries] = await Promise.all([
    getBookingsByUser(user.id),
    getAllGalleries(),
  ]);

  const userGalleries = allGalleries.filter((g) => g.userId === user.id || user.role === "admin");
  const today = getJakartaDateKey();
  const upcoming = bookings
    .filter(
      (b) =>
        (b.status === "confirmed" || b.status === "checkedIn" || b.status === "pending") &&
        b.date >= today
    )
    .sort((a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour);

  const nextBooking = upcoming[0] || null;
  const daysUntil = nextBooking
    ? Math.max(
        0,
        Math.round(
          (new Date(`${nextBooking.date}T00:00:00+07:00`).getTime() -
            new Date(`${today}T00:00:00+07:00`).getTime()) /
            86400000
        )
      )
    : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-umber">{dict.clientPortal.title}</p>
          <h1 className="heading-lg mt-1 font-medium text-charcoal">
            {lang === "id" ? `Halo, ${user.name}` : `Welcome back, ${user.name}`}
          </h1>
        </div>
        <LocalizedLink href="/book" lang={lang} className={getButtonClasses("primary", "md")}>
          {dict.nav.bookNow}
          <ArrowRight className="h-4 w-4" />
        </LocalizedLink>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card surface="linen" className="space-y-1.5">
          <div className="flex items-center justify-between text-umber">
            <span className="text-xs font-medium">{dict.clientPortal.nextBooking}</span>
            <CalendarDays className="h-4 w-4 text-sandstone" />
          </div>
          <p className="font-serif text-3xl font-semibold text-charcoal">
            {nextBooking
              ? daysUntil === 0
                ? lang === "id"
                  ? "Hari Ini"
                  : "Today"
                : `${daysUntil} ${lang === "id" ? "hari lagi" : "days"}`
              : lang === "id"
              ? "Belum ada"
              : "None"}
          </p>
          <p className="text-xs text-umber">
            {nextBooking ? pickLocalized(nextBooking.studioName, lang) : dict.common.noData}
          </p>
        </Card>

        <Card surface="linen" className="space-y-1.5">
          <div className="flex items-center justify-between text-umber">
            <span className="text-xs font-medium">{dict.clientPortal.activeGalleries}</span>
            <Images className="h-4 w-4 text-sandstone" />
          </div>
          <p className="font-serif text-3xl font-semibold text-charcoal">{userGalleries.length}</p>
          <p className="text-xs text-umber">
            {userGalleries.filter((g) => g.status === "proofing").length} proofing ·{" "}
            {userGalleries.filter((g) => g.status === "delivered").length}{" "}
            {dict.common.status.delivered.toLowerCase()}
          </p>
        </Card>

        <Card surface="linen" className="space-y-1.5">
          <div className="flex items-center justify-between text-umber">
            <span className="text-xs font-medium">{dict.clientPortal.creditsBalance}</span>
            <Clock className="h-4 w-4 text-sandstone" />
          </div>
          <p className="font-serif text-3xl font-semibold text-charcoal">
            {user.creditsHours} {dict.common.hours}
          </p>
          <p className="text-xs text-umber">
            {user.tier} Tier · {formatIDR(user.creditBalanceIdr)}
          </p>
        </Card>
      </div>

      {/* Next Booking Highlight */}
      {nextBooking ? (
        <Card surface="charcoal" className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="sandstone">{nextBooking.code}</Badge>
              <Badge tone={getStatusTone(nextBooking.status)}>
                {dict.common.status[nextBooking.status as keyof typeof dict.common.status] || nextBooking.status}
              </Badge>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-linen">
              {pickLocalized(nextBooking.studioName, lang)}
            </h2>
            <p className="text-sm text-taupe">
              {formatDate(nextBooking.date, lang)} ·{" "}
              {formatTimeRange(nextBooking.startHour, nextBooking.endHour, lang)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <LocalizedLink
              href={`/client/bookings/${nextBooking.id}`}
              lang={lang}
              className={getButtonClasses("sandstone", "md")}
            >
              {dict.booking.checkinQr} &amp; {dict.common.viewDetails}
            </LocalizedLink>
            <LocalizedLink
              href={`/book?studio=${nextBooking.studioSlug}`}
              lang={lang}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-linen/40 px-5 py-2 text-sm font-medium text-linen hover:bg-linen hover:text-espresso transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {dict.clientPortal.quickRebook}
            </LocalizedLink>
          </div>
        </Card>
      ) : null}

      {/* Galleries Preview */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif text-2xl font-medium text-charcoal">
            {dict.clientPortal.activeGalleries}
          </h2>
          <LocalizedLink
            href="/client/galleries"
            lang={lang}
            className="text-xs font-medium text-charcoal underline underline-offset-4"
          >
            {dict.common.all}
          </LocalizedLink>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {userGalleries.slice(0, 4).map((gal) => (
            <Card key={gal.id} surface="ivory" className="flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="neutral">{gal.bookingCode}</Badge>
                  <Badge tone={getStatusTone(gal.status)}>
                    {dict.common.status[gal.status as keyof typeof dict.common.status] || gal.status}
                  </Badge>
                </div>
                <h3 className="font-serif text-xl font-medium text-charcoal">
                  {pickLocalized(gal.title, lang)}
                </h3>
                <p className="text-xs text-umber">
                  {lang === "id" ? "Aktif hingga" : "Available until"} {formatDate(gal.expiresAt, lang)}
                </p>
              </div>
              <LocalizedLink
                href={`/client/galleries/${gal.id}`}
                lang={lang}
                className={getButtonClasses("secondary", "sm", true)}
              >
                {lang === "id" ? "Buka Galeri" : "Open Gallery"}
                <ArrowRight className="h-3.5 w-3.5" />
              </LocalizedLink>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

