import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth";
import { getStore } from "@/lib/db/store";
import { addAuditLog } from "@/lib/db/repositories";
import { getJakartaCompactDate } from "@/lib/i18n";

const blockSchema = z.object({
  studioSlug: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hours: z.array(z.number().int().min(7).max(22)).min(1),
  mode: z.enum(["block", "unblock"]),
  reason: z.string().max(120).optional(),
});

export async function POST(request: NextRequest) {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const parsed = blockSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid slot block payload" }, { status: 400 });

  const { studioSlug, date, hours, mode, reason } = parsed.data;
  const compact = getJakartaCompactDate(date);
  const store = getStore();

  for (const h of hours) {
    const key = `slot:${studioSlug}:${compact}:${String(h).padStart(2, "0")}`;
    if (mode === "block") {
      await store.set(key, `block:${reason || "maintenance"}`);
    } else {
      const existing = await store.get<string>(key);
      if (existing && existing.startsWith("block:")) {
        await store.del(key);
      }
    }
  }

  await addAuditLog({
    actorId: auth.user.id,
    actorName: auth.user.name,
    actorRole: "admin",
    action: mode === "block" ? "SLOT_BLOCK" : "SLOT_UNBLOCK",
    targetType: "studio",
    targetId: `${studioSlug}:${date}`,
    summary: `${mode === "block" ? "Blocked" : "Unblocked"} hours ${hours.join(", ")} on ${date}.`,
  });

  return NextResponse.json({ ok: true });
}

