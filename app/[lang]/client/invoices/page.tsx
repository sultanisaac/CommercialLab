import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getCurrentSessionUser, sanitizeUser } from "@/lib/auth";
import { getAllInvoices } from "@/lib/db/repositories";
import { InvoicesClient } from "@/components/client/InvoicesClient";

export const dynamic = "force-dynamic";

export default async function ClientInvoicesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const user = await getCurrentSessionUser();
  if (!user) return null;

  const all = await getAllInvoices();
  const mine = all.filter((i) => i.userId === user.id || user.role === "admin");

  return <InvoicesClient lang={lang} dict={dict} invoices={mine} user={sanitizeUser(user)} />;
}

