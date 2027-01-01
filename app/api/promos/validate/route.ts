import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPromoByCode } from "@/lib/db/repositories";
import { getJakartaDateKey } from "@/lib/i18n";

const schema = z.object({
  code: z.string().min(1),
  studioSlug: z.string().min(1),
  subtotal: z.number().min(0),
});

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid promo check" }, { status: 400 });
  }

  const promo = await getPromoByCode(parsed.data.code);
  const today = getJakartaDateKey();

  if (!promo || !promo.active) {
    return NextResponse.json({ valid: false, error: "Promo code not found." }, { status: 404 });
  }
  if (today < promo.validFrom || today > promo.validUntil) {
    return NextResponse.json({ valid: false, error: "Promo code has expired." }, { status: 400 });
  }
  if (promo.usedCount >= promo.usageLimit) {
    return NextResponse.json({ valid: false, error: "Promo code usage limit reached." }, { status: 400 });
  }
  if (promo.studioSlugs.length > 0 && !promo.studioSlugs.includes(parsed.data.studioSlug)) {
    return NextResponse.json({ valid: false, error: "Promo code is not valid for this studio." }, { status: 400 });
  }
  if (parsed.data.subtotal < promo.minSpend) {
    return NextResponse.json(
      { valid: false, error: `Minimum spend Rp ${promo.minSpend.toLocaleString("id-ID")} required.` },
      { status: 400 }
    );
  }

  const discount =
    promo.type === "percent"
      ? Math.round((parsed.data.subtotal * promo.value) / 100)
      : Math.min(promo.value, parsed.data.subtotal);

  return NextResponse.json({ valid: true, promo, discount });
}

