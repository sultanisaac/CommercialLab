"use client";

import React, { useState } from "react";
import { Edit2, Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { formatIDR, pickLocalized, type Dictionary, type Locale } from "@/lib/i18n";
import type { StudioPackage } from "@/lib/types";

export function AdminPackagesClient({
  lang,
  dict,
  initialPackages,
}: {
  lang: Locale;
  dict: Dictionary;
  initialPackages: StudioPackage[];
}) {
  const [packages, setPackages] = useState<StudioPackage[]>(initialPackages);
  const [editing, setEditing] = useState<Partial<StudioPackage> | null>(null);
  const [form, setForm] = useState({
    slug: "",
    nameId: "",
    nameEn: "",
    taglineId: "",
    taglineEn: "",
    studioSlug: "podcast",
    durationHours: 2,
    price: 1500000,
    popular: false,
    active: true,
  });

  const openEdit = (pkg?: StudioPackage) => {
    if (pkg) {
      setEditing(pkg);
      setForm({
        slug: pkg.slug,
        nameId: pkg.name.id,
        nameEn: pkg.name.en,
        taglineId: pkg.tagline.id,
        taglineEn: pkg.tagline.en,
        studioSlug: pkg.studioSlug,
        durationHours: pkg.durationHours,
        price: pkg.price,
        popular: Boolean(pkg.popular),
        active: pkg.active,
      });
    } else {
      setEditing({});
      setForm({
        slug: "",
        nameId: "",
        nameEn: "",
        taglineId: "",
        taglineEn: "",
        studioSlug: "podcast",
        durationHours: 2,
        price: 1500000,
        popular: false,
        active: true,
      });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/packages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const data = await res.json();
      setPackages((prev) => {
        const exists = prev.some((p) => p.slug === data.package.slug);
        return exists
          ? prev.map((p) => (p.slug === data.package.slug ? data.package : p))
          : [data.package, ...prev];
      });
      setEditing(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow text-umber">{dict.adminPortal.title}</p>
          <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.adminPortal.nav.packages}</h1>
        </div>
        <Button type="button" variant="primary" size="sm" onClick={() => openEdit()}>
          <Plus className="h-4 w-4" />
          {dict.common.create}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {packages.map((pkg) => (
          <Card key={pkg.slug} surface="linen" className="flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="sandstone">
                  {pkg.studioSlug} · {pkg.durationHours}h
                </Badge>
                <Badge tone={pkg.active ? "olive" : "brick"}>{pkg.active ? "Active" : "Hidden"}</Badge>
              </div>
              <h2 className="font-serif text-2xl font-medium text-charcoal">
                {pickLocalized(pkg.name, lang)}
              </h2>
              <p className="text-xs text-umber">{pickLocalized(pkg.tagline, lang)}</p>
            </div>
            <div className="flex items-center justify-between border-t border-mist pt-3">
              <span className="font-serif text-2xl font-semibold text-charcoal">
                {formatIDR(pkg.price)}
              </span>
              <Button type="button" variant="secondary" size="sm" onClick={() => openEdit(pkg)}>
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
        title={editing?.slug ? `Edit ${editing.slug}` : "New Package"}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <input
            type="text"
            required
            placeholder="Slug"
            disabled={Boolean(editing?.slug)}
            value={form.slug}
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            className="w-full rounded-xl border border-mist bg-ivory px-3.5 py-2.5 disabled:opacity-60"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Name (ID)"
              value={form.nameId}
              onChange={(e) => setForm((f) => ({ ...f, nameId: e.target.value }))}
              className="rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
            />
            <input
              type="text"
              required
              placeholder="Name (EN)"
              value={form.nameEn}
              onChange={(e) => setForm((f) => ({ ...f, nameEn: e.target.value }))}
              className="rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
            />
            <input
              type="number"
              required
              placeholder="Price IDR"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
              className="rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
            />
            <input
              type="number"
              min={1}
              value={form.durationHours}
              onChange={(e) => setForm((f) => ({ ...f, durationHours: Number(e.target.value) }))}
              className="rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
            />
          </div>
          <Button type="submit" variant="primary" fullWidth>
            {dict.common.save}
          </Button>
        </form>
      </ModalSheet>
    </div>
  );
}

