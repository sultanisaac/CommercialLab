import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  addAuditLog,
  getFileComments,
  getGalleryById,
  getGalleryFiles,
  getSettings,
  saveGallery,
} from "@/lib/db/repositories";
import { getCurrentSessionUser } from "@/lib/auth";
import { createPaymentInvoice } from "@/lib/xendit";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const gallery = await getGalleryById(id);
  if (!gallery) {
    return NextResponse.json({ error: "Gallery not found" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const shareToken = searchParams.get("token");
  const user = await getCurrentSessionUser();

  const authorized =
    (user && (user.role === "admin" || user.role === "staff" || user.id === gallery.userId)) ||
    (gallery.shareEnabled && shareToken && shareToken === gallery.shareToken);

  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const files = await getGalleryFiles(id);
  const commentsByFile: Record<string, Awaited<ReturnType<typeof getFileComments>>> = {};
  await Promise.all(
    files.map(async (f) => {
      commentsByFile[f.id] = await getFileComments(f.id);
    })
  );

  return NextResponse.json({ gallery, files, commentsByFile });
}

const patchSchema = z.object({
  action: z.enum(["submitSelection", "updateShare", "extendExpiry", "setStatus"]),
  shareEnabled: z.boolean().optional(),
  sharePassword: z.string().max(60).optional(),
  shareAllowDownloads: z.boolean().optional(),
  shareExpiresAt: z.string().optional(),
  status: z.enum(["waitingFiles", "proofing", "final", "delivered", "expired"]).optional(),
  lang: z.enum(["id", "en"]).default("id"),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const gallery = await getGalleryById(id);
  if (!gallery) return NextResponse.json({ error: "Gallery not found" }, { status: 404 });

  const isOwner = gallery.userId === user.id;
  const isStaffOrAdmin = user.role === "staff" || user.role === "admin";
  if (!isOwner && !isStaffOrAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update" }, { status: 400 });

  const nowIso = new Date().toISOString();
  const data = parsed.data;

  if (data.action === "submitSelection") {
    gallery.selectionSubmitted = true;
    gallery.selectionSubmittedAt = nowIso;
    gallery.updatedAt = nowIso;
    await saveGallery(gallery);
    return NextResponse.json({ gallery });
  }

  if (data.action === "updateShare") {
    gallery.shareEnabled = data.shareEnabled ?? gallery.shareEnabled;
    gallery.sharePassword = data.sharePassword !== undefined ? data.sharePassword : gallery.sharePassword;
    gallery.shareAllowDownloads = data.shareAllowDownloads ?? gallery.shareAllowDownloads;
    gallery.shareExpiresAt = data.shareExpiresAt ?? gallery.shareExpiresAt;
    gallery.updatedAt = nowIso;
    await saveGallery(gallery);
    return NextResponse.json({ gallery });
  }

  if (data.action === "extendExpiry") {
    const settings = await getSettings();
    const invoice = await createPaymentInvoice({
      externalId: `gal-ext-${gallery.id}-${Date.now()}`,
      userId: user.id,
      type: "gallery_extension",
      amount: settings.galleryExtensionPrice,
      payerEmail: user.email,
      description: `CommercialLab 30 Day Gallery Extension (${gallery.bookingCode})`,
      lang: data.lang,
      successPath: `/${data.lang}/client/galleries/${gallery.id}`,
      failurePath: `/${data.lang}/client/galleries/${gallery.id}`,
      metadata: { galleryId: gallery.id },
    });
    return NextResponse.json({ invoice });
  }

  if (data.action === "setStatus" && isStaffOrAdmin && data.status) {
    gallery.status = data.status;
    if (data.status === "delivered" && !gallery.deliveredAt) {
      gallery.deliveredAt = nowIso;
    }
    gallery.updatedAt = nowIso;
    await saveGallery(gallery);
    await addAuditLog({
      actorId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: "GALLERY_STATUS",
      targetType: "gallery",
      targetId: gallery.id,
      summary: `Set gallery ${gallery.bookingCode} status to ${data.status}.`,
    });
    return NextResponse.json({ gallery });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

