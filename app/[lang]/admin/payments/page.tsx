import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getAllInvoices } from "@/lib/db/repositories";
import { AdminPaymentsClient } from "@/components/admin/AdminPaymentsClient";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const invoices = await getAllInvoices();

  return <AdminPaymentsClient lang={lang} dict={dict} initialInvoices={invoices} />;
}

