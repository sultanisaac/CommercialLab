import { NextRequest, NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { addAuditLog, getSettings, saveSettings } from "@/lib/db/repositories";

export async function GET() {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ settings: await getSettings() });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;

  const current = await getSettings();
  const body = await request.json();
  const updated = {
    ...current,
    openHour: Number(body.openHour ?? current.openHour),
    closeHour: Number(body.closeHour ?? current.closeHour),
    bufferMinutes: Number(body.bufferMinutes ?? current.bufferMinutes),
    holdMinutes: Number(body.holdMinutes ?? current.holdMinutes),
    taxRatePercent: Number(body.taxRatePercent ?? current.taxRatePercent),
    offPeakDiscountPercent: Number(body.offPeakDiscountPercent ?? current.offPeakDiscountPercent),
    peakStartHour: Number(body.peakStartHour ?? current.peakStartHour),
    galleryRetentionDays: Number(body.galleryRetentionDays ?? current.galleryRetentionDays),
    whatsappNumber: String(body.whatsappNumber ?? current.whatsappNumber),
    cancellationFreeHours: Number(body.cancellationFreeHours ?? current.cancellationFreeHours),
    rescheduleFreeHours: Number(body.rescheduleFreeHours ?? current.rescheduleFreeHours),
    rescheduleFee: Number(body.rescheduleFee ?? current.rescheduleFee),
  };

  await saveSettings(updated);
  await addAuditLog({
    actorId: auth.user.id,
    actorName: auth.user.name,
    actorRole: "admin",
    action: "SETTINGS_UPDATE",
    targetType: "settings",
    targetId: "global",
    summary: `Updated tax ${updated.taxRatePercent}%, buffer ${updated.bufferMinutes}m, hold ${updated.holdMinutes}m.`,
  });

  return NextResponse.json({ settings: updated });
}

