"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  Clock,
  Users,
  Phone,
  ClipboardCheck,
  QrCode,
  Camera,
  ListChecks,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { MonthCalendar, type CalendarDayMeta } from "@/components/ui/MonthCalendar";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";
import {
  formatDate,
  formatHour,
  formatTimeRange,
  getJakartaDateKey,
  pickLocalized,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";
import type { Booking, Studio } from "@/lib/types";

export function StaffScheduleCalendar({
  lang,
  dict,
  studios,
  bookings,
  showFilters = true,
}: {
  lang: Locale;
  dict: Dictionary;
  studios: Studio[];
  bookings: Booking[];
  showFilters?: boolean;
}) {
  const todayKey = useMemo(() => getJakartaDateKey(), []);
  const todayYear = Number(todayKey.slice(0, 4));

  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonth, setViewMonth] = useState(() => Math.max(0, Number(todayKey.slice(5, 7)) - 1));
  const [studioFilter, setStudioFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeJob, setActiveJob] = useState<Booking | null>(null);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (b.status === "cancelled" || b.status === "expired") {
        if (statusFilter !== b.status) return false;
      }
      if (studioFilter !== "all" && b.studioSlug !== studioFilter) return false;
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (q) {
        const hay = `${b.code} ${b.clientName} ${b.company || ""} ${b.shootType}`.toLowerCase();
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
        b.status === "checkedIn"
          ? "navy"
          : b.status === "confirmed" || b.status === "completed"
          ? "olive"
          : b.status === "pending"
          ? "rose"
          : "charcoal";
      map[b.date].labels?.push({
        id: b.id,
        text: `${formatHour(b.startHour, lang)} ${b.code} ${pickLocalized(b.studioName, lang).split(" ")[0]}`,
        tone,
      });
    }
    return map;
  }, [filteredBookings, lang]);

  const selectedDayJobs = useMemo(
    () =>
      filteredBookings
        .filter((b) => b.date === selectedDate)
        .sort((a, b) => a.startHour - b.startHour),
    [filteredBookings, selectedDate]
  );

  return (
    <div className="space-y-5">
      {showFilters ? (
        <Card surface="linen" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="h-4 w-4 text-umber absolute left-3 top-3" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === "id" ? "Cari kode atau klien..." : "Search code or client..."}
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
          </select>
        </Card>
      ) : null}

      <Card surface="linen">
        <MonthCalendar
          lang={lang}
          selectedDate={selectedDate}
          viewYear={viewYear}
          viewMonth={viewMonth}
          minYear={todayYear - 1}
          maxYear={todayYear + 3}
          dayMeta={dayMeta}
          onSelectDate={(d) => setSelectedDate(d)}
          onChangeMonth={(y, m) => {
            setViewYear(y);
            setViewMonth(m);
          }}
          onClickDayLabel={(bookingId) => {
            const found = bookings.find((b) => b.id === bookingId);
            if (found) setActiveJob(found);
          }}
        />
      </Card>

      {/* Selected Day Schedule Cards (every card clickable) */}
      <Card surface="ivory" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-mist pb-3">
          <div>
            <p className="eyebrow text-umber">
              {lang === "id" ? "JADWAL SESI TANGGAL INI" : "SESSIONS ON SELECTED DATE"}
            </p>
            <h2 className="font-serif text-2xl font-medium text-charcoal">
              {formatDate(selectedDate, lang)} ({selectedDayJobs.length})
            </h2>
          </div>
          <span className="text-xs text-umber">
            {lang === "id" ? "Ketuk sesi untuk melihat detail lengkap" : "Tap any session for full info"}
          </span>
        </div>

        {selectedDayJobs.length === 0 ? (
          <p className="text-sm text-umber py-3">
            {lang === "id"
              ? "Tidak ada sesi yang dijadwalkan pada tanggal ini."
              : "No sessions scheduled for this date."}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {selectedDayJobs.map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => setActiveJob(job)}
                className="text-left rounded-xl border border-mist bg-linen p-4 hover:border-charcoal transition-colors space-y-2 cursor-pointer"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Badge tone="dark">{job.code}</Badge>
                    <Badge tone={getStatusTone(job.status)}>
                      {dict.common.status[job.status as keyof typeof dict.common.status] || job.status}
                    </Badge>
                  </div>
                  <span className="text-xs font-semibold text-charcoal">
                    {formatTimeRange(job.startHour, job.endHour, lang)}
                  </span>
                </div>
                <p className="font-serif text-xl font-medium text-charcoal">
                  {pickLocalized(job.studioName, lang)} · {job.clientName}
                </p>
                <p className="text-xs text-umber line-clamp-2">{job.brief || job.shootType}</p>
                {job.gearItems.length > 0 ? (
                  <p className="text-[11px] font-medium text-navy truncate">
                    Gear: {job.gearItems.map((g) => `${g.name} x${g.quantity}`).join(", ")}
                  </p>
                ) : null}
              </button>
            ))}
          </div>
        )}
      </Card>

      {/* Clickable Staff Job Detail Modal */}
      <ModalSheet
        open={Boolean(activeJob)}
        onClose={() => setActiveJob(null)}
        title={activeJob ? `${activeJob.code} · ${pickLocalized(activeJob.studioName, lang)}` : ""}
      >
        {activeJob ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="dark">{activeJob.code}</Badge>
              <Badge tone={getStatusTone(activeJob.status)}>
                {dict.common.status[activeJob.status as keyof typeof dict.common.status] || activeJob.status}
              </Badge>
              {activeJob.packageName ? (
                <Badge tone="sandstone">{pickLocalized(activeJob.packageName, lang)}</Badge>
              ) : null}
            </div>

            <div className="rounded-xl border border-mist bg-linen p-4 space-y-2 text-sm">
              <div className="flex items-center gap-2 font-medium text-charcoal">
                <Clock className="h-4 w-4 text-sandstone shrink-0" />
                <span>
                  {formatDate(activeJob.date, lang)} ·{" "}
                  {formatTimeRange(activeJob.startHour, activeJob.endHour, lang)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-umber">
                <Users className="h-4 w-4 text-sandstone shrink-0" />
                <span>
                  {activeJob.clientName}
                  {activeJob.company ? ` (${activeJob.company})` : ""} · {activeJob.guests}{" "}
                  {dict.common.people}
                </span>
              </div>
              <div className="flex items-center gap-2 text-umber">
                <Phone className="h-4 w-4 text-sandstone shrink-0" />
                <span>{activeJob.clientPhone}</span>
              </div>
            </div>

            <div className="space-y-1.5 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-umber">
                {activeJob.shootType}
              </p>
              <p className="text-charcoal leading-relaxed">
                {activeJob.brief || dict.common.noData}
              </p>
            </div>

            {activeJob.gearItems.length > 0 ? (
              <div className="rounded-xl border border-mist bg-ivory p-4 space-y-2 text-xs">
                <p className="font-semibold uppercase tracking-wider text-umber flex items-center gap-1.5">
                  <Camera className="h-3.5 w-3.5" />
                  {lang === "id" ? "Daftar Peralatan" : "Assigned Gear"}
                </p>
                {activeJob.gearItems.map((g) => (
                  <div key={g.gearId} className="flex justify-between">
                    <span>{g.name}</span>
                    <Badge tone="neutral">x{g.quantity}</Badge>
                  </div>
                ))}
              </div>
            ) : null}

            {activeJob.shotList.length > 0 ? (
              <div className="rounded-xl border border-mist bg-ivory p-4 space-y-2 text-xs">
                <p className="font-semibold uppercase tracking-wider text-umber flex items-center gap-1.5">
                  <ListChecks className="h-3.5 w-3.5" />
                  {dict.clientPortal.shotListTitle} ({activeJob.shotList.length})
                </p>
                <ul className="space-y-1.5">
                  {activeJob.shotList.map((sl, idx) => (
                    <li key={sl.id} className="text-charcoal">
                      {idx + 1}. <strong>{sl.title}</strong>
                      {sl.notes ? ` (${sl.notes})` : ""}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <LocalizedLink
                href={`/staff/jobs/${activeJob.id}`}
                lang={lang}
                className={getButtonClasses("secondary", "md", true)}
              >
                <ClipboardCheck className="h-4 w-4" />
                {lang === "id" ? "Buka Tugas & Checklist" : "Open Job & Checklist"}
              </LocalizedLink>
              <LocalizedLink
                href={`/staff/checkin?code=${activeJob.code}`}
                lang={lang}
                className={getButtonClasses("primary", "md", true)}
              >
                <QrCode className="h-4 w-4" />
                {dict.staffPortal.nav.checkin}
              </LocalizedLink>
            </div>
          </div>
        ) : null}
      </ModalSheet>
    </div>
  );
}

