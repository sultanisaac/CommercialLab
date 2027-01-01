import { NextRequest, NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import {
  addAuditLog,
  deleteStudio,
  getStudioBySlug,
  getStudios,
  saveStudio,
} from "@/lib/db/repositories";
import type { Studio } from "@/lib/types";

export async function GET() {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ studios: await getStudios(true) });
}

export async function POST(request: NextRequest) {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const slug = String(body.slug || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!slug) return NextResponse.json({ error: "Studio slug is required." }, { status: 400 });

  const existing = await getStudioBySlug(slug);
  const studio: Studio = {
    slug,
    name: {
      id: String(body.nameId || existing?.name.id || slug),
      en: String(body.nameEn || existing?.name.en || slug),
    },
    shortDesc: {
      id: String(body.shortDescId || existing?.shortDesc.id || ""),
      en: String(body.shortDescEn || existing?.shortDesc.en || ""),
    },
    description: {
      id: String(body.descId || existing?.description.id || body.shortDescId || ""),
      en: String(body.descEn || existing?.description.en || body.shortDescEn || ""),
    },
    dimensions: String(body.dimensions || existing?.dimensions || "6 x 6 m"),
    ceilingHeight: String(body.ceilingHeight || existing?.ceilingHeight || "3.5 m"),
    maxPeople: Number(body.maxPeople ?? existing?.maxPeople ?? 10),
    weekdayRate: Math.max(0, Math.round(Number(body.weekdayRate ?? existing?.weekdayRate ?? 400000))),
    weekendPeakRate: Math.max(0, Math.round(Number(body.weekendPeakRate ?? existing?.weekendPeakRate ?? 500000))),
    minHours: Math.max(1, Number(body.minHours ?? existing?.minHours ?? 2)),
    powerSpecs: existing?.powerSpecs ?? { id: "Listrik studio komersial", en: "Commercial studio power" },
    loadInInfo: existing?.loadInInfo ?? { id: "Akses muat lantai dasar", en: "Ground floor load in" },
    specs: existing?.specs ?? [],
    included: existing?.included ?? [],
    bestFor: existing?.bestFor ?? [],
    images: existing?.images ?? ["/images/studioCyclorama.jpg"],
    floorPlanImage: existing?.floorPlanImage ?? "/images/floorPlan.svg",
    active: body.active !== undefined ? Boolean(body.active) : existing?.active ?? true,
    reviews: existing?.reviews ?? [],
  };

  await saveStudio(studio);
  await addAuditLog({
    actorId: auth.user.id,
    actorName: auth.user.name,
    actorRole: "admin",
    action: existing ? "STUDIO_UPDATE" : "STUDIO_CREATE",
    targetType: "studio",
    targetId: studio.slug,
    summary: `Saved studio ${studio.name.en} (weekday Rp ${studio.weekdayRate}, peak Rp ${studio.weekendPeakRate}).`,
  });

  return NextResponse.json({ studio });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireApiRole(["admin"]);
  if ("error" in auth) return auth.error;
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");
  if (!slug) return NextResponse.json({ error: "Missing slug" }, { status: 400 });
  await deleteStudio(slug);
  await addAuditLog({
    actorId: auth.user.id,
    actorName: auth.user.name,
    actorRole: "admin",
    action: "STUDIO_DELETE",
    targetType: "studio",
    targetId: slug,
    summary: `Deleted studio ${slug}.`,
  });
  return NextResponse.json({ ok: true });
}

