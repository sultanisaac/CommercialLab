"use client";

import React, { useState } from "react";
import { Printer } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { formatDate, formatIDR, type Dictionary, type Locale } from "@/lib/i18n";
import type { Invoice } from "@/lib/types";
import type { PublicUser } from "@/lib/auth";

export function InvoicesClient({
  lang,
  dict,
  invoices,
  user,
}: {
  lang: Locale;
  dict: Dictionary;
  invoices: Invoice[];
  user: PublicUser;
}) {
  const [selected, setSelected] = useState<Invoice | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow text-umber">{dict.clientPortal.title}</p>
        <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.clientPortal.nav.invoices}</h1>
      </div>

      <div className="space-y-3">
        {invoices.map((inv) => (
          <Card key={inv.id} surface="linen" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-umber">{inv.id}</span>
                <Badge tone={getStatusTone(inv.status.toLowerCase())}>{inv.status}</Badge>
                {inv.paymentMethod ? <Badge tone="neutral">{inv.paymentMethod}</Badge> : null}
              </div>
              <p className="text-sm font-medium text-charcoal">{inv.description}</p>
              <p className="text-xs text-umber">{formatDate(inv.createdAt, lang)}</p>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
              <p className="font-serif text-2xl font-semibold text-charcoal">
                {formatIDR(inv.amount)}
              </p>
              <Button type="button" variant="secondary" size="sm" onClick={() => setSelected(inv)}>
                <Printer className="h-3.5 w-3.5" />
                {dict.common.print}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <ModalSheet open={Boolean(selected)} onClose={() => setSelected(null)} title={`Invoice ${selected?.id || ""}`}>
        {selected ? (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-mist pb-4">
              <div>
                <p className="font-serif text-2xl font-medium text-charcoal">
                  Commercial<span className="italic">Lab</span>
                </p>
                <p className="text-xs text-umber mt-1">
                  Jl. Kemang Raya No. 88, Jakarta Selatan 12730
                </p>
                <p className="text-xs text-umber">hello@commerciallab.id</p>
              </div>
              <Badge tone={getStatusTone(selected.status.toLowerCase())}>{selected.status}</Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <p className="uppercase tracking-wider text-umber font-semibold">Bill To</p>
                <p className="text-sm font-medium text-charcoal mt-1">{user.name}</p>
                {user.company ? <p className="text-umber">{user.company}</p> : null}
                {user.npwp ? <p className="text-umber">NPWP: {user.npwp}</p> : null}
                <p className="text-umber">{user.email}</p>
              </div>
              <div className="sm:text-right">
                <p className="uppercase tracking-wider text-umber font-semibold">Details</p>
                <p className="mt-1">Invoice: {selected.id}</p>
                <p>Date: {formatDate(selected.createdAt, lang)}</p>
                <p>Method: {selected.paymentMethod || "Xendit"}</p>
              </div>
            </div>

            <div className="rounded-xl border border-mist bg-linen p-4 space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <span>{selected.description}</span>
                <span className="font-semibold">{formatIDR(selected.amount)}</span>
              </div>
              <div className="border-t border-mist pt-2 flex justify-between font-semibold">
                <span>Total (IDR)</span>
                <span>{formatIDR(selected.amount)}</span>
              </div>
            </div>

            <Button type="button" variant="primary" fullWidth onClick={() => window.print()} className="no-print">
              <Printer className="h-4 w-4" />
              {dict.common.print}
            </Button>
          </div>
        ) : null}
      </ModalSheet>
    </div>
  );
}

