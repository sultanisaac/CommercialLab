"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Calendar, PackagePlus, XCircle, Printer, Star } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { formatIDR, getJakartaDateKey, type Dictionary, type Locale } from "@/lib/i18n";
import type { Booking, GearItem, ShotListItem } from "@/lib/types";

export function ClientBookingActions({
  lang,
  dict,
  booking: initialBooking,
  gearCatalog,
}: {
  lang: Locale;
  dict: Dictionary;
  booking: Booking;
  gearCatalog: GearItem[];
}) {
  const router = useRouter();
  const [booking, setBooking] = useState<Booking>(initialBooking);
  const [shotList, setShotList] = useState<ShotListItem[]>(initialBooking.shotList || []);
  const [brief, setBrief] = useState(initialBooking.brief || "");
  const [newShotTitle, setNewShotTitle] = useState("");
  const [newShotNotes, setNewShotNotes] = useState("");
  const [savingShot, setSavingShot] = useState(false);

  const [reschedOpen, setReschedOpen] = useState(false);
  const [reschedDate, setReschedDate] = useState(initialBooking.date);
  const [reschedStart, setReschedStart] = useState(initialBooking.startHour);

  const [gearOpen, setGearOpen] = useState(false);
  const [selectedGearId, setSelectedGearId] = useState(gearCatalog[0]?.id || "");
  const [feedback, setFeedback] = useState("");

  const duration = booking.endHour - booking.startHour;
  const canModify = booking.status === "confirmed" || booking.status === "pending";

  const saveBriefAndShots = async (nextShots: ShotListItem[]) => {
    setSavingShot(true);
    setFeedback("");
    try {
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "updateShotList", shotList: nextShots, brief }),
      });
      if (res.ok) {
        const data = await res.json();
        setBooking(data.booking);
        setShotList(data.booking.shotList);
        setFeedback(dict.common.saved);
      }
    } finally {
      setSavingShot(false);
    }
  };

  const addShot = () => {
    if (!newShotTitle.trim()) return;
    const next = [
      ...shotList,
      { id: `sl-${Date.now()}`, title: newShotTitle.trim(), notes: newShotNotes.trim(), done: false },
    ];
    setNewShotTitle("");
    setNewShotNotes("");
    setShotList(next);
    saveBriefAndShots(next);
  };

  const removeShot = (id: string) => {
    const next = shotList.filter((s) => s.id !== id);
    setShotList(next);
    saveBriefAndShots(next);
  };

  const handleReschedule = async () => {
    setFeedback("");
    const res = await fetch(`/api/bookings/${booking.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reschedule",
        date: reschedDate,
        startHour: reschedStart,
        endHour: Math.min(23, reschedStart + duration),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Unable to reschedule.");
      return;
    }
    setBooking(data.booking);
    setReschedOpen(false);
    setFeedback(lang === "id" ? "Jadwal booking berhasil diperbarui." : "Booking rescheduled successfully.");
    router.refresh();
  };

  const handleCancel = async () => {
    const ok = window.confirm(
      lang === "id"
        ? "Batalkan booking ini sesuai kebijakan pembatalan?"
        : "Cancel this booking according to the cancellation policy?"
    );
    if (!ok) return;
    const res = await fetch(`/api/bookings/${booking.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel" }),
    });
    const data = await res.json();
    if (res.ok) {
      setBooking(data.booking);
      setFeedback(
        data.creditRefund > 0
          ? `${lang === "id" ? "Dibatalkan. Kredit dikembalikan:" : "Cancelled. Studio credit refunded:"} ${formatIDR(
              data.creditRefund
            )}`
          : lang === "id"
          ? "Booking dibatalkan."
          : "Booking cancelled."
      );
      router.refresh();
    }
  };

  const handleAddGear = async () => {
    if (!selectedGearId) return;
    const res = await fetch(`/api/bookings/${booking.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "addGear", gearId: selectedGearId, quantity: 1 }),
    });
    if (res.ok) {
      const data = await res.json();
      setBooking(data.booking);
      setGearOpen(false);
      setFeedback(lang === "id" ? "Peralatan ditambahkan ke booking." : "Gear added to booking.");
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      {feedback ? (
        <div className="rounded-xl border border-olive/40 bg-olive/10 px-4 py-3 text-sm text-olive">
          {feedback}
        </div>
      ) : null}

      {/* Quick Action Bar */}
      <div className="flex flex-wrap gap-2.5 no-print">
        {canModify ? (
          <>
            <Button type="button" variant="secondary" size="sm" onClick={() => setReschedOpen(true)}>
              <Calendar className="h-4 w-4" />
              {dict.clientPortal.reschedule}
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setGearOpen(true)}>
              <PackagePlus className="h-4 w-4" />
              {dict.clientPortal.addGear}
            </Button>
            <Button type="button" variant="danger" size="sm" onClick={handleCancel}>
              <XCircle className="h-4 w-4" />
              {dict.clientPortal.cancelBooking}
            </Button>
          </>
        ) : null}
        <Button type="button" variant="secondary" size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          {dict.clientPortal.downloadInvoice}
        </Button>
        {booking.status === "completed" ? (
          <a
            href="https://g.page/r/commerciallab-jakarta/review"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-sandstone bg-sandstone/25 px-4 py-1.5 text-xs font-medium text-charcoal hover:bg-sandstone/40"
          >
            <Star className="h-3.5 w-3.5" />
            {lang === "id" ? "Tulis Ulasan Google" : "Leave Google Review"}
          </a>
        ) : null}
      </div>

      {/* Shot List & Brief Builder */}
      <Card surface="linen" className="space-y-4">
        <div>
          <h2 className="font-serif text-2xl font-medium text-charcoal">
            {dict.clientPortal.shotListTitle}
          </h2>
          <p className="text-xs text-umber mt-1">
            {lang === "id"
              ? "Tersinkronisasi langsung dengan Portal Staf agar kru dapat menyiapkan lampu dan alat sebelum Anda tiba."
              : "Synced directly to our Staff Portal so crew can pre light and stage gear before arrival."}
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="client-brief" className="block text-xs font-semibold uppercase tracking-wider text-umber">
            {dict.booking.brief}
          </label>
          <textarea
            id="client-brief"
            rows={3}
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            className="w-full rounded-xl border border-mist bg-ivory px-3.5 py-2.5 text-charcoal"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={savingShot}
            onClick={() => saveBriefAndShots(shotList)}
          >
            {savingShot ? dict.common.saving : dict.common.save}
          </Button>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-mist">
          {shotList.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-mist bg-ivory px-4 py-3 flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-charcoal">
                  {idx + 1}. {item.title}
                </p>
                {item.notes ? <p className="text-xs text-umber mt-0.5">{item.notes}</p> : null}
              </div>
              <button
                type="button"
                onClick={() => removeShot(item.id)}
                aria-label="Remove shot"
                className="text-umber hover:text-brick p-1 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
            <input
              type="text"
              placeholder={lang === "id" ? "Judul bidikan (misal: Foto hero kemasan)" : "Shot title (e.g. Hero bottle shot)"}
              value={newShotTitle}
              onChange={(e) => setNewShotTitle(e.target.value)}
              className="rounded-xl border border-mist bg-ivory px-3.5 py-2 text-charcoal"
            />
            <input
              type="text"
              placeholder={lang === "id" ? "Catatan lensa / properti" : "Lens / prop notes"}
              value={newShotNotes}
              onChange={(e) => setNewShotNotes(e.target.value)}
              className="rounded-xl border border-mist bg-ivory px-3.5 py-2 text-charcoal"
            />
            <Button type="button" variant="primary" size="sm" onClick={addShot}>
              <Plus className="h-4 w-4" />
              {dict.clientPortal.addShot}
            </Button>
          </div>
        </div>
      </Card>

      {/* Reschedule Modal */}
      <ModalSheet open={reschedOpen} onClose={() => setReschedOpen(false)} title={dict.clientPortal.reschedule}>
        <div className="space-y-4">
          <p className="text-xs text-umber">
            {lang === "id"
              ? "Jadwal ulang gratis 1 kali bila diajukan lebih dari 48 jam sebelum sesi."
              : "Free once if requested more than 48 hours ahead; Rp 100.000 fee afterwards."}
          </p>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
              {dict.booking.selectDate}
            </label>
            <input
              type="date"
              min={getJakartaDateKey()}
              value={reschedDate}
              onChange={(e) => setReschedDate(e.target.value)}
              className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
              {dict.home.quickBookStart} ({duration} {dict.common.hours})
            </label>
            <select
              value={reschedStart}
              onChange={(e) => setReschedStart(Number(e.target.value))}
              className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5"
            >
              {Array.from({ length: 16 - duration }).map((_, idx) => {
                const h = 7 + idx;
                return (
                  <option key={h} value={h}>
                    {String(h).padStart(2, "0")}.00 to {String(h + duration).padStart(2, "0")}.00 WIB
                  </option>
                );
              })}
            </select>
          </div>
          <Button type="button" variant="primary" fullWidth onClick={handleReschedule}>
            {dict.common.confirm}
          </Button>
        </div>
      </ModalSheet>

      {/* Add Gear Modal */}
      <ModalSheet open={gearOpen} onClose={() => setGearOpen(false)} title={dict.clientPortal.addGear}>
        <div className="space-y-4">
          <select
            value={selectedGearId}
            onChange={(e) => setSelectedGearId(e.target.value)}
            className="w-full rounded-xl border border-mist bg-ivory px-4 py-3"
          >
            {gearCatalog.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({formatIDR(g.sessionRate)})
              </option>
            ))}
          </select>
          <Button type="button" variant="primary" fullWidth onClick={handleAddGear}>
            {dict.common.addToBooking}
          </Button>
        </div>
      </ModalSheet>
    </div>
  );
}

