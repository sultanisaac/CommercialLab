import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  addGalleryFile,
  getGalleryById,
  saveGallery,
  updateGalleryFile,
} from "@/lib/db/repositories";
import { getCurrentSessionUser } from "@/lib/auth";
import { getStorageProvider } from "@/lib/storage";
import type { GalleryFile } from "@/lib/types";

const createFileSchema = z.object({
  name: z.string().min(1).max(200),
  folder: z.enum(["Photos", "Videos", "Audio", "Raw", "Documents"]),
  fileType: z.enum(["photo", "video", "audio", "document"]),
  sizeBytes: z.number().int().min(100).default(4500000),
  resolution: z.string().optional(),
  fallbackUrl: z.string().optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentSessionUser();
  if (!user || (user.role !== "staff" && user.role !== "admin")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const gallery = await getGalleryById(id);
  if (!gallery) return NextResponse.json({ error: "Gallery not found" }, { status: 404 });

  const body = await request.json();
  const parsed = createFileSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid file payload" }, { status: 400 });

  const storage = getStorageProvider();
  const uploaded = await storage.uploadFile({
    fileName: parsed.data.name,
    contentType: "application/octet-stream",
    fallbackUrl: parsed.data.fallbackUrl,
    sizeBytes: parsed.data.sizeBytes,
  });

  const file: GalleryFile = {
    id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    galleryId: id,
    name: parsed.data.name,
    folder: parsed.data.folder,
    fileType: parsed.data.fileType,
    url: uploaded.url,
    previewUrl: uploaded.previewUrl,
    sizeBytes: uploaded.sizeBytes,
    resolution: parsed.data.resolution || (parsed.data.fileType === "photo" ? "6000 x 4000" : undefined),
    favorite: false,
    views: 0,
    downloads: 0,
    uploadedAt: new Date().toISOString(),
  };

  await addGalleryFile(id, file);
  if (gallery.status === "waitingFiles") {
    gallery.status = "proofing";
    gallery.updatedAt = new Date().toISOString();
    await saveGallery(gallery);
  }

  return NextResponse.json({ file, gallery }, { status: 201 });
}

const patchFileSchema = z.object({
  fileId: z.string().min(1),
  action: z.enum(["toggleFavorite", "trackView", "trackDownload"]),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const parsed = patchFileSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid file update" }, { status: 400 });

  const updated = await updateGalleryFile(id, parsed.data.fileId, (file) => {
    if (parsed.data.action === "toggleFavorite") {
      return { ...file, favorite: !file.favorite };
    }
    if (parsed.data.action === "trackView") {
      return { ...file, views: file.views + 1 };
    }
    return { ...file, downloads: file.downloads + 1 };
  });

  if (!updated) return NextResponse.json({ error: "File not found" }, { status: 404 });
  return NextResponse.json({ file: updated });
}

