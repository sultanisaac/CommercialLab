import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { getAllInvoices } from "@/lib/db/repositories";

export async function GET() {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;

  const invoices = await getAllInvoices();
  const header = ["InvoiceId", "ExternalId", "Type", "AmountIDR", "Status", "PaymentMethod", "Email", "CreatedAt"];
  const rows = invoices.map((inv) =>
    [
      inv.id,
      inv.externalId,
      inv.type,
      String(inv.amount),
      inv.status,
      inv.paymentMethod || "",
      inv.payerEmail,
      inv.createdAt,
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(",")
  );

  const csv = [header.join(","), ...rows].join("\n");
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="CommercialLab-Payments.csv"',
    },
  });
}

