"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, CheckCircle2, Clock, XCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatIDR, type Dictionary, type Locale } from "@/lib/i18n";
import type { Invoice } from "@/lib/types";

interface MockPaymentClientProps {
  lang: Locale;
  dict: Dictionary;
  invoice: Invoice;
}

const CHANNELS = [
  "QRIS",
  "BCA Virtual Account",
  "Mandiri Virtual Account",
  "BNI Virtual Account",
  "OVO",
  "DANA",
  "ShopeePay",
  "Visa / Mastercard",
];

export function MockPaymentClient({ lang, dict, invoice }: MockPaymentClientProps) {
  const router = useRouter();
  const [channel, setChannel] = useState("QRIS");
  const [processing, setProcessing] = useState<string | null>(null);
  const [error, setError] = useState("");

  const simulate = async (outcome: "PAID" | "EXPIRED" | "FAILED") => {
    setProcessing(outcome);
    setError("");
    try {
      const res = await fetch("/api/payments/mock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: invoice.id,
          outcome,
          paymentMethod: channel,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error || "Simulation failed.");
        setProcessing(null);
        return;
      }

      if (invoice.bookingId && invoice.type === "booking") {
        router.push(`/${lang}/book/status/${invoice.bookingId}`);
      } else if (invoice.type === "gallery_extension" && invoice.metadata?.galleryId) {
        router.push(`/${lang}/client/galleries/${invoice.metadata.galleryId}`);
      } else {
        router.push(`/${lang}/client/membership`);
      }
      router.refresh();
    } catch {
      setError("Network error.");
      setProcessing(null);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:py-16">
      <Card surface="linen" className="space-y-6">
        <div className="flex items-center justify-between gap-2">
          <Badge tone="sandstone">Xendit Prototype Simulator</Badge>
          <span className="inline-flex items-center gap-1 text-xs text-olive font-medium">
            <ShieldCheck className="h-4 w-4" />
            IDR Secure Sandbox
          </span>
        </div>

        <div>
          <h1 className="heading-lg font-medium text-charcoal">{dict.booking.mockPayTitle}</h1>
          <p className="mt-2 text-sm text-umber">{dict.booking.mockPayDesc}</p>
        </div>

        <div className="rounded-xl border border-mist bg-ivory p-4 space-y-2 text-sm">
          <div className="flex justify-between gap-2">
            <span className="text-umber">Invoice ID</span>
            <span className="font-mono text-xs">{invoice.id}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-umber">Description</span>
            <span className="font-medium text-right">{invoice.description}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-umber">Email</span>
            <span>{invoice.payerEmail}</span>
          </div>
          <div className="flex justify-between items-baseline gap-2 border-t border-mist pt-3">
            <span className="font-semibold text-charcoal">{dict.booking.totalLabel}</span>
            <span className="font-serif text-3xl font-semibold text-charcoal">
              {formatIDR(invoice.amount)}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-umber">
            {dict.footer.paymentMethods}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {CHANNELS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setChannel(c)}
                className={`rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                  channel === c
                    ? "border-charcoal bg-charcoal text-linen"
                    : "border-mist bg-ivory text-charcoal hover:border-sandstone"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {error ? (
          <p className="rounded-xl border border-brick/40 bg-brick/10 px-4 py-2 text-xs text-brick">
            {error}
          </p>
        ) : null}

        <div className="space-y-2.5 pt-2">
          <Button
            type="button"
            variant="primary"
            size="lg"
            fullWidth
            disabled={Boolean(processing)}
            onClick={() => simulate("PAID")}
          >
            <CheckCircle2 className="h-4 w-4" />
            {processing === "PAID" ? dict.common.loading : dict.booking.simulatePaid}
          </Button>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="md"
              fullWidth
              disabled={Boolean(processing)}
              onClick={() => simulate("EXPIRED")}
            >
              <Clock className="h-4 w-4" />
              {dict.booking.simulateExpired}
            </Button>
            <Button
              type="button"
              variant="danger"
              size="md"
              fullWidth
              disabled={Boolean(processing)}
              onClick={() => simulate("FAILED")}
            >
              <XCircle className="h-4 w-4" />
              {dict.booking.simulateFailed}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

