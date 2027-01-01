import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { seedDatabase } from "@/lib/db/repositories";

export async function POST() {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;

  await seedDatabase(true);
  return NextResponse.json({ ok: true });
}

