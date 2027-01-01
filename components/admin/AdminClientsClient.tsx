"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDate, formatIDR, type Dictionary, type Locale } from "@/lib/i18n";
import type { QuoteLead } from "@/lib/types";

export interface AdminClientRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  tier: string;
  creditsHours: number;
  totalBookedHours: number;
  lifetimeValue: number;
  bookingsCount: number;
  notes: string;
  tags: string[];
}

export function AdminClientsClient({
  lang,
  dict,
  initialClients,
  leads,
}: {
  lang: Locale;
  dict: Dictionary;
  initialClients: AdminClientRow[];
  leads: QuoteLead[];
}) {
  const [clients, setClients] = useState(initialClients);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [tagsDraft, setTagsDraft] = useState("");

  const saveNotes = async (userId: string) => {
    const tags = tagsDraft
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const res = await fetch("/api/admin/clients", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, notes: notesDraft, tags }),
    });
    if (res.ok) {
      setClients((prev) =>
        prev.map((c) => (c.id === userId ? { ...c, notes: notesDraft, tags } : c))
      );
      setEditingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-umber">{dict.adminPortal.title}</p>
        <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.adminPortal.nav.clients}</h1>
      </div>

      <div className="space-y-4">
        {clients.map((c) => (
          <Card key={c.id} surface="linen" className="space-y-3">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-2xl font-medium text-charcoal">{c.name}</h2>
                  <Badge tone="sandstone">{c.tier}</Badge>
                  {c.tags.map((t) => (
                    <Badge key={t} tone="neutral">
                      {t}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-umber">
                  {c.email} · {c.phone}
                  {c.company ? ` · ${c.company}` : ""}
                </p>
              </div>
              <div className="text-left md:text-right shrink-0">
                <p className="text-[11px] uppercase tracking-wider text-umber">Lifetime Value</p>
                <p className="font-serif text-2xl font-semibold text-charcoal">
                  {formatIDR(c.lifetimeValue)}
                </p>
                <p className="text-xs text-umber">
                  {c.bookingsCount} bookings · {c.creditsHours}h credits
                </p>
              </div>
            </div>

            {editingId === c.id ? (
              <div className="space-y-2 border-t border-mist pt-3">
                <input
                  type="text"
                  value={tagsDraft}
                  onChange={(e) => setTagsDraft(e.target.value)}
                  placeholder="Tags comma separated"
                  className="w-full rounded-xl border border-mist bg-ivory px-3.5 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  className="w-full rounded-xl border border-mist bg-ivory px-3.5 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <Button type="button" variant="primary" size="sm" onClick={() => saveNotes(c.id)}>
                    {dict.common.save}
                  </Button>
                  <Button type="button" variant="secondary" size="sm" onClick={() => setEditingId(null)}>
                    {dict.common.cancel}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-mist pt-3 text-xs text-umber">
                <p>{c.notes || dict.common.noData}</p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setEditingId(c.id);
                    setNotesDraft(c.notes);
                    setTagsDraft(c.tags.join(", "));
                  }}
                >
                  {dict.common.edit} CRM
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Custom Quote Leads */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-medium text-charcoal">
          {lang === "id" ? "Permintaan Penawaran Khusus (Leads)" : "Custom Quote Leads"}
        </h2>
        <div className="space-y-3">
          {leads.map((lead) => (
            <Card key={lead.id} surface="ivory" className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge tone="navy">{lead.status}</Badge>
                  <span className="font-semibold text-sm text-charcoal">{lead.name}</span>
                  {lead.company ? <span className="text-xs text-umber">({lead.company})</span> : null}
                </div>
                <span className="text-xs text-umber">{formatDate(lead.createdAt, lang)}</span>
              </div>
              <p className="text-xs text-charcoal">
                {lead.projectType} · {lead.estimatedDays} days · {lead.budgetRange}
              </p>
              <p className="text-xs text-umber">{lead.message}</p>
              <p className="text-xs text-umber">
                {lead.email} · {lead.phone}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

