"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Ban,
  Unlock,
  CalendarDays,
  LayoutGrid,
  Search,
  Clock,
  Users,
  Phone,
  Mail,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { MonthCalendar, type CalendarDayMeta } from "@/components/ui/MonthCalendar";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import {
  formatDate,
  formatHour,
  formatIDR,
  formatTimeRange,
  getJakartaDateKey,
  pickLocalized,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";
import type { Booking, BookingStatus, Studio } from "@/lib/types";
import type { HourSlotAvailability } from "@/lib/booking";

export function AdminCalendarClient({
  lang,
  dict,
  studios,
  initialBookings,
}: {
  lang: Locale;
  dict: Dictionary;
  studios: Studio[];
  initialBookings: Booking[];
}) {
  const todayKey = useMemo(() => getJakartaDateKey(), []);
  const todayYear = Number(todayKey.slice(0, 4));

  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [viewMode, setViewMode] = useState<"month" | "day">("month");
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonth, setViewMonth] = useState(() => Math.max(0, Number(todayKey.slice(5, 7)) - 1));

  // Filters
  const [studioFilter, setStudioFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Selected booking modal
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);

  // Day hourly studio matrix state
  const [matrix, setMatrix] = useState<Record<string, HourSlotAvailability[]>>({});
  const [loadingMatrix, setLoadingMatrix] = useState(false);
  const [dragSelection, setDragSelection] = useState<{ studioSlug: string; hours: number[] } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [message, setMessage] = useState("");

  const hours = Array.from({ length: 16 }).map((_, i) => 7 + i);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (studioFilter !== "all" && b.studioSlug !== studioFilter) return false;
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (q) {
        const hay = `${b.code} ${b.clientName} ${b.clientEmail} ${b.company || ""} ${b.shootType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, studioFilter, statusFilter, searchQuery]);

  const dayMeta = useMemo(() => {
    const map: Record<string, CalendarDayMeta> = {};
    for (const b of filteredBookings) {
      if (!map[b.date]) {
        map[b.date] = { count: 0, labels: [] };
      }
      map[b.date].count = (map[b.date].count ?? 0) + 1;
      const tone: "charcoal" | "olive" | "rose" | "navy" | "brick" =
        b.status === "confirmed" || b.status === "completed"
          ? "olive"
          : b.status === "checkedIn"
          ? "navy"
          : b.status === "pending"
          ? "rose"
          : b.status === "cancelled" || b.status === "expired"
          ? "brick"
          : "charcoal";
      map[b.date].labels?.push({
        id: b.id,
        text: `${formatHour(b.startHour, lang)} ${b.code} ${b.clientName.split(" ")[0]}`,
        tone,
      });
    }
    return map;
  }, [filteredBookings, lang]);

  const selectedDayBookings = useMemo(
    () =>
      filteredBookings
        .filter((b) => b.date === selectedDate)
        .sort((a, b) => a.startHour - b.startHour),
    [filteredBookings, selectedDate]
  );

  // Rolling 30 day upcoming list summary
  const next30BookingsCount = useMemo(() => {
    const limit = getJakartaDateKey(new Date(Date.now() + 30 * 86400000));
    return filteredBookings.filter((b) => b.date >= todayKey && b.date <= limit).length;
  }, [filteredBookings, todayKey]);

  const visibleStudios = useMemo(
    () => (studioFilter === "all" ? studios : studios.filter((s) => s.slug === studioFilter)),
    [studios, studioFilter]
  );

  const loadDayMatrix = useCallback(async () => {
    if (viewMode !== "day") return;
    setLoadingMatrix(true);
    try {
      const results = await Promise.all(
        studios.map(async (st) => {
          const res = await fetch(
            `/api/availability?studio=${encodeURIComponent(st.slug)}&date=${encodeURIComponent(selectedDate)}`,
            { cache: "no-store" }
          );
          const data = res.ok ? await res.json() : { slots: [] };
          return [st.slug, data.slots || []] as const;
        })
      );
      setMatrix(Object.fromEntries(results));
    } finally {
      setLoadingMatrix(false);
    }
  }, [studios, selectedDate, viewMode]);

  useEffect(() => {
    loadDayMatrix();
  }, [loadDayMatrix]);

  useEffect(() => {
    const up = () => setIsDragging(false);
    window.addEventListener("mouseup", up);
    return () => window.removeEventListener("mouseup", up);
  }, []);

  const shiftSelectedDate = (deltaDays: number) => {
    const base = new Date(`${selectedDate}T12:00:00+07:00`);
    const next = getJakartaDateKey(new Date(base.getTime() + deltaDays * 86400000));
    setSelectedDate(next);
    setViewYear(Number(next.slice(0, 4)));
    setViewMonth(Math.max(0, Number(next.slice(5, 7)) - 1));
    setDragSelection(null);
  };

  const toggleCell = (studioSlug: string, hour: number) => {
    setDragSelection((prev) => {
      if (!prev || prev.studioSlug !== studioSlug) {
        return { studioSlug, hours: [hour] };
      }
      if (prev.hours.includes(hour)) {
        return { studioSlug, hours: prev.hours.filter((h) => h !== hour) };
      }
      return { studioSlug, hours: [...prev.hours, hour].sort((a, b) => a - b) };
    });
  };

  const applyBlock = async (mode: "block" | "unblock") => {
    if (!dragSelection || dragSelection.hours.length === 0) return;
    setMessage("");
    const res = await fetch("/api/admin/calendar/block", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studioSlug: dragSelection.studioSlug,
        date: selectedDate,
        hours: dragSelection.hours,
        mode,
        reason: "maintenance",
      }),
    });
    if (res.ok) {
      setMessage(
        mode === "block"
          ? lang === "id"
            ? "Slot berhasil diblokir untuk perawatan."
            : "Selected slots blocked for maintenance."
          : lang === "id"
          ? "Blokir slot dibuka kembali."
          : "Maintenance block cleared."
      );
      setDragSelection(null);
      loadDayMatrix();
    }
  };

  const updateBookingStatus = async (bookingId: string, status: BookingStatus) => {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "adminStatus", status }),
    });
    if (res.ok) {
      const data = await res.json();
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? data.booking : b)));
      setActiveBooking(data.booking);
      setMessage(dict.common.saved);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & View Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-umber">{dict.adminPortal.title}</p>
          <h1 className="heading-lg mt-1 font-medium text-charcoal">
            {dict.adminPortal.nav.calendar}
          </h1>
          <p className="text-xs text-umber mt-1">
            {lang === "id"
              ? `${next30BookingsCount} jadwal dalam 30 hari ke depan. Klik booking mana pun untuk melihat detail lengkap.`
              : `${next30BookingsCount} scheduled sessions in the next 30 days. Click any booking to view full details.`}
          </p>
        </div>

        <div className="inline-flex rounded-full border border-mist bg-linen p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("month")}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === "month" ? "bg-charcoal text-linen" : "text-umber hover:text-charcoal"
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            {lang === "id" ? "Kalender 30 Hari" : "30 Day Calendar"}
          </button>
          <button
            type="button"
            onClick={() => setViewMode("day")}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              viewMode === "day" ? "bg-charcoal text-linen" : "text-umber hover:text-charcoal"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            {lang === "id" ? "Matriks Jam & Blokir" : "Hourly Matrix & Block"}
          </button>
        </div>
      </div>

      {/* Filters & Quick Jump Bar */}
      <Card surface="linen" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="h-4 w-4 text-umber absolute left-3 top-3" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={lang === "id" ? "Cari klien atau kode..." : "Search client or code..."}
            className="w-full rounded-xl border border-mist bg-ivory pl-9 pr-3 py-2 text-sm text-charcoal"
          />
        </div>

        <select
          aria-label="Filter by studio"
          value={studioFilter}
          onChange={(e) => setStudioFilter(e.target.value)}
          className="rounded-xl border border-mist bg-ivory px-3 py-2 text-sm text-charcoal"
        >
          <option value="all">{dict.common.all} {dict.nav.studios}</option>
          {studios.map((s) => (
            <option key={s.slug} value={s.slug}>
              {pickLocalized(s.name, lang)}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-mist bg-ivory px-3 py-2 text-sm text-charcoal"
        >
          <option value="all">{dict.common.all} Status</option>
          <option value="confirmed">{dict.common.status.confirmed}</option>
          <option value="checkedIn">{dict.common.status.checkedIn}</option>
          <option value="pending">{dict.common.status.pending}</option>
          <option value="completed">{dict.common.status.completed}</option>
          <option value="cancelled">{dict.common.status.cancelled}</option>
        </select>

        <input
          type="date"
          aria-label={lang === "id" ? "Loncat ke tanggal" : "Jump to date"}
          value={selectedDate}
          onChange={(e) => {
            if (!e.target.value) return;
            setSelectedDate(e.target.value);
            setViewYear(Number(e.target.value.slice(0, 4)));
            setViewMonth(Math.max(0, Number(e.target.value.slice(5, 7)) - 1));
          }}
          className="rounded-xl border border-mist bg-ivory px-3 py-2 text-sm text-charcoal"
        />
      </Card>

      {message ? (
        <div className="rounded-xl border border-olive/35 bg-olive/10 px-4 py-2.5 text-xs text-olive">
          {message}
        </div>
      ) : null}

      {/* VIEW 1: 30 DAY / MONTHLY MASTER CALENDAR */}
      {viewMode === "month" ? (
        <div className="space-y-6">
          <Card surface="linen">
            <MonthCalendar
              lang={lang}
              selectedDate={selectedDate}
              viewYear={viewYear}
              viewMonth={viewMonth}
              minYear={todayYear - 1}
              maxYear={todayYear + 3}
              dayMeta={dayMeta}
              onSelectDate={(dateKey) => setSelectedDate(dateKey)}
              onChangeMonth={(y, m) => {
                setViewYear(y);
                setViewMonth(m);
              }}
              onClickDayLabel={(bookingId) => {
                const found = bookings.find((b) => b.id === bookingId);
                if (found) setActiveBooking(found);
              }}
            />
          </Card>

          {/* Selected Date Sessions Panel */}
          <Card surface="ivory" className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-mist pb-3">
              <div>
                <p className="eyebrow text-umber">
                  {lang === "id" ? "JADWAL TANGGAL TERPILIH" : "SELECTED DATE SCHEDULE"}
                </p>
                <h2 className="font-serif text-2xl font-medium text-charcoal">
                  {formatDate(selectedDate, lang)} ({selectedDayBookings.length})
                </h2>
              </div>
              <Button type="button" variant="secondary" size="sm" onClick={() => setViewMode("day")}>
                <LayoutGrid className="h-3.5 w-3.5" />
                {lang === "id" ? "Buka Matriks Jam / Blokir" : "Open Hourly Grid / Block"}
              </Button>
            </div>

            {selectedDayBookings.length === 0 ? (
              <p className="text-sm text-umber py-4">
                {lang === "id"
                  ? "Belum ada sesi terbooking pada tanggal ini sesuai filter."
                  : "No bookings scheduled on this date matching your current filters."}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {selectedDayBookings.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setActiveBooking(b)}
                    className="text-left rounded-xl border border-mist bg-linen p-4 hover:border-charcoal transition-colors space-y-2 cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Badge tone="dark">{b.code}</Badge>
                        <Badge tone={getStatusTone(b.status)}>
                          {dict.common.status[b.status as keyof typeof dict.common.status] || b.status}
                        </Badge>
                      </div>
                      <span className="text-xs font-semibold text-charcoal">
                        {formatTimeRange(b.startHour, b.endHour, lang)}
                      </span>
                    </div>
                    <p className="font-serif text-xl font-medium text-charcoal">
                      {pickLocalized(b.studioName, lang)}
                    </p>
                    <p className="text-xs text-umber">
                      {b.clientName}
                      {b.company ? ` (${b.company})` : ""} · {formatIDR(b.pricing.total)}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>
      ) : null}

      {/* VIEW 2: DAY HOURLY STUDIO MATRIX (Clickable bookings + drag to block) */}
      {viewMode === "day" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => shiftSelectedDate(-1)}
                aria-label="Previous day"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-mist bg-linen text-charcoal hover:bg-bone cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-serif text-xl font-medium text-charcoal">
                {formatDate(selectedDate, lang)}
              </span>
              <button
                type="button"
                onClick={() => shiftSelectedDate(1)}
                aria-label="Next day"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-mist bg-linen text-charcoal hover:bg-bone cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-umber">
              {lang === "id"
                ? "Klik sel BK untuk info booking, atau seret sel kosong untuk blokir perawatan."
                : "Click any BK cell to inspect booking info, or drag open cells to block maintenance."}
            </p>
          </div>

          {dragSelection && dragSelection.hours.length > 0 ? (
            <Card surface="charcoal" className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-linen">
                <strong>{dragSelection.studioSlug}</strong>:{" "}
                {dragSelection.hours.map((h) => formatHour(h, lang)).join(", ")}
              </p>
              <div className="flex gap-2">
                <Button type="button" variant="sandstone" size="sm" onClick={() => applyBlock("block")}>
                  <Ban className="h-3.5 w-3.5" />
                  {dict.adminPortal.blockSlot}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => applyBlock("unblock")}
                  className="border-linen text-linen"
                >
                  <Unlock className="h-3.5 w-3.5" />
                  Unblock
                </Button>
              </div>
            </Card>
          ) : null}

          <p className="text-[11px] text-umber md:hidden">{dict.common.scrollHint} &rarr;</p>

          <div className="rounded-2xl border border-mist bg-linen overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-xs">
              <thead>
                <tr className="border-b border-mist bg-bone/80 text-umber">
                  <th className="p-3 text-left sticky left-0 bg-bone z-10 w-44">{dict.nav.studios}</th>
                  {hours.map((h) => (
                    <th key={h} className="p-2 text-center font-medium">
                      {formatHour(h, lang)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-mist">
                {visibleStudios.map((st) => {
                  const stSlots = matrix[st.slug] || [];
                  return (
                    <tr key={st.slug}>
                      <td className="p-3 font-medium text-charcoal sticky left-0 bg-linen z-10 border-r border-mist">
                        {pickLocalized(st.name, lang)}
                      </td>
                      {hours.map((h) => {
                        const slot = stSlots.find((s) => s.hour === h);
                        const state = slot?.state || "available";
                        const matchedBooking = bookings.find(
                          (b) =>
                            b.status !== "cancelled" &&
                            b.status !== "expired" &&
                            (b.id === slot?.refId?.replace(/^hold:/, "") ||
                              (b.studioSlug === st.slug &&
                                b.date === selectedDate &&
                                b.startHour <= h &&
                                b.endHour > h))
                        );

                        const selected =
                          dragSelection?.studioSlug === st.slug && dragSelection.hours.includes(h);

                        let cellClass = "bg-ivory hover:bg-sandstone/40";
                        if (selected) cellClass = "bg-sandstone ring-2 ring-charcoal";
                        else if (matchedBooking && matchedBooking.status === "pending")
                          cellClass = "bg-rose/45 text-charcoal hover:bg-rose/60 font-semibold";
                        else if (matchedBooking)
                          cellClass = "bg-olive/25 text-charcoal hover:bg-olive/40 font-semibold";
                        else if (state === "booked") cellClass = "bg-olive/25 text-charcoal hover:bg-olive/40 font-semibold";
                        else if (state === "held") cellClass = "bg-rose/45 text-charcoal hover:bg-rose/60 font-semibold";
                        else if (state === "blocked") cellClass = "bg-maintenance-stripe text-umber";
                        else if (state === "past") cellClass = "bg-bone/60 text-taupe";

                        return (
                          <td key={h} className="p-1 text-center">
                            <button
                              type="button"
                              disabled={loadingMatrix}
                              onClick={() => {
                                if (matchedBooking) {
                                  setActiveBooking(matchedBooking);
                                }
                              }}
                              onMouseDown={() => {
                                if (matchedBooking) return;
                                setIsDragging(true);
                                toggleCell(st.slug, h);
                              }}
                              onMouseEnter={() => {
                                if (isDragging && !matchedBooking && dragSelection?.studioSlug === st.slug) {
                                  if (!dragSelection.hours.includes(h)) {
                                    setDragSelection({
                                      studioSlug: st.slug,
                                      hours: [...dragSelection.hours, h].sort((a, b) => a - b),
                                    });
                                  }
                                }
                              }}
                              className={`h-10 w-full rounded-lg border border-mist/60 text-[10px] font-medium transition-colors cursor-pointer ${cellClass}`}
                              title={
                                matchedBooking
                                  ? `${matchedBooking.code} · ${matchedBooking.clientName}`
                                  : `${st.slug} ${formatHour(h, lang)} (${state})`
                              }
                            >
                              {matchedBooking
                                ? matchedBooking.code.replace("CL-", "")
                                : state === "booked"
                                ? "BK"
                                : state === "blocked"
                                ? "MNT"
                                : state === "held"
                                ? "HLD"
                                : ""}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* Clickable Booking Detail Modal */}
      <ModalSheet
        open={Boolean(activeBooking)}
        onClose={() => setActiveBooking(null)}
        title={activeBooking ? `${activeBooking.code} · ${pickLocalized(activeBooking.studioName, lang)}` : ""}
      >
        {activeBooking ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="dark">{activeBooking.code}</Badge>
              <Badge tone={getStatusTone(activeBooking.status)}>
                {dict.common.status[activeBooking.status as keyof typeof dict.common.status] || activeBooking.status}
              </Badge>
              <Badge tone={getStatusTone(activeBooking.paymentStatus)}>
                {activeBooking.paymentStatus}
              </Badge>
            </div>

            <div className="rounded-xl border border-mist bg-linen p-4 space-y-2 text-sm">
              <div className="flex items-center gap-2 text-charcoal font-medium">
                <Clock className="h-4 w-4 text-sandstone shrink-0" />
                <span>
                  {formatDate(activeBooking.date, lang)} ·{" "}
                  {formatTimeRange(activeBooking.startHour, activeBooking.endHour, lang)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-umber">
                <Users className="h-4 w-4 text-sandstone shrink-0" />
                <span>
                  {activeBooking.clientName}
                  {activeBooking.company ? ` (${activeBooking.company})` : ""} · {activeBooking.guests}{" "}
                  {dict.common.people}
                </span>
              </div>
              <div className="flex items-center gap-2 text-umber">
                <Phone className="h-4 w-4 text-sandstone shrink-0" />
                <span>{activeBooking.clientPhone}</span>
              </div>
              <div className="flex items-center gap-2 text-umber">
                <Mail className="h-4 w-4 text-sandstone shrink-0" />
                <span>{activeBooking.clientEmail}</span>
              </div>
            </div>

            <div className="space-y-1.5 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-umber">
                {activeBooking.shootType}
              </p>
              <p className="text-charcoal leading-relaxed">
                {activeBooking.brief || dict.common.noData}
              </p>
            </div>

            {activeBooking.gearItems.length > 0 || activeBooking.crewItems.length > 0 ? (
              <div className="rounded-xl border border-mist bg-ivory p-4 space-y-2 text-xs">
                <p className="font-semibold uppercase tracking-wider text-umber">
                  {lang === "id" ? "Alat & Kru" : "Gear & Crew"}
                </p>
                {activeBooking.gearItems.map((g) => (
                  <div key={g.gearId} className="flex justify-between">
                    <span>{g.name} x{g.quantity}</span>
                    <span className="font-medium">{formatIDR(g.subtotal)}</span>
                  </div>
                ))}
                {activeBooking.crewItems.map((c) => (
                  <div key={c.serviceId} className="flex justify-between">
                    <span>{pickLocalized(c.name, lang)} x{c.units}</span>
                    <span className="font-medium">{formatIDR(c.subtotal)}</span>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="flex items-baseline justify-between border-t border-mist pt-3">
              <span className="text-sm font-semibold text-charcoal">{dict.booking.totalLabel}</span>
              <span className="font-serif text-2xl font-semibold text-charcoal">
                {formatIDR(activeBooking.pricing.total)}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <select
                aria-label="Update booking status"
                value={activeBooking.status}
                onChange={(e) => updateBookingStatus(activeBooking.id, e.target.value as BookingStatus)}
                className="rounded-full border border-mist bg-linen px-4 py-2.5 text-xs font-medium text-charcoal"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="checkedIn">Checked In</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="refunded">Refunded</option>
              </select>

              <LocalizedLink
                href={`/admin/bookings/${activeBooking.id}`}
                lang={lang}
                className={getButtonClasses("primary", "md", true)}
              >
                {lang === "id" ? "Buka Halaman Detail Lengkap" : "Open Full Booking Page"}
                <ExternalLink className="h-4 w-4" />
              </LocalizedLink>
            </div>
          </div>
        ) : null}
      </ModalSheet>
    </div>
  );
}
