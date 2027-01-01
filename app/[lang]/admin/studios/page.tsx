import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getStudios } from "@/lib/db/repositories";
import { AdminStudiosClient } from "@/components/admin/AdminStudiosClient";

export const dynamic = "force-dynamic";

export default async function AdminStudiosPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const studios = await getStudios(true);

  return <AdminStudiosClient lang={lang} dict={dict} initialStudios={studios} />;
}

