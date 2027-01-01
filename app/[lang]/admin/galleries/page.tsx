import React from "react";
import { Eye, Download, ExternalLink } from "lucide-react";
import { formatDate, getDictionary, normalizeLocale, pickLocalized } from "@/lib/i18n";
import { getAllGalleries, getGalleryFiles } from "@/lib/db/repositories";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { LocalizedLink } from "@/components/layout/LocalizedLink";

export const dynamic = "force-dynamic";

export default async function AdminGalleriesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const galleries = await getAllGalleries();

  const stats = await Promise.all(
    galleries.map(async (g) => {
      const files = await getGalleryFiles(g.id);
      const views = files.reduce((s, f) => s + f.views, 0);
      const downloads = files.reduce((s, f) => s + f.downloads, 0);
      return { gallery: g, fileCount: files.length, views, downloads };
    })
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow text-umber">{dict.adminPortal.title}</p>
        <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.adminPortal.nav.galleries}</h1>
      </div>

      <div className="space-y-3">
        {stats.map(({ gallery, fileCount, views, downloads }) => (
          <Card key={gallery.id} surface="linen" className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="dark">{gallery.bookingCode}</Badge>
                <Badge tone={getStatusTone(gallery.status)}>{gallery.status}</Badge>
                {gallery.shareEnabled ? <Badge tone="navy">Shared</Badge> : null}
              </div>
              <h2 className="font-serif text-xl font-medium text-charcoal">
                {pickLocalized(gallery.title, lang)}
              </h2>
              <p className="text-xs text-umber">
                {gallery.clientName} · {fileCount} files · Expires {formatDate(gallery.expiresAt, lang)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0 text-xs">
              <span className="inline-flex items-center gap-1 text-charcoal font-medium">
                <Eye className="h-4 w-4 text-umber" />
                {views} views
              </span>
              <span className="inline-flex items-center gap-1 text-charcoal font-medium">
                <Download className="h-4 w-4 text-umber" />
                {downloads} downloads
              </span>
              <LocalizedLink
                href={`/client/galleries/${gallery.id}`}
                lang={lang}
                className="inline-flex items-center gap-1 text-navy font-medium hover:underline"
              >
                Inspect <ExternalLink className="h-3.5 w-3.5" />
              </LocalizedLink>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

