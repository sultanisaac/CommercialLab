"use client";

import React, { useState } from "react";
import { Edit2, Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { formatIDR, type Dictionary, type Locale } from "@/lib/i18n";
import type { GearCategory, GearItem } from "@/lib/types";

export function AdminGearClient({
  dict,
  initialGear,
}: {
  lang: Locale;
  dict: Dictionary;
  initialGear: GearItem[];
}) {
  const [gear, setGear] = useState<GearItem[]>(initialGear);
  const [editing, setEditing] = useState<Partial<GearItem> | null>(null);
  const [form, setForm] = useState({
    id: "",
    name: "",
    brand: "Sony",
    category: "cameras" as GearCategory,
    sessionRate: 250000,
    hourlyRate: 45000,
    deposit: 1000000,
    stock: 2,
    status: "available" as "available" | "maintenance",
    descId: "",
    descEn: "",
  });

  const openEdit = (item?: GearItem) => {
    if (item) {
      setEditing(item);
      setForm({
        id: item.id,
        name: item.name,
        brand: item.brand,
        category: item.category,
        sessionRate: item.sessionRate,
        hourlyRate: item.hourlyRate,
        deposit: item.deposit,
        stock: item.stock,
        status: item.status,
        descId: item.description.id,
        descEn: item.description.en,
      });
    } else {
      setEditing({});
      setForm({
        id: "",
        name: "",
        brand: "Sony",
        category: "cameras",
        sessionRate: 250000,
        hourlyRate: 45000,
        deposit: 1000000,
        stock: 2,
        status: "available",
        descId: "",
        descEn: "",
      });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/gear", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const data = await res.json();
      setGear((prev) => {
        const exists = prev.some((g) => g.id === data.item.id);
        return exists
          ? prev.map((g) => (g.id === data.item.id ? data.item : g))
          : [data.item, ...prev];
      });
      setEditing(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow text-umber">{dict.adminPortal.title}</p>
          <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.adminPortal.nav.gear}</h1>
        </div>
        <Button type="button" variant="primary" size="sm" onClick={() => openEdit()}>
          <Plus className="h-4 w-4" />
          {dict.common.create}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {gear.map((item) => (
          <Card key={item.id} surface="linen" className="flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <Badge tone={getStatusTone(item.status)}>{item.status}</Badge>
                <span className="text-xs text-umber">Stock: {item.stock}</span>
              </div>
              <h2 className="font-serif text-xl font-medium text-charcoal">{item.name}</h2>
              <p className="text-xs text-umber">
                {item.brand} · {item.category}
              </p>
            </div>
            <div className="border-t border-mist pt-3 flex items-center justify-between gap-2">
              <div className="text-xs">
                <p className="font-semibold text-charcoal">{formatIDR(item.sessionRate)} / session</p>
                <p className="text-umber">{formatIDR(item.hourlyRate)} / hr</p>
              </div>
              <Button type="button" variant="secondary" size="sm" onClick={() => openEdit(item)}>
                <Edit2 className="h-3.5 w-3.5" />
                {dict.common.edit}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <ModalSheet
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? `Edit ${editing.name}` : "Add Gear"}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <input
            type="text"
            required
            placeholder="Gear Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Brand"
              value={form.brand}
              onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
              className="rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
            />
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as GearCategory }))}
              className="rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
            >
              <option value="cameras">Cameras</option>
              <option value="lenses">Lenses</option>
              <option value="lighting">Lighting</option>
              <option value="modifiers">Modifiers</option>
              <option value="audio">Audio</option>
              <option value="motion">Motion</option>
              <option value="monitoring">Monitoring</option>
              <option value="backdrops">Backdrops</option>
            </select>
            <input
              type="number"
              placeholder="Session Rate"
              value={form.sessionRate}
              onChange={(e) => setForm((f) => ({ ...f, sessionRate: Number(e.target.value) }))}
              className="rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
            />
            <input
              type="number"
              placeholder="Hourly Rate"
              value={form.hourlyRate}
              onChange={(e) => setForm((f) => ({ ...f, hourlyRate: Number(e.target.value) }))}
              className="rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
            />
            <input
              type="number"
              placeholder="Stock"
              value={form.stock}
              onChange={(e) => setForm((f) => ({ ...f, stock: Number(e.target.value) }))}
              className="rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
            />
            <select
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as "available" | "maintenance" }))}
              className="rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
            >
              <option value="available">Available</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
          <Button type="submit" variant="primary" fullWidth>
            {dict.common.save}
          </Button>
        </form>
      </ModalSheet>
    </div>
  );
}

