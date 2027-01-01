import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getAllGear } from "@/lib/db/repositories";
import { AdminGearClient } from "@/components/admin/AdminGearClient";

export const dynamic = "force-dynamic";

export default async function AdminGearPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const gear = await getAllGear();

  return <AdminGearClient lang={lang} dict={dict} initialGear={gear} />;
}

