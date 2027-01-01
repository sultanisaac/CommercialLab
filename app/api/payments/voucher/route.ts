import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSessionUser } from "@/lib/auth";
import { createPaymentInvoice } from "@/lib/xendit";
import { GIFT_VOUCHERS, MEMBERSHIP_CREDIT_PACKS } from "@/data/seed/servicesAndPackages";

const purchaseSchema = z.object({
  kind: z.enum(["voucher", "membership"]),
  itemId: z.string().min(1),
  lang: z.enum(["id", "en"]).default("id"),
});

export async function POST(request: NextRequest) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in first to purchase credits or vouchers." }, { status: 401 });
  }

  const body = await request.json();
  const parsed = purchaseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid item selection." }, { status: 400 });
  }

  if (parsed.data.kind === "voucher") {
    const voucher = GIFT_VOUCHERS.find((v) => v.id === parsed.data.itemId);
    if (!voucher) return NextResponse.json({ error: "Voucher not found." }, { status: 404 });

    const inv = await createPaymentInvoice({
      externalId: `voucher-${Date.now()}`,
      userId: user.id,
      type: "voucher",
      amount: voucher.amount,
      payerEmail: user.email,
      description: `CommercialLab Studio Voucher ${voucher.label}`,
      lang: parsed.data.lang,
      successPath: `/${parsed.data.lang}/client/membership`,
      failurePath: `/${parsed.data.lang}/pricing`,
      metadata: { voucherId: voucher.id },
    });

    return NextResponse.json({ invoice: inv });
  }

  const pack = MEMBERSHIP_CREDIT_PACKS.find((p) => p.id === parsed.data.itemId);
  if (!pack) return NextResponse.json({ error: "Credit pack not found." }, { status: 404 });

  const inv = await createPaymentInvoice({
    externalId: `member-${Date.now()}`,
    userId: user.id,
    type: "membership",
    amount: pack.price,
    payerEmail: user.email,
    description: `CommercialLab ${pack.name.en}`,
    lang: parsed.data.lang,
    successPath: `/${parsed.data.lang}/client/membership`,
    failurePath: `/${parsed.data.lang}/client/membership`,
    metadata: { packId: pack.id, hours: pack.hours },
  });

  return NextResponse.json({ invoice: inv });
}

