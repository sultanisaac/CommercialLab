"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatIDR, type Dictionary, type Locale } from "@/lib/i18n";
import type { PromoCode, StudioSettings } from "@/lib/types";

export function AdminPricingClient({
  dict,
  initialPromos,
  settings,
}: {
  lang: Locale;
  dict: Dictionary;
  initialPromos: PromoCode[];
  settings: StudioSettings;
}) {
  const [promos, setPromos] = useState<PromoCode[]>(initialPromos);
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState(15);
  const [minSpend, setMinSpend] = useState(500000);
  const [usageLimit, setUsageLimit] = useState(100);

  const createPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    const res = await fetch("/api/admin/promos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, type, value, minSpend, usageLimit, active: true }),
    });
    if (res.ok) {
      const data = await res.json();
      setPromos((prev) => [data.promo, ...prev.filter((p) => p.code !== data.promo.code)]);
      setCode("");
    }
  };

  const removePromo = async (promoCode: string) => {
    const res = await fetch(`/api/admin/promos?code=${encodeURIComponent(promoCode)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setPromos((prev) => prev.filter((p) => p.code !== promoCode));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow text-umber">{dict.adminPortal.title}</p>
        <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.adminPortal.nav.pricing}</h1>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card surface="linen">
          <p className="text-xs text-umber">Peak Hour Starts</p>
          <p className="font-serif text-2xl font-semibold text-charcoal">{settings.peakStartHour}.00 WIB</p>
        </Card>
        <Card surface="linen">
          <p className="text-xs text-umber">Weekday Off Peak Morning Discount</p>
          <p className="font-serif text-2xl font-semibold text-olive">{settings.offPeakDiscountPercent}%</p>
        </Card>
        <Card surface="linen">
          <p className="text-xs text-umber">PPN / VAT Rate</p>
          <p className="font-serif text-2xl font-semibold text-charcoal">{settings.taxRatePercent}%</p>
        </Card>
      </div>

      <Card surface="linen" className="space-y-4">
        <h2 className="font-serif text-2xl font-medium text-charcoal">Promo Codes</h2>
        <form onSubmit={createPromo} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <input
            type="text"
            required
            placeholder="CODE (e.g. RAMADHAN20)"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="rounded-xl border border-mist bg-ivory px-3 py-2.5 uppercase lg:col-span-2"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "percent" | "fixed")}
            className="rounded-xl border border-mist bg-ivory px-3 py-2.5"
          >
            <option value="percent">Percent (%)</option>
            <option value="fixed">Fixed IDR</option>
          </select>
          <input
            type="number"
            min={1}
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            className="rounded-xl border border-mist bg-ivory px-3 py-2.5"
          />
          <input
            type="number"
            min={0}
            value={minSpend}
            onChange={(e) => setMinSpend(Number(e.target.value))}
            placeholder="Min spend"
            className="rounded-xl border border-mist bg-ivory px-3 py-2.5"
          />
          <Button type="submit" variant="primary">
            <Plus className="h-4 w-4" />
            {dict.common.create}
          </Button>
        </form>

        <div className="space-y-2 pt-2">
          {promos.map((p) => (
            <div
              key={p.code}
              className="rounded-xl border border-mist bg-ivory px-4 py-3 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <code className="font-mono text-sm font-semibold text-charcoal">{p.code}</code>
                  <Badge tone="olive">
                    {p.type === "percent" ? `${p.value}%` : formatIDR(p.value)}
                  </Badge>
                </div>
                <p className="text-xs text-umber">
                  Min spend {formatIDR(p.minSpend)} · Used {p.usedCount} / {p.usageLimit}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removePromo(p.code)}
                aria-label={`Delete ${p.code}`}
                className="text-umber hover:text-brick p-1.5 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

