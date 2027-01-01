import { NextRequest, NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import {
  addAuditLog,
  deleteGear,
  getAllGear,
  getGearById,
  saveGear,
} from "@/lib/db/repositories";
import type { GearItem } from "@/lib/types";

export async function GET() {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ gear: await getAllGear() });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;
  const body = await request.json();

  const id = String(body.id || `gear-${Date.now()}`);
  const existing = await getGearById(id);
  const item: GearItem = {
    id,
    name: String(body.name || existing?.name || "New Gear"),
    brand: String(body.brand || existing?.brand || "Sony"),
    category: body.category || existing?.category || "cameras",
    description: {
      id: String(body.descId || existing?.description.id || ""),
      en: String(body.descEn || existing?.description.en || ""),
    },
    specs: existing?.specs ?? [],
    sessionRate: Math.max(0, Math.round(Number(body.sessionRate ?? existing?.sessionRate ?? 200000))),
    hourlyRate: Math.max(0, Math.round(Number(body.hourlyRate ?? existing?.hourlyRate ?? 40000))),
    deposit: Math.max(0, Math.round(Number(body.deposit ?? existing?.deposit ?? 500000))),
    stock: Math.max(0, Math.round(Number(body.stock ?? existing?.stock ?? 1))),
    status: body.status === "maintenance" ? "maintenance" : "available",
    condition: {
      id: String(body.conditionId || existing?.condition.id || "Baik"),
      en: String(body.conditionEn || existing?.condition.en || "Good"),
    },
    image: existing?.image || "/images/gearShowcase.jpg",
  };

  await saveGear(item);
  await addAuditLog({
    actorId: auth.user.id,
    actorName: auth.user.name,
    actorRole: "admin",
    action: existing ? "GEAR_UPDATE" : "GEAR_CREATE",
    targetType: "gear",
    targetId: item.id,
    summary: `Saved gear ${item.name} (stock ${item.stock}, status ${item.status}).`,
  });

  return NextResponse.json({ item });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing gear id" }, { status: 400 });
  await deleteGear(id);
  return NextResponse.json({ ok: true });
}

