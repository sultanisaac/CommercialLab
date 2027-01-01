import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/auth";
import { addAuditLog, getUserById, saveUser } from "@/lib/db/repositories";

const patchClientSchema = z.object({
  userId: z.string().min(1),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string().max(40)).optional(),
});

export async function PATCH(request: NextRequest) {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const parsed = patchClientSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const client = await getUserById(parsed.data.userId);
  if (!client) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (parsed.data.notes !== undefined) client.notes = parsed.data.notes;
  if (parsed.data.tags !== undefined) client.tags = parsed.data.tags;
  await saveUser(client);

  await addAuditLog({
    actorId: auth.user.id,
    actorName: auth.user.name,
    actorRole: "admin",
    action: "CLIENT_CRM_UPDATE",
    targetType: "user",
    targetId: client.id,
    summary: `Updated CRM notes/tags for ${client.name}.`,
  });

  return NextResponse.json({ ok: true });
}

