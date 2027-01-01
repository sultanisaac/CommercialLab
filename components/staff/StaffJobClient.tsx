"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Booking } from "@/lib/types";
import type { Dictionary, Locale } from "@/lib/i18n";

export function StaffJobClient({
  lang,
  dict,
  booking: initialBooking,
}: {
  lang: Locale;
  dict: Dictionary;
  booking: Booking;
}) {
  const [prep, setPrep] = useState(initialBooking.prepChecklist || []);
  const [notes, setNotes] = useState(initialBooking.staffNotes || "");
  const [saved, setSaved] = useState("");

  const togglePrep = async (id: string) => {
    const next = prep.map((p) => (p.id === id ? { ...p, done: !p.done } : p));
    setPrep(next);
    await fetch(`/api/bookings/${initialBooking.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "updatePrep", prepChecklist: next }),
    });
  };

  const saveNotes = async () => {
    setSaved("");
    const res = await fetch(`/api/bookings/${initialBooking.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "staffNotes", staffNotes: notes }),
    });
    if (res.ok) setSaved(dict.common.saved);
  };

  return (
    <div className="space-y-6">
      <Card surface="linen" className="space-y-3">
        <h2 className="font-serif text-2xl font-medium text-charcoal">
          {lang === "id" ? "Daftar Persiapan Studio" : "Studio Prep Checklist"}
        </h2>
        <div className="space-y-2">
          {prep.map((item) => (
            <label
              key={item.id}
              className="flex items-center gap-3 rounded-xl border border-mist bg-ivory px-4 py-3 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => togglePrep(item.id)}
                className="h-5 w-5 accent-charcoal"
              />
              <span className={`text-sm ${item.done ? "line-through text-umber" : "text-charcoal"}`}>
                {item.label}
              </span>
            </label>
          ))}
        </div>
      </Card>

      <Card surface="ivory" className="space-y-3">
        <h2 className="font-serif text-2xl font-medium text-charcoal">
          {lang === "id" ? "Catatan Internal Staf" : "Internal Staff Notes"}
        </h2>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full rounded-xl border border-mist bg-linen px-4 py-3"
        />
        <div className="flex items-center gap-3">
          <Button type="button" variant="primary" size="sm" onClick={saveNotes}>
            {dict.common.save}
          </Button>
          {saved ? <span className="text-xs text-olive">{saved}</span> : null}
        </div>
      </Card>
    </div>
  );
}

