import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getAllPromos, getSettings } from "@/lib/db/repositories";
import { AdminPricingClient } from "@/components/admin/AdminPricingClient";

export const dynamic = "force-dynamic";

export default async function AdminPricingPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const [promos, settings] = await Promise.all([getAllPromos(), getSettings()]);

  return <AdminPricingClient lang={lang} dict={dict} initialPromos={promos} settings={settings} />;
}

