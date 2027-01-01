import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth";
import { triggerInvoiceRefund } from "@/lib/xendit";

const refundSchema = z.object({
  invoiceId: z.string().min(1),
  mode: z.enum(["original", "credit"]).default("credit"),
});

export async function POST(request: NextRequest) {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const parsed = refundSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid refund request" }, { status: 400 });

  const result = await triggerInvoiceRefund(parsed.data.invoiceId, parsed.data.mode, {
    id: auth.user.id,
    name: auth.user.name,
  });
  if (!result.ok) {
    return NextResponse.json({ error: result.error || "Refund failed" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

