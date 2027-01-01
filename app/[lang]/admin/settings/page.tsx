import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getAuditLogs, getSettings } from "@/lib/db/repositories";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const [settings, auditLogs] = await Promise.all([getSettings(), getAuditLogs(30)]);

  return (
    <AdminSettingsClient
      lang={lang}
      dict={dict}
      initialSettings={settings}
      auditLogs={auditLogs}
    />
  );
}

