import React from "react";
import {
  formatDate,
  formatIDR,
  formatTimeRange,
  getDictionary,
  getJakartaDateKey,
  normalizeLocale,
  pickLocalized,
} from "@/lib/i18n";
import {
  getAllBookings,
  getAllInvoices,
  getStudios,
} from "@/lib/db/repositories";
import { getStore } from "@/lib/db/store";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { ResetDemoButton } from "@/components/admin/ResetDemoButton";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);

  const [studios, bookings, invoices] = await Promise.all([
    getStudios(true),
    getAllBookings(),
    getAllInvoices(),
  ]);

  const today = getJakartaDateKey();
  const weekAgo = getJakartaDateKey(new Date(Date.now() - 7 * 86400000));
  const monthAgo = getJakartaDateKey(new Date(Date.now() - 30 * 86400000));

  const paidInvoices = invoices.filter((i) => i.status === "PAID" || i.status === "SETTLED");
  const revToday = paidInvoices
    .filter((i) => (i.paidAt || i.createdAt).slice(0, 10) === today)
    .reduce((sum, i) => sum + i.amount, 0);
  const revWeek = paidInvoices
    .filter((i) => (i.paidAt || i.createdAt).slice(0, 10) >= weekAgo)
    .reduce((sum, i) => sum + i.amount, 0);
  const revMonth = paidInvoices
    .filter((i) => (i.paidAt || i.createdAt).slice(0, 10) >= monthAgo)
    .reduce((sum, i) => sum + i.amount, 0);

  const pendingPayments = invoices.filter((i) => i.status === "PENDING");
  const upcomingSessions = bookings
    .filter((b) => b.date >= today && (b.status === "confirmed" || b.status === "checkedIn"))
    .sort((a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour)
    .slice(0, 6);

  // Occupancy % per studio over last 7 days (16 open hours/day = 112 capacity hours)
  const occupancyByStudio = studios.map((st) => {
    const hrs = bookings
      .filter((b) => b.studioSlug === st.slug && b.status !== "cancelled" && b.status !== "expired")
      .reduce((acc, b) => acc + (b.endHour - b.startHour), 0);
    const pct = Math.min(100, Math.round((hrs / 48) * 100));
    return { studio: st, hours: hrs, pct };
  });

  // Top rented gear
  const gearCounts = new Map<string, { name: string; count: number; rev: number }>();
  for (const b of bookings) {
    for (const g of b.gearItems) {
      const cur = gearCounts.get(g.gearId) || { name: g.name, count: 0, rev: 0 };
      cur.count += g.quantity;
      cur.rev += g.subtotal;
      gearCounts.set(g.gearId, cur);
    }
  }
  const topGear = Array.from(gearCounts.values())
    .sort((a, b) => b.rev - a.rev)
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-umber">{dict.adminPortal.title}</p>
          <h1 className="heading-lg mt-1 font-medium text-charcoal">
            {dict.adminPortal.nav.dashboard}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={getStore().mode === "upstash" ? "olive" : "sandstone"}>
            {getStore().mode === "upstash" ? "Upstash Redis Live" : "In Memory Mode"}
          </Badge>
          <ResetDemoButton label={dict.adminPortal.resetDemo} />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card surface="charcoal" className="space-y-1">
          <p className="text-xs text-taupe">{dict.adminPortal.revenueMonth}</p>
          <p className="font-serif text-3xl font-semibold text-linen">{formatIDR(revMonth)}</p>
          <p className="text-[11px] text-sandstone">{paidInvoices.length} paid invoices</p>
        </Card>
        <Card surface="linen" className="space-y-1">
          <p className="text-xs text-umber">{dict.adminPortal.revenueWeek}</p>
          <p className="font-serif text-3xl font-semibold text-charcoal">{formatIDR(revWeek)}</p>
        </Card>
        <Card surface="linen" className="space-y-1">
          <p className="text-xs text-umber">{dict.adminPortal.revenueToday}</p>
          <p className="font-serif text-3xl font-semibold text-charcoal">{formatIDR(revToday)}</p>
        </Card>
        <Card surface="ivory" className="space-y-1">
          <p className="text-xs text-umber">{dict.adminPortal.pendingPayments}</p>
          <p className="font-serif text-3xl font-semibold text-brick">{pendingPayments.length}</p>
          <p className="text-xs text-umber">
            {formatIDR(pendingPayments.reduce((s, i) => s + i.amount, 0))}
          </p>
        </Card>
      </div>

      {/* Occupancy & Top Gear */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card surface="linen" className="lg:col-span-7 space-y-4">
          <h2 className="font-serif text-2xl font-medium text-charcoal">
            {dict.adminPortal.occupancy}
          </h2>
          <div className="space-y-3">
            {occupancyByStudio.map(({ studio, hours, pct }) => (
              <div key={studio.slug} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-charcoal">
                    {pickLocalized(studio.name, lang)}
                  </span>
                  <span className="text-umber">
                    {pct}% ({hours} {dict.common.hours})
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-bone overflow-hidden">
                  <div
                    className="h-full rounded-full bg-charcoal"
                    style={{ width: `${Math.max(6, pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card surface="ivory" className="lg:col-span-5 space-y-4">
          <h2 className="font-serif text-2xl font-medium text-charcoal">
            {dict.adminPortal.topGear}
          </h2>
          <div className="space-y-3 text-sm">
            {topGear.map((g) => (
              <div key={g.name} className="flex items-center justify-between gap-2 border-b border-mist pb-2 last:border-0">
                <div className="min-w-0">
                  <p className="font-medium text-charcoal truncate">{g.name}</p>
                  <p className="text-xs text-umber">{g.count} rentals</p>
                </div>
                <span className="font-semibold text-charcoal shrink-0">{formatIDR(g.rev)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Upcoming Sessions */}
      <Card surface="linen" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-medium text-charcoal">
            {dict.clientPortal.upcoming}
          </h2>
          <LocalizedLink href="/admin/bookings" lang={lang} className="text-xs font-medium text-navy hover:underline">
            {dict.common.all}
          </LocalizedLink>
        </div>

        <div className="space-y-2.5">
          {upcomingSessions.map((b) => (
            <LocalizedLink
              key={b.id}
              href={`/admin/bookings/${b.id}`}
              lang={lang}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-mist bg-ivory p-3.5 hover:border-charcoal transition-colors"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="dark">{b.code}</Badge>
                  <Badge tone={getStatusTone(b.status)}>
                    {dict.common.status[b.status as keyof typeof dict.common.status] || b.status}
                  </Badge>
                  <span className="text-xs font-medium text-charcoal">
                    {pickLocalized(b.studioName, lang)}
                  </span>
                </div>
                <p className="text-xs text-umber">
                  {b.clientName} · {formatDate(b.date, lang)} ·{" "}
                  {formatTimeRange(b.startHour, b.endHour, lang)}
                </p>
              </div>
              <span className="font-semibold text-sm text-charcoal shrink-0">
                {formatIDR(b.pricing.total)}
              </span>
            </LocalizedLink>
          ))}
        </div>
      </Card>
    </div>
  );
}

