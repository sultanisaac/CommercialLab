import React from "react";
import { notFound } from "next/navigation";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getCurrentSessionUser } from "@/lib/auth";
import {
  getFileComments,
  getGalleryById,
  getGalleryFiles,
} from "@/lib/db/repositories";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { GalleryViewer } from "@/components/gallery/GalleryViewer";

export const dynamic = "force-dynamic";

export default async function ClientGalleryDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang: rawLang, id } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const user = await getCurrentSessionUser();
  if (!user) return null;

  const gallery = await getGalleryById(id);
  if (!gallery || (gallery.userId !== user.id && user.role !== "admin" && user.role !== "staff")) {
    notFound();
  }

  const files = await getGalleryFiles(id);
  const commentsByFile: Record<string, Awaited<ReturnType<typeof getFileComments>>> = {};
  await Promise.all(
    files.map(async (f) => {
      commentsByFile[f.id] = await getFileComments(f.id);
    })
  );

  return (
    <div className="space-y-4">
      <LocalizedLink href="/client/galleries" lang={lang} className="text-xs font-medium text-umber hover:text-charcoal">
        &larr; {dict.clientPortal.nav.galleries}
      </LocalizedLink>
      <GalleryViewer
        lang={lang}
        dict={dict}
        initialGallery={gallery}
        initialFiles={files}
        initialComments={commentsByFile}
        isStaffOrAdmin={user.role === "admin" || user.role === "staff"}
      />
    </div>
  );
}

