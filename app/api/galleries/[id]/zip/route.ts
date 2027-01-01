import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getGalleryById, getGalleryFiles } from "@/lib/db/repositories";
import { buildZipBuffer, type ZipEntryInput } from "@/lib/zipBuilder";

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
  const folder = searchParams.get("folder");

  const allFiles = await getGalleryFiles(id);
  const selected = folder ? allFiles.filter((f) => f.folder === folder) : allFiles;

  const entries: ZipEntryInput[] = [
    {
      name: "README.txt",
      data: Buffer.from(
        `CommercialLab Jakarta Delivery Archive\nBooking: ${gallery.bookingCode}\nGallery: ${gallery.title.en}\nFolder: ${folder || "All"}\nFiles: ${selected.length}\n`,
        "utf8"
      ),
    },
  ];

  const publicDir = path.join(process.cwd(), "public");
  for (const file of selected) {
    const safeName = `${file.folder}/${file.name}`;
    if (file.url.startsWith("/images/") || file.url.startsWith("/audio/")) {
      const localPath = path.join(publicDir, file.url.replace(/^\//, ""));
      if (fs.existsSync(localPath)) {
        entries.push({ name: safeName, data: fs.readFileSync(localPath) });
        continue;
      }
    }
    entries.push({
      name: `${safeName}.txt`,
      data: Buffer.from(`File reference: ${file.name}\nSource: ${file.url}\n`, "utf8"),
    });
  }

  const zipBuffer = buildZipBuffer(entries);
  const suffix = folder ? `-${folder}` : "";
  return new NextResponse(new Uint8Array(zipBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="CommercialLab-${gallery.bookingCode}${suffix}.zip"`,
    },
  });
}

