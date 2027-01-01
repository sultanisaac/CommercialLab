import { NextRequest, NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import {
  addAuditLog,
  deletePackage,
  getPackageBySlug,
  getPackages,
  savePackage,
} from "@/lib/db/repositories";
import type { StudioPackage } from "@/lib/types";

export async function GET() {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ packages: await getPackages(true) });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;
  const body = await request.json();

  const slug = String(body.slug || `pkg-${Date.now()}`).toLowerCase().replace(/[^a-z0-9-]/g, "");
  const existing = await getPackageBySlug(slug);
  const pkg: StudioPackage = {
    slug,
    name: {
      id: String(body.nameId || existing?.name.id || slug),
      en: String(body.nameEn || existing?.name.en || slug),
    },
    tagline: {
      id: String(body.taglineId || existing?.tagline.id || ""),
      en: String(body.taglineEn || existing?.tagline.en || ""),
    },
    studioSlug: String(body.studioSlug || existing?.studioSlug || "cyclorama"),
    durationHours: Math.max(1, Number(body.durationHours ?? existing?.durationHours ?? 2)),
    price: Math.max(0, Math.round(Number(body.price ?? existing?.price ?? 1500000))),
    includes: existing?.includes ?? [
      { id: "Termasuk studio dan kru dasar", en: "Includes studio space and base crew" },
    ],
    deliverables: existing?.deliverables ?? { id: "File di galeri klien", en: "Files in client gallery" },
    retouchLimit: Number(body.retouchLimit ?? existing?.retouchLimit ?? 15),
    popular: body.popular !== undefined ? Boolean(body.popular) : existing?.popular ?? false,
    active: body.active !== undefined ? Boolean(body.active) : existing?.active ?? true,
  };

  await savePackage(pkg);
  await addAuditLog({
    actorId: auth.user.id,
    actorName: auth.user.name,
    actorRole: "admin",
    action: "PACKAGE_SAVE",
    targetType: "package",
    targetId: pkg.slug,
    summary: `Saved package ${pkg.name.en} (Rp ${pkg.price}).`,
  });

  return NextResponse.json({ package: pkg });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");
  if (!slug) return NextResponse.json({ error: "Missing slug" }, { status: 400 });
  await deletePackage(slug);
  return NextResponse.json({ ok: true });
}

