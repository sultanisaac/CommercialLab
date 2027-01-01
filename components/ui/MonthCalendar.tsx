"use client";

import React, { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getJakartaDateKey, type Locale } from "@/lib/i18n";

export interface CalendarDayMeta {
  count?: number;
  hasConfirmed?: boolean;
  hasPending?: boolean;
  hasBlocked?: boolean;
  labels?: { id: string; text: string; tone: "charcoal" | "olive" | "rose" | "navy" | "brick" }[];
}

interface MonthCalendarProps {
  lang: Locale;
  selectedDate: string; // YYYY-MM-DD
  viewYear: number;
  viewMonth: number; // 0 to 11
  minDate?: string; // YYYY-MM-DD
  maxDate?: string; // YYYY-MM-DD
  minYear?: number;
  maxYear?: number;
  dayMeta?: Record<string, CalendarDayMeta>;
  compact?: boolean;
  onSelectDate: (dateKey: string) => void;
  onChangeMonth: (year: number, month: number) => void;
  onClickDayLabel?: (bookingId: string, dateKey: string) => void;
}

const WEEKDAYS_ID = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const WEEKDAYS_EN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const MONTHS_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function toDateKey(year: number, monthZeroBased: number, day: number): string {
  return `${year}-${pad2(monthZeroBased + 1)}-${pad2(day)}`;
}

