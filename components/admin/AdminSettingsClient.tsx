"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatDate, type Dictionary, type Locale } from "@/lib/i18n";
import type { AuditLogEntry, StudioSettings } from "@/lib/types";

export function AdminSettingsClient({
  lang,
  dict,
  initialSettings,
  auditLogs,
}: {
  lang: Locale;
  dict: Dictionary;
  initialSettings: StudioSettings;
  auditLogs: AuditLogEntry[];
}) {
  const [form, setForm] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) setSaved(dict.common.saved);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-umber">{dict.adminPortal.title}</p>
        <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.adminPortal.nav.settings}</h1>
      </div>

      <Card surface="linen">
        <form onSubmit={handleSave} className="space-y-4">
          {saved ? (
            <div className="rounded-xl border border-olive/35 bg-olive/10 px-4 py-2.5 text-xs text-olive">
              {saved}
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Open Hour (WIB)</label>
              <input
                type="number"
                min={0}
                max={12}
                value={form.openHour}
                onChange={(e) => setForm((f) => ({ ...f, openHour: Number(e.target.value) }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Close Hour (WIB)</label>
              <input
                type="number"
                min={18}
                max={24}
                value={form.closeHour}
                onChange={(e) => setForm((f) => ({ ...f, closeHour: Number(e.target.value) }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Buffer Minutes</label>
              <input
                type="number"
                min={0}
                max={120}
                value={form.bufferMinutes}
                onChange={(e) => setForm((f) => ({ ...f, bufferMinutes: Number(e.target.value) }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Slot Hold Minutes</label>
              <input
                type="number"
                min={5}
                max={60}
                value={form.holdMinutes}
                onChange={(e) => setForm((f) => ({ ...f, holdMinutes: Number(e.target.value) }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Tax / PPN (%)</label>
              <input
                type="number"
                min={0}
                max={30}
                value={form.taxRatePercent}
                onChange={(e) => setForm((f) => ({ ...f, taxRatePercent: Number(e.target.value) }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Gallery Retention (Days)</label>
              <input
                type="number"
                min={7}
                max={365}
                value={form.galleryRetentionDays}
                onChange={(e) => setForm((f) => ({ ...f, galleryRetentionDays: Number(e.target.value) }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">WhatsApp Number</label>
              <input
                type="text"
                value={form.whatsappNumber}
                onChange={(e) => setForm((f) => ({ ...f, whatsappNumber: e.target.value }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Reschedule Fee (IDR)</label>
              <input
                type="number"
                min={0}
                value={form.rescheduleFee}
                onChange={(e) => setForm((f) => ({ ...f, rescheduleFee: Number(e.target.value) }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? dict.common.saving : dict.common.save}
          </Button>
        </form>
      </Card>

      {/* Audit Log */}
      <Card surface="ivory" className="space-y-4">
        <h2 className="font-serif text-2xl font-medium text-charcoal">{dict.adminPortal.auditLog}</h2>
        <div className="space-y-2 text-xs">
          {auditLogs.map((log) => (
            <div key={log.id} className="rounded-xl border border-mist bg-linen p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-charcoal">{log.action}</span> · {log.summary}
              </div>
              <span className="text-umber shrink-0">
                {log.actorName} · {formatDate(log.createdAt, lang)}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

