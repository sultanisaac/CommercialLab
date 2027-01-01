import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getPackages } from "@/lib/db/repositories";
import { AdminPackagesClient } from "@/components/admin/AdminPackagesClient";

export const dynamic = "force-dynamic";

export default async function AdminPackagesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const packages = await getPackages(true);

  return <AdminPackagesClient lang={lang} dict={dict} initialPackages={packages} />;
}

