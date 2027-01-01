import { NextRequest, NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { addAuditLog, deletePromo, getAllPromos, savePromo } from "@/lib/db/repositories";
import type { PromoCode } from "@/lib/types";

export async function GET() {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ promos: await getAllPromos() });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;
  const body = await request.json();

  const code = String(body.code || "").toUpperCase().trim();
  if (!code) return NextResponse.json({ error: "Promo code is required" }, { status: 400 });

  const promo: PromoCode = {
    code,
    type: body.type === "fixed" ? "fixed" : "percent",
    value: Math.max(1, Math.round(Number(body.value ?? 10))),
    minSpend: Math.max(0, Math.round(Number(body.minSpend ?? 0))),
    studioSlugs: Array.isArray(body.studioSlugs) ? body.studioSlugs : [],
    validFrom: String(body.validFrom || "2026-01-01"),
    validUntil: String(body.validUntil || "2028-12-31"),
    usageLimit: Math.max(1, Number(body.usageLimit ?? 100)),
    usedCount: Math.max(0, Number(body.usedCount ?? 0)),
    active: body.active !== undefined ? Boolean(body.active) : true,
  };

  await savePromo(promo);
  await addAuditLog({
    actorId: auth.user.id,
    actorName: auth.user.name,
    actorRole: "admin",
    action: "PROMO_SAVE",
    targetType: "promo",
    targetId: promo.code,
    summary: `Saved promo ${promo.code} (${promo.type} ${promo.value}).`,
  });

  return NextResponse.json({ promo });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  if (!code) return NextResponse.json({ error: "Missing code" }, { status: 400 });
  await deletePromo(code);
  return NextResponse.json({ ok: true });
}

