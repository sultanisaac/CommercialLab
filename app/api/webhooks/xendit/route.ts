import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rateLimit";
import { processPaymentWebhookEvent, verifyXenditCallbackToken } from "@/lib/xendit";

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") || "xendit";
  const rl = await checkRateLimit(ip, "webhook_xendit", 60, 60);
  if (!rl.success) {
    return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  }

  const token = request.headers.get("x-callback-token");
  if (!verifyXenditCallbackToken(token)) {
    return NextResponse.json({ error: "Invalid callback token" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const invoiceId = String(body.id || "");
    const externalId = body.external_id ? String(body.external_id) : undefined;
    const rawStatus = String(body.status || "").toUpperCase();
    const status =
      rawStatus === "PAID" || rawStatus === "SETTLED" || rawStatus === "EXPIRED" || rawStatus === "FAILED"
        ? (rawStatus as "PAID" | "SETTLED" | "EXPIRED" | "FAILED")
        : "FAILED";

    const eventId = String(body.event_id || `${invoiceId}:${status}`);
    const result = await processPaymentWebhookEvent({
      eventId,
      invoiceId,
      externalId,
      status,
      paymentMethod: body.payment_channel || body.payment_method || "Xendit",
    });

    return NextResponse.json({ received: true, duplicate: Boolean(result.duplicate) });
  } catch {
    return NextResponse.json({ error: "Malformed webhook payload" }, { status: 400 });
  }
}

