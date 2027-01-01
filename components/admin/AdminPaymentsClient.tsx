"use client";

import React, { useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDate, formatIDR, type Dictionary, type Locale } from "@/lib/i18n";
import type { Invoice } from "@/lib/types";

export function AdminPaymentsClient({
  lang,
  dict,
  initialInvoices,
}: {
  lang: Locale;
  dict: Dictionary;
  initialInvoices: Invoice[];
}) {
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [notice, setNotice] = useState("");

  const handleRefund = async (inv: Invoice, mode: "original" | "credit") => {
    const ok = window.confirm(`Refund ${formatIDR(inv.amount)} (${mode}) for ${inv.id}?`);
    if (!ok) return;
    const res = await fetch("/api/admin/refund", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invoiceId: inv.id, mode }),
    });
    if (res.ok) {
      setInvoices((prev) => prev.map((i) => (i.id === inv.id ? { ...i, status: "REFUNDED" } : i)));
      setNotice(`Refunded ${inv.id} via ${mode}.`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow text-umber">{dict.adminPortal.title}</p>
          <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.adminPortal.nav.payments}</h1>
        </div>
        <a
          href="/api/admin/payments/csv"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-charcoal px-4 py-2 text-xs font-medium text-linen hover:bg-sandstone hover:text-espresso transition-colors"
        >
          <Download className="h-4 w-4" />
          {dict.adminPortal.exportCsv}
        </a>
      </div>

      {notice ? (
        <div className="rounded-xl border border-olive/35 bg-olive/10 px-4 py-2.5 text-xs text-olive">
          {notice}
        </div>
      ) : null}

      <div className="space-y-3">
        {invoices.map((inv) => (
          <Card key={inv.id} surface="linen" className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <code className="font-mono text-xs text-umber">{inv.id}</code>
                <Badge tone={getStatusTone(inv.status.toLowerCase())}>{inv.status}</Badge>
                <Badge tone="neutral">{inv.type}</Badge>
                {inv.paymentMethod ? <Badge tone="sandstone">{inv.paymentMethod}</Badge> : null}
              </div>
              <p className="text-sm font-medium text-charcoal">{inv.description}</p>
              <p className="text-xs text-umber">
                {inv.payerEmail} · {formatDate(inv.createdAt, lang)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <span className="font-serif text-2xl font-semibold text-charcoal">
                {formatIDR(inv.amount)}
              </span>
              {inv.status === "PAID" || inv.status === "SETTLED" ? (
                <>
                  <Button type="button" variant="secondary" size="sm" onClick={() => handleRefund(inv, "credit")}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Credit Refund
                  </Button>
                  <Button type="button" variant="danger" size="sm" onClick={() => handleRefund(inv, "original")}>
                    Xendit Refund
                  </Button>
                </>
              ) : null}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

