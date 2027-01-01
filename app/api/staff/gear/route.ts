import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth";
import {
  getGearById,
  getGearLogs,
  markGearLogReturned,
  saveGearLog,
} from "@/lib/db/repositories";

export async function GET() {
  const auth = await requireApiRole(["staff", "admin"]);
  if ("error" in auth) return auth.error;
  const logs = await getGearLogs();
  return NextResponse.json({ logs });
}

const checkoutSchema = z.object({
  bookingId: z.string().min(1),
  bookingCode: z.string().min(1),
  gearId: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
  conditionOut: z.string().min(2).max(300),
});

export async function POST(request: NextRequest) {
  const auth = await requireApiRole(["staff", "admin"]);
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid gear checkout" }, { status: 400 });

  const gear = await getGearById(parsed.data.gearId);
  if (!gear) return NextResponse.json({ error: "Gear not found" }, { status: 404 });

  const record = {
    id: `glog-${Date.now()}`,
    bookingId: parsed.data.bookingId,
    bookingCode: parsed.data.bookingCode,
    gearId: gear.id,
    gearName: gear.name,
    quantity: parsed.data.quantity,
    checkedOutAt: new Date().toISOString(),
    conditionOut: parsed.data.conditionOut,
    staffName: auth.user.name,
    status: "checkedOut" as const,
  };

  await saveGearLog(record);
  return NextResponse.json({ record }, { status: 201 });
}

const returnSchema = z.object({
  logId: z.string().min(1),
  conditionIn: z.string().min(2).max(300),
  damaged: z.boolean().default(false),
});

export async function PATCH(request: NextRequest) {
  const auth = await requireApiRole(["staff", "admin"]);
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const parsed = returnSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid return payload" }, { status: 400 });

  const updated = await markGearLogReturned(
    parsed.data.logId,
    parsed.data.conditionIn,
    parsed.data.damaged
  );
  if (!updated) return NextResponse.json({ error: "Record not found" }, { status: 404 });
  return NextResponse.json({ record: updated });
}

