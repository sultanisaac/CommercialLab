"use client";

import React, { useMemo, useState } from "react";
import { Plus, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import {
  formatDate,
  formatIDR,
  formatTimeRange,
  getJakartaDateKey,
  pickLocalized,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";
import type { Booking, BookingStatus, Studio } from "@/lib/types";

export function AdminBookingsClient({
  lang,
  dict,
  initialBookings,
  studios,
}: {
  lang: Locale;
  dict: Dictionary;
  initialBookings: Booking[];
  studios: Studio[];
}) {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [statusFilter, setStatusFilter] = useState("all");
  const [studioFilter, setStudioFilter] = useState("all");
  const [manualOpen, setManualOpen] = useState(false);
  const [notice, setNotice] = useState("");

  // Manual booking form
  const [mStudio, setMStudio] = useState(studios[0]?.slug || "cyclorama");
  const [mDate, setMDate] = useState(() => getJakartaDateKey(new Date(Date.now() + 86400000)));
  const [mStart, setMStart] = useState(10);
  const [mDuration, setMDuration] = useState(2);
  const [mName, setMName] = useState("");
  const [mEmail, setMEmail] = useState("");
  const [mPhone, setMPhone] = useState("+62 812 ");
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (studioFilter !== "all" && b.studioSlug !== studioFilter) return false;
      return true;
    });
  }, [bookings, statusFilter, studioFilter]);

  const changeStatus = async (bookingId: string, status: BookingStatus) => {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "adminStatus", status }),
    });
    if (res.ok) {
      const data = await res.json();
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? data.booking : b)));
      setNotice(dict.common.saved);
    }
  };

  const refundBooking = async (booking: Booking) => {
    if (!booking.invoiceId) return;
    const ok = window.confirm(`Issue studio credit refund for ${booking.code}?`);
    if (!ok) return;
    const res = await fetch("/api/admin/refund", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invoiceId: booking.invoiceId, mode: "credit" }),
    });
    if (res.ok) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === booking.id ? { ...b, status: "refunded", paymentStatus: "refunded" } : b
        )
      );
      setNotice(`Refunded ${booking.code}`);
    }
  };

  const createManual = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studioSlug: mStudio,
          date: mDate,
          startHour: mStart,
          endHour: Math.min(23, mStart + mDuration),
          clientName: mName,
          clientEmail: mEmail,
          clientPhone: mPhone,
          guests: 4,
          shootType: "Admin Manual Booking",
          brief: "Created from Admin Portal",
          paymentOption: "full",
          lang,
          manualConfirm: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Unable to create booking");
        return;
      }
      setBookings((prev) => [data.booking, ...prev]);
      setManualOpen(false);
      setMName("");
      setMEmail("");
      setNotice(`Created manual booking ${data.booking.code}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-umber">{dict.adminPortal.title}</p>
          <h1 className="heading-lg mt-1 font-medium text-charcoal">
            {dict.adminPortal.nav.bookings}
          </h1>
        </div>
        <Button type="button" variant="primary" size="sm" onClick={() => setManualOpen(true)}>
          <Plus className="h-4 w-4" />
          {dict.adminPortal.manualBooking}
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-mist bg-linen px-3.5 py-2 text-sm"
        >
          <option value="all">{dict.common.all} Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="checkedIn">In Session</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>
        <select
          value={studioFilter}
          onChange={(e) => setStudioFilter(e.target.value)}
          className="rounded-xl border border-mist bg-linen px-3.5 py-2 text-sm"
        >
          <option value="all">{dict.common.all} Studios</option>
          {studios.map((s) => (
            <option key={s.slug} value={s.slug}>
              {pickLocalized(s.name, lang)}
            </option>
          ))}
        </select>
      </div>

      {notice ? (
        <div className="rounded-xl border border-olive/35 bg-olive/10 px-4 py-2.5 text-xs text-olive">
          {notice}
        </div>
      ) : null}

      <div className="space-y-3">
        {filtered.map((b) => (
          <Card key={b.id} surface="linen" className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <LocalizedLink
                  href={`/admin/bookings/${b.id}`}
                  lang={lang}
                  className="font-mono text-xs font-semibold text-navy underline"
                >
                  {b.code}
                </LocalizedLink>
                <Badge tone={getStatusTone(b.status)}>
                  {dict.common.status[b.status as keyof typeof dict.common.status] || b.status}
                </Badge>
                <Badge tone={getStatusTone(b.paymentStatus)}>{b.paymentStatus}</Badge>
              </div>
              <p className="font-serif text-xl font-medium text-charcoal">
                {pickLocalized(b.studioName, lang)} · {b.clientName}
              </p>
              <p className="text-xs text-umber">
                {formatDate(b.date, lang)} · {formatTimeRange(b.startHour, b.endHour, lang)} ·{" "}
                <strong className="text-charcoal">{formatIDR(b.pricing.total)}</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <select
                aria-label={`Status for ${b.code}`}
                value={b.status}
                onChange={(e) => changeStatus(b.id, e.target.value as BookingStatus)}
                className="rounded-full border border-mist bg-ivory px-3 py-1.5 text-xs"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="checkedIn">Checked In</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="refunded">Refunded</option>
              </select>
              {b.paymentStatus === "paid" || b.paymentStatus === "partial" ? (
                <Button type="button" variant="danger" size="sm" onClick={() => refundBooking(b)}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Refund
                </Button>
              ) : null}
            </div>
          </Card>
        ))}
      </div>

      <ModalSheet open={manualOpen} onClose={() => setManualOpen(false)} title={dict.adminPortal.manualBooking}>
        <form onSubmit={createManual} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Studio</label>
              <select
                value={mStudio}
                onChange={(e) => setMStudio(e.target.value)}
                className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5"
              >
                {studios.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {pickLocalized(s.name, lang)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Date</label>
              <input
                type="date"
                required
                value={mDate}
                onChange={(e) => setMDate(e.target.value)}
                className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Start Hour</label>
              <input
                type="number"
                min={7}
                max={21}
                value={mStart}
                onChange={(e) => setMStart(Number(e.target.value))}
                className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Hours</label>
              <input
                type="number"
                min={1}
                max={12}
                value={mDuration}
                onChange={(e) => setMDuration(Number(e.target.value))}
                className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5"
              />
            </div>
          </div>
          <input
            type="text"
            required
            placeholder="Client Name"
            value={mName}
            onChange={(e) => setMName(e.target.value)}
            className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5"
          />
          <input
            type="email"
            required
            placeholder="Client Email"
            value={mEmail}
            onChange={(e) => setMEmail(e.target.value)}
            className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5"
          />
          <input
            type="tel"
            required
            placeholder="WhatsApp"
            value={mPhone}
            onChange={(e) => setMPhone(e.target.value)}
            className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5"
          />
          <Button type="submit" variant="primary" fullWidth disabled={saving}>
            {saving ? dict.common.saving : dict.common.create}
          </Button>
        </form>
      </ModalSheet>
    </div>
  );
}

