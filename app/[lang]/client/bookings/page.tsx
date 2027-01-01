import React from "react";
import { ArrowRight } from "lucide-react";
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
import { getBookingsByUser } from "@/lib/db/repositories";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export default async function ClientBookingsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const user = await getCurrentSessionUser();
  if (!user) return null;

  const bookings = await getBookingsByUser(user.id);
  const today = getJakartaDateKey();

  const upcoming = bookings.filter(
    (b) => b.date >= today && b.status !== "cancelled" && b.status !== "expired" && b.status !== "completed"
  );
  const past = bookings.filter((b) => !upcoming.includes(b));

  const renderList = (list: typeof bookings) =>
    list.length === 0 ? (
      <EmptyState
        title={dict.common.noData}
        action={
          <LocalizedLink href="/book" lang={lang} className={getButtonClasses("primary", "sm")}>
            {dict.nav.bookNow}
          </LocalizedLink>
        }
      />
    ) : (
      <div className="space-y-3">
        {list.map((b) => (
          <Card key={b.id} surface="linen" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="neutral">{b.code}</Badge>
                <Badge tone={getStatusTone(b.status)}>
                  {dict.common.status[b.status as keyof typeof dict.common.status] || b.status}
                </Badge>
                <Badge tone={getStatusTone(b.paymentStatus)}>
                  {dict.common.status[b.paymentStatus as keyof typeof dict.common.status] || b.paymentStatus}
                </Badge>
              </div>
              <h3 className="font-serif text-xl font-medium text-charcoal">
                {pickLocalized(b.studioName, lang)}
              </h3>
              <p className="text-xs text-umber">
                {formatDate(b.date, lang)} · {formatTimeRange(b.startHour, b.endHour, lang)} ·{" "}
                <strong className="text-charcoal">{formatIDR(b.pricing.total)}</strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <LocalizedLink
                href={`/client/bookings/${b.id}`}
                lang={lang}
                className={getButtonClasses("primary", "sm")}
              >
                {dict.common.viewDetails}
                <ArrowRight className="h-3.5 w-3.5" />
              </LocalizedLink>
            </div>
          </Card>
        ))}
      </div>
    );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="heading-lg font-medium text-charcoal">{dict.clientPortal.nav.bookings}</h1>
        <LocalizedLink href="/book" lang={lang} className={getButtonClasses("primary", "sm")}>
          {dict.nav.bookNow}
        </LocalizedLink>
      </div>

      <section className="space-y-3">
        <h2 className="eyebrow text-umber">{dict.clientPortal.upcoming}</h2>
        {renderList(upcoming)}
      </section>

      <section className="space-y-3">
        <h2 className="eyebrow text-umber">{dict.clientPortal.past}</h2>
        {renderList(past)}
      </section>
    </div>
  );
}

