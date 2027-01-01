"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { QrCode, Play, Square, Clock, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  formatDate,
  formatIDR,
  formatTimeRange,
  pickLocalized,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";
import type { Booking } from "@/lib/types";

export function StaffCheckInClient({
  lang,
  dict,
  initialBookings,
}: {
  lang: Locale;
  dict: Dictionary;
  initialBookings: Booking[];
}) {
  const searchParams = useSearchParams();
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [codeInput, setCodeInput] = useState(searchParams.get("code") || "");
  const [selected, setSelected] = useState<Booking | null>(() => {
    const code = searchParams.get("code");
    return code
      ? initialBookings.find((b) => b.code.toUpperCase() === code.toUpperCase()) || null
      : initialBookings[0] || null;
  });
  const [overtimeMin, setOvertimeMin] = useState(30);
  const [feedback, setFeedback] = useState("");
  const [overtimePayUrl, setOvertimePayUrl] = useState("");
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const lookupCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().replace(/^COMMERCIALLAB:/i, "").toUpperCase();
    const match = bookings.find((b) => b.code.toUpperCase() === cleaned);
    if (!match) {
      setFeedback(lang === "id" ? "Kode booking tidak ditemukan." : "Booking code not found.");
      return;
    }
    setSelected(match);
    setFeedback("");
    setOvertimePayUrl("");
  };

  const runAction = async (action: "checkIn" | "checkOut" | "logOvertime") => {
    if (!selected) return;
    setFeedback("");
    const res = await fetch(`/api/bookings/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        overtimeMinutes: action === "logOvertime" ? overtimeMin : undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Failed.");
      return;
    }
    setSelected(data.booking);
    setBookings((prev) => prev.map((b) => (b.id === data.booking.id ? data.booking : b)));
    if (action === "logOvertime" && data.overtimeInvoice) {
      setOvertimePayUrl(data.overtimeInvoice.invoiceUrl);
      setFeedback(
        `${lang === "id" ? "Lembur tercatat:" : "Overtime logged:"} ${overtimeMin} min (${formatIDR(
          data.overtimeInvoice.amount
        )})`
      );
    } else {
      setFeedback(dict.common.saved);
    }
  };

  const elapsedSeconds =
    selected?.checkedInAt && selected.status === "checkedIn"
      ? Math.max(0, Math.floor((nowMs - new Date(selected.checkedInAt).getTime()) / 1000))
      : 0;
  const hh = String(Math.floor(elapsedSeconds / 3600)).padStart(2, "0");
  const mm = String(Math.floor((elapsedSeconds % 3600) / 60)).padStart(2, "0");
  const ss = String(elapsedSeconds % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow text-umber">{dict.staffPortal.title}</p>
        <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.staffPortal.nav.checkin}</h1>
      </div>

      <Card surface="linen">
        <form onSubmit={lookupCode} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <QrCode className="h-4 w-4 text-umber absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder={`${dict.staffPortal.scanOrType} (CL-2701, CL-2703...)`}
              className="w-full rounded-xl border border-mist bg-ivory pl-10 pr-4 py-2.5 text-charcoal uppercase"
            />
          </div>
          <Button type="submit" variant="primary">
            {dict.common.search}
          </Button>
        </form>
      </Card>

      {feedback ? (
        <div className="rounded-xl border border-olive/35 bg-olive/10 px-4 py-3 text-sm text-olive flex flex-wrap items-center justify-between gap-2">
          <span>{feedback}</span>
          {overtimePayUrl ? (
            <a
              href={overtimePayUrl}
              className="inline-flex items-center gap-1 underline font-semibold text-charcoal"
            >
              Xendit Link <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      ) : null}

      {selected ? (
        <Card surface="ivory" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge tone="dark">{selected.code}</Badge>
                <Badge tone={getStatusTone(selected.status)}>
                  {dict.common.status[selected.status as keyof typeof dict.common.status] || selected.status}
                </Badge>
              </div>
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {pickLocalized(selected.studioName, lang)} · {selected.clientName}
              </h2>
              <p className="text-xs text-umber">
                {formatDate(selected.date, lang)} · {formatTimeRange(selected.startHour, selected.endHour, lang)}
              </p>
            </div>

            {selected.status === "checkedIn" ? (
              <div className="rounded-2xl bg-charcoal text-linen px-5 py-3 text-center">
                <p className="text-[10px] uppercase tracking-widest text-sandstone">Session Timer</p>
                <p className="font-mono text-2xl font-semibold">
                  {hh}:{mm}:{ss}
                </p>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-3 pt-2 border-t border-mist">
            <Button
              type="button"
              variant="primary"
              disabled={selected.status === "checkedIn" || selected.status === "completed"}
              onClick={() => runAction("checkIn")}
            >
              <Play className="h-4 w-4" />
              {dict.staffPortal.startSession}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={selected.status !== "checkedIn"}
              onClick={() => runAction("checkOut")}
            >
              <Square className="h-4 w-4" />
              {dict.staffPortal.endSession}
            </Button>
          </div>

          {/* Overtime Logger */}
          <div className="rounded-xl border border-mist bg-linen p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-umber flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {dict.staffPortal.logOvertime} (1.25x)
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={overtimeMin}
                onChange={(e) => setOvertimeMin(Number(e.target.value))}
                className="rounded-xl border border-mist bg-ivory px-3.5 py-2"
              >
                <option value={30}>30 min</option>
                <option value={60}>60 min</option>
                <option value={90}>90 min</option>
                <option value={120}>120 min</option>
              </select>
              <Button type="button" variant="danger" size="sm" onClick={() => runAction("logOvertime")}>
                {lang === "id" ? "Buat Tautan Lembur Xendit" : "Generate Overtime Xendit Link"}
              </Button>
            </div>
            {selected.overtimeMinutes > 0 ? (
              <p className="text-xs text-brick font-medium">
                Logged overtime: {selected.overtimeMinutes} min ({formatIDR(selected.overtimeCharge)})
              </p>
            ) : null}
          </div>
        </Card>
      ) : null}

      {/* Quick Select Recent Bookings */}
      <div className="space-y-2">
        <p className="eyebrow text-umber">{dict.staffPortal.checkinQueue}</p>
        <div className="flex flex-wrap gap-2">
          {bookings.slice(0, 8).map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setSelected(b);
                setCodeInput(b.code);
                setFeedback("");
              }}
              className={`rounded-full border px-3.5 py-2 text-xs font-medium cursor-pointer ${
                selected?.id === b.id
                  ? "border-charcoal bg-charcoal text-linen"
                  : "border-mist bg-linen text-charcoal hover:border-sandstone"
              }`}
            >
              {b.code} · {b.clientName}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

