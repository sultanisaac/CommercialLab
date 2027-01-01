"use client";

import React, { useState } from "react";
import { Check, Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDate, type Dictionary, type Locale } from "@/lib/i18n";
import type { Booking, GearCheckoutRecord, GearItem } from "@/lib/types";

export function StaffGearClient({
  lang,
  dict,
  initialLogs,
  gearCatalog,
  bookings,
}: {
  lang: Locale;
  dict: Dictionary;
  initialLogs: GearCheckoutRecord[];
  gearCatalog: GearItem[];
  bookings: Booking[];
}) {
  const [logs, setLogs] = useState<GearCheckoutRecord[]>(initialLogs);
  const [bookingId, setBookingId] = useState(bookings[0]?.id || "");
  const [gearId, setGearId] = useState(gearCatalog[0]?.id || "");
  const [quantity, setQuantity] = useState(1);
  const [conditionOut, setConditionOut] = useState("Clean optics, tested, battery 100%");
  const [saving, setSaving] = useState(false);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    const bk = bookings.find((b) => b.id === bookingId);
    if (!bk || !gearId) return;
    setSaving(true);
    try {
      const res = await fetch("/api/staff/gear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: bk.id,
          bookingCode: bk.code,
          gearId,
          quantity,
          conditionOut,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setLogs((prev) => [data.record, ...prev]);
      }
    } finally {
      setSaving(false);
    }
  };

  const markReturned = async (logId: string, damaged = false) => {
    const cond = damaged
      ? "Reported minor scuff, flagged for technician check"
      : "Returned complete and clean";
    const res = await fetch("/api/staff/gear", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ logId, conditionIn: cond, damaged }),
    });
    if (res.ok) {
      const data = await res.json();
      setLogs((prev) => prev.map((l) => (l.id === logId ? data.record : l)));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow text-umber">{dict.staffPortal.title}</p>
        <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.staffPortal.gearCheckout}</h1>
      </div>

      <Card surface="linen">
        <form onSubmit={handleCheckout} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
              Booking
            </label>
            <select
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5"
            >
              {bookings.slice(0, 10).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.code} ({b.clientName})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
              {dict.nav.gear}
            </label>
            <select
              value={gearId}
              onChange={(e) => setGearId(e.target.value)}
              className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5"
            >
              {gearCatalog.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
              Qty
            </label>
            <input
              type="number"
              min={1}
              max={5}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value) || 1)}
              className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
              {lang === "id" ? "Kondisi Keluar" : "Checkout Condition"}
            </label>
            <input
              type="text"
              value={conditionOut}
              onChange={(e) => setConditionOut(e.target.value)}
              className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5"
            />
          </div>
          <Button type="submit" variant="primary" disabled={saving}>
            <Plus className="h-4 w-4" />
            {lang === "id" ? "Catat Keluar" : "Check Out"}
          </Button>
        </form>
      </Card>

      <div className="space-y-3">
        {logs.map((log) => (
          <Card key={log.id} surface="ivory" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="dark">{log.bookingCode}</Badge>
                <Badge tone={getStatusTone(log.status === "returned" ? "done" : log.status === "damaged" ? "maintenance" : "checkedOut")}>
                  {log.status}
                </Badge>
                <span className="text-xs text-umber">{formatDate(log.checkedOutAt, lang)}</span>
              </div>
              <p className="font-serif text-xl font-medium text-charcoal">
                {log.gearName} x{log.quantity}
              </p>
              <p className="text-xs text-umber">Out: {log.conditionOut}</p>
              {log.conditionIn ? <p className="text-xs text-olive">Return: {log.conditionIn}</p> : null}
            </div>
            {log.status === "checkedOut" ? (
              <div className="flex flex-wrap gap-2 shrink-0">
                <Button type="button" variant="primary" size="sm" onClick={() => markReturned(log.id, false)}>
                  <Check className="h-4 w-4" />
                  {lang === "id" ? "Kembali Baik" : "Return Clean"}
                </Button>
                <Button type="button" variant="danger" size="sm" onClick={() => markReturned(log.id, true)}>
                  {lang === "id" ? "Laporkan Kerusakan" : "Flag Damage"}
                </Button>
              </div>
            ) : null}
          </Card>
        ))}
      </div>
    </div>
  );
}