export function MonthCalendar({
  lang,
  selectedDate,
  viewYear,
  viewMonth,
  minDate,
  maxDate,
  minYear,
  maxYear,
  dayMeta,
  compact = false,
  onSelectDate,
  onChangeMonth,
  onClickDayLabel,
}: MonthCalendarProps) {
  const todayKey = useMemo(() => getJakartaDateKey(), []);
  const todayYear = Number(todayKey.slice(0, 4));
  const todayMonth = Number(todayKey.slice(5, 7)) - 1;

  const yearStart = minYear ?? todayYear;
  const yearEnd = maxYear ?? todayYear + 3;
  const years = useMemo(() => {
    const arr: number[] = [];
    for (let y = yearStart; y <= yearEnd; y++) arr.push(y);
    return arr;
  }, [yearStart, yearEnd]);

  const months = lang === "id" ? MONTHS_ID : MONTHS_EN;
  const weekdays = lang === "id" ? WEEKDAYS_ID : WEEKDAYS_EN;

  const cells = useMemo(() => {
    const firstDayOfMonth = new Date(Date.UTC(viewYear, viewMonth, 1));
    // Monday = 0 ... Sunday = 6
    const jsDay = firstDayOfMonth.getUTCDay();
    const leadingBlanks = (jsDay + 6) % 7;
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();

    const result: ({ dateKey: string; day: number; isWeekend: boolean } | null)[] = [];
    for (let i = 0; i < leadingBlanks; i++) result.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const col = (leadingBlanks + d - 1) % 7;
      result.push({
        dateKey: toDateKey(viewYear, viewMonth, d),
        day: d,
        isWeekend: col === 5 || col === 6,
      });
    }
    return result;
  }, [viewYear, viewMonth]);

  const canGoPrev = viewYear > yearStart || (viewYear === yearStart && viewMonth > 0);
  const canGoNext = viewYear < yearEnd || (viewYear === yearEnd && viewMonth < 11);

  const goPrev = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) onChangeMonth(viewYear - 1, 11);
    else onChangeMonth(viewYear, viewMonth - 1);
  };

  const goNext = () => {
    if (!canGoNext) return;
    if (viewMonth === 11) onChangeMonth(viewYear + 1, 0);
    else onChangeMonth(viewYear, viewMonth + 1);
  };

  const jumpToday = () => {
    onChangeMonth(todayYear, todayMonth);
    if (!minDate || todayKey >= minDate) {
      onSelectDate(todayKey);
    }
  };

  const chipTone = (tone: "charcoal" | "olive" | "rose" | "navy" | "brick") => {
    if (tone === "olive") return "bg-olive/20 text-charcoal border-olive/40";
    if (tone === "rose") return "bg-rose/40 text-charcoal border-rose";
    if (tone === "navy") return "bg-navy/15 text-navy border-navy/30";
    if (tone === "brick") return "bg-brick/15 text-brick border-brick/30";
    return "bg-charcoal text-linen border-charcoal";
  };

  return (
    <div className="space-y-3 min-w-0">
      {/* Calendar Navigation Bar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <select
            aria-label={lang === "id" ? "Pilih bulan" : "Select month"}
            value={viewMonth}
            onChange={(e) => onChangeMonth(viewYear, Number(e.target.value))}
            className="min-w-0 flex-1 sm:flex-initial sm:min-w-[140px] rounded-xl border border-mist bg-ivory px-3 py-2 text-sm font-medium text-charcoal"
          >
            {months.map((m, idx) => (
              <option key={m} value={idx}>
                {m}
              </option>
            ))}
          </select>

          <select
            aria-label={lang === "id" ? "Pilih tahun" : "Select year"}
            value={viewYear}
            onChange={(e) => onChangeMonth(Number(e.target.value), viewMonth)}
            className="w-24 shrink-0 rounded-xl border border-mist bg-ivory px-3 py-2 text-sm font-medium text-charcoal"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-end gap-1.5 shrink-0">
          <button
            type="button"
            onClick={jumpToday}
            className="min-h-[38px] rounded-full border border-mist bg-ivory px-3 py-1.5 text-xs font-medium text-charcoal hover:bg-bone cursor-pointer"
          >
            {lang === "id" ? "Hari Ini" : "Today"}
          </button>
          <button
            type="button"
            onClick={goPrev}
            disabled={!canGoPrev}
            aria-label={lang === "id" ? "Bulan sebelumnya" : "Previous month"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-mist bg-ivory text-charcoal hover:bg-bone disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={!canGoNext}
            aria-label={lang === "id" ? "Bulan berikutnya" : "Next month"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-mist bg-ivory text-charcoal hover:bg-bone disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Weekday Header */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {weekdays.map((wd, idx) => (
          <div
            key={wd}
            className={`py-1 text-[11px] font-semibold uppercase tracking-wider ${
              idx >= 5 ? "text-umber" : "text-umber/80"
            }`}
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`blank-${idx}`} className={compact ? "h-11" : "min-h-[56px] sm:min-h-[96px]"} />;
          }

          const isSelected = cell.dateKey === selectedDate;
          const isToday = cell.dateKey === todayKey;
          const isDisabled =
            Boolean(minDate && cell.dateKey < minDate) ||
            Boolean(maxDate && cell.dateKey > maxDate);
          const meta = dayMeta?.[cell.dateKey];
          const count = meta?.count ?? 0;

          if (compact) {
            return (
              <button
                key={cell.dateKey}
                type="button"
                disabled={isDisabled}
                aria-pressed={isSelected}
                onClick={() => onSelectDate(cell.dateKey)}
                className={`relative min-h-[44px] rounded-xl border text-xs sm:text-sm font-medium transition-colors flex flex-col items-center justify-center ${
                  isDisabled
                    ? "border-transparent bg-bone/40 text-taupe cursor-not-allowed"
                    : isSelected
                    ? "border-charcoal bg-charcoal text-linen cursor-pointer shadow-xs"
                    : isToday
                    ? "border-sandstone bg-sandstone/25 text-charcoal hover:border-charcoal cursor-pointer"
                    : cell.isWeekend
                    ? "border-mist bg-bone/50 text-charcoal hover:border-charcoal cursor-pointer"
                    : "border-mist bg-ivory text-charcoal hover:border-charcoal cursor-pointer"
                }`}
              >
                <span>{cell.day}</span>
                {count > 0 ? (
                  <span
                    className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                      isSelected ? "bg-sandstone" : "bg-olive"
                    }`}
                  />
                ) : null}
              </button>
            );
          }

          return (
            <div
              key={cell.dateKey}
              role="button"
              tabIndex={isDisabled ? -1 : 0}
              onClick={() => !isDisabled && onSelectDate(cell.dateKey)}
              onKeyDown={(e) => {
                if (!isDisabled && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  onSelectDate(cell.dateKey);
                }
              }}
              className={`min-h-[58px] sm:min-h-[104px] rounded-xl border p-1 sm:p-2 transition-colors flex flex-col gap-1 text-left min-w-0 ${
                isDisabled
                  ? "border-transparent bg-bone/40 text-taupe cursor-not-allowed"
                  : isSelected
                  ? "border-charcoal ring-2 ring-charcoal bg-ivory cursor-pointer"
                  : isToday
                  ? "border-sandstone bg-sandstone/15 hover:border-charcoal cursor-pointer"
                  : "border-mist bg-ivory hover:border-sandstone cursor-pointer"
              }`}
            >
              <div className="flex items-center justify-center sm:justify-between gap-1">
                <span
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    isSelected
                      ? "bg-charcoal text-linen"
                      : isToday
                      ? "bg-sandstone text-espresso"
                      : "text-charcoal"
                  }`}
                >
                  {cell.day}
                </span>
              </div>

              {/* Mobile dot & count summary below day number */}
              {count > 0 ? (
                <div className="flex flex-col items-center gap-0.5 sm:hidden pt-0.5">
                  <div className="flex justify-center gap-0.5">
                    {meta?.labels?.slice(0, 3).map((lbl) => (
                      <span
                        key={lbl.id}
                        className={`h-1.5 w-1.5 rounded-full ${
                          lbl.tone === "olive"
                            ? "bg-olive"
                            : lbl.tone === "rose"
                            ? "bg-rose"
                            : lbl.tone === "navy"
                            ? "bg-navy"
                            : lbl.tone === "brick"
                            ? "bg-brick"
                            : "bg-charcoal"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[9px] font-semibold text-umber leading-none">
                    {count}
                  </span>
                </div>
              ) : null}

              {/* Desktop clickable event pills */}
              <div className="hidden sm:flex flex-col gap-1 min-w-0">
                {meta?.labels?.slice(0, 3).map((lbl) => (
                  <button
                    key={lbl.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectDate(cell.dateKey);
                      onClickDayLabel?.(lbl.id, cell.dateKey);
                    }}
                    className={`w-full truncate rounded-md border px-1.5 py-0.5 text-left text-[10px] font-medium transition-opacity hover:opacity-80 cursor-pointer ${chipTone(
                      lbl.tone
                    )}`}
                    title={lbl.text}
                  >
                    {lbl.text}
                  </button>
                ))}
                {meta?.labels && meta.labels.length > 3 ? (
                  <span className="text-[10px] font-medium text-umber px-1">
                    +{meta.labels.length - 3} {lang === "id" ? "lainnya" : "more"}
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

