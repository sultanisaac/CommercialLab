import React from "react";
import { ArrowRight, Images } from "lucide-react";
import { formatDate, getDictionary, normalizeLocale, pickLocalized } from "@/lib/i18n";
import { getCurrentSessionUser } from "@/lib/auth";
import { getAllGalleries, getGalleryFiles } from "@/lib/db/repositories";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export default async function ClientGalleriesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const user = await getCurrentSessionUser();
  if (!user) return null;

  const all = await getAllGalleries();
  const mine = all.filter((g) => g.userId === user.id || user.role === "admin");
  const counts = await Promise.all(mine.map((g) => getGalleryFiles(g.id).then((f) => f.length)));

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow text-umber">{dict.clientPortal.title}</p>
        <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.clientPortal.nav.galleries}</h1>
      </div>

      {mine.length === 0 ? (
        <EmptyState title={dict.common.noData} />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {mine.map((gal, idx) => (
            <Card key={gal.id} surface="linen" className="flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="dark">{gal.bookingCode}</Badge>
                  <Badge tone={getStatusTone(gal.status)}>
                    {dict.common.status[gal.status as keyof typeof dict.common.status] || gal.status}
                  </Badge>
                </div>
                <h2 className="font-serif text-2xl font-medium text-charcoal">
                  {pickLocalized(gal.title, lang)}
                </h2>
                <p className="text-xs text-umber flex items-center gap-1.5">
                  <Images className="h-3.5 w-3.5" />
                  {counts[idx]} files · {lang === "id" ? "Aktif hingga" : "Expires"} {formatDate(gal.expiresAt, lang)}
                </p>
              </div>
              <LocalizedLink
                href={`/client/galleries/${gal.id}`}
                lang={lang}
                className={getButtonClasses("primary", "sm", true)}
              >
                {lang === "id" ? "Buka Galeri" : "Open Gallery"}
                <ArrowRight className="h-4 w-4" />
              </LocalizedLink>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

