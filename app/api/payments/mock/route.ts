import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getInvoiceById } from "@/lib/db/repositories";
import { processPaymentWebhookEvent } from "@/lib/xendit";

const mockPaySchema = z.object({
  invoiceId: z.string().min(1),
  outcome: z.enum(["PAID", "EXPIRED", "FAILED"]),
  paymentMethod: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = mockPaySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payment simulation payload." }, { status: 400 });
    }

    const invoice = await getInvoiceById(parsed.data.invoiceId);
    if (!invoice || !invoice.isMock) {
      return NextResponse.json({ error: "Mock invoice not found." }, { status: 404 });
    }

    const result = await processPaymentWebhookEvent({
      eventId: `mock-evt-${invoice.id}-${parsed.data.outcome}-${Date.now()}`,
      invoiceId: invoice.id,
      externalId: invoice.externalId,
      status: parsed.data.outcome,
      paymentMethod: parsed.data.paymentMethod || "QRIS (Simulated)",
    });

    return NextResponse.json({
      ok: result.ok,
      invoice: result.invoice,
      booking: result.booking,
    });
  } catch {
    return NextResponse.json({ error: "Simulation failed." }, { status: 500 });
  }
}

