"use client";

import React, { useState } from "react";
import { Edit2, Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { formatIDR, pickLocalized, type Dictionary, type Locale } from "@/lib/i18n";
import type { Studio } from "@/lib/types";

export function AdminStudiosClient({
  lang,
  dict,
  initialStudios,
}: {
  lang: Locale;
  dict: Dictionary;
  initialStudios: Studio[];
}) {
  const [studios, setStudios] = useState<Studio[]>(initialStudios);
  const [editing, setEditing] = useState<Partial<Studio> | null>(null);
  const [form, setForm] = useState({
    slug: "",
    nameId: "",
    nameEn: "",
    shortDescId: "",
    shortDescEn: "",
    dimensions: "",
    weekdayRate: 500000,
    weekendPeakRate: 600000,
    minHours: 2,
    maxPeople: 12,
    active: true,
  });
  const [saving, setSaving] = useState(false);

  const openEdit = (st?: Studio) => {
    if (st) {
      setEditing(st);
      setForm({
        slug: st.slug,
        nameId: st.name.id,
        nameEn: st.name.en,
        shortDescId: st.shortDesc.id,
        shortDescEn: st.shortDesc.en,
        dimensions: st.dimensions,
        weekdayRate: st.weekdayRate,
        weekendPeakRate: st.weekendPeakRate,
        minHours: st.minHours,
        maxPeople: st.maxPeople,
        active: st.active,
      });
    } else {
      setEditing({});
      setForm({
        slug: "",
        nameId: "",
        nameEn: "",
        shortDescId: "",
        shortDescEn: "",
        dimensions: "6 x 8 m",
        weekdayRate: 450000,
        weekendPeakRate: 550000,
        minHours: 2,
        maxPeople: 10,
        active: true,
      });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/studios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const data = await res.json();
        setStudios((prev) => {
          const exists = prev.some((s) => s.slug === data.studio.slug);
          return exists
            ? prev.map((s) => (s.slug === data.studio.slug ? data.studio : s))
            : [...prev, data.studio];
        });
        setEditing(null);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow text-umber">{dict.adminPortal.title}</p>
          <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.adminPortal.nav.studios}</h1>
        </div>
        <Button type="button" variant="primary" size="sm" onClick={() => openEdit()}>
          <Plus className="h-4 w-4" />
          {dict.common.create}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {studios.map((st) => (
          <Card key={st.slug} surface="linen" className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone={st.active ? "olive" : "brick"}>{st.active ? "Active" : "Hidden"}</Badge>
                  <span className="font-mono text-xs text-umber">{st.slug}</span>
                </div>
                <h2 className="font-serif text-2xl font-medium text-charcoal mt-1">
                  {pickLocalized(st.name, lang)}
                </h2>
              </div>
              <Button type="button" variant="secondary" size="sm" onClick={() => openEdit(st)}>
                <Edit2 className="h-3.5 w-3.5" />
                {dict.common.edit}
              </Button>
            </div>
            <p className="text-xs text-umber">
              {st.dimensions} · Max {st.maxPeople} · Min {st.minHours}h
            </p>
            <div className="grid grid-cols-2 gap-3 border-t border-mist pt-3 text-sm">
              <div>
                <p className="text-[11px] text-umber">{dict.common.weekday}</p>
                <p className="font-semibold">{formatIDR(st.weekdayRate)}</p>
              </div>
              <div>
                <p className="text-[11px] text-umber">{dict.common.weekendPeak}</p>
                <p className="font-semibold">{formatIDR(st.weekendPeakRate)}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <ModalSheet
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.slug ? `Edit ${editing.slug}` : "New Studio"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Slug</label>
              <input
                type="text"
                required
                disabled={Boolean(editing?.slug)}
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5 disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Dimensions</label>
              <input
                type="text"
                value={form.dimensions}
                onChange={(e) => setForm((f) => ({ ...f, dimensions: e.target.value }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Name (ID)</label>
              <input
                type="text"
                required
                value={form.nameId}
                onChange={(e) => setForm((f) => ({ ...f, nameId: e.target.value }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Name (EN)</label>
              <input
                type="text"
                required
                value={form.nameEn}
                onChange={(e) => setForm((f) => ({ ...f, nameEn: e.target.value }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Weekday Rate (IDR)</label>
              <input
                type="number"
                required
                value={form.weekdayRate}
                onChange={(e) => setForm((f) => ({ ...f, weekdayRate: Number(e.target.value) }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Peak Rate (IDR)</label>
              <input
                type="number"
                required
                value={form.weekendPeakRate}
                onChange={(e) => setForm((f) => ({ ...f, weekendPeakRate: Number(e.target.value) }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Min Hours</label>
              <input
                type="number"
                min={1}
                value={form.minHours}
                onChange={(e) => setForm((f) => ({ ...f, minHours: Number(e.target.value) }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-umber mb-1">Max People</label>
              <input
                type="number"
                min={1}
                value={form.maxPeople}
                onChange={(e) => setForm((f) => ({ ...f, maxPeople: Number(e.target.value) }))}
                className="w-full rounded-xl border border-mist bg-ivory px-3 py-2.5"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
              className="h-4 w-4 accent-charcoal"
            />
            <span>Active on public site</span>
          </label>

          <Button type="submit" variant="primary" fullWidth disabled={saving}>
            {saving ? dict.common.saving : dict.common.save}
          </Button>
        </form>
      </ModalSheet>
    </div>
  );
}

