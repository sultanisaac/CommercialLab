import React, { Suspense } from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getAllGalleries } from "@/lib/db/repositories";
import { StaffUploadsClient } from "@/components/staff/StaffUploadsClient";

export const dynamic = "force-dynamic";

export default async function StaffUploadsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const galleries = await getAllGalleries();

  return (
    <Suspense fallback={<div className="p-8 text-sm text-umber">{dict.common.loading}</div>}>
      <StaffUploadsClient lang={lang} dict={dict} initialGalleries={galleries} />
    </Suspense>
  );
}

