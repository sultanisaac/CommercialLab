import React from "react";
import { notFound } from "next/navigation";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getInvoiceById } from "@/lib/db/repositories";
import { MockPaymentClient } from "@/components/booking/MockPaymentClient";

export const dynamic = "force-dynamic";

export default async function MockPayPage({
  params,
}: {
  params: Promise<{ lang: string; invoiceId: string }>;
}) {
  const { lang: rawLang, invoiceId } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const invoice = await getInvoiceById(invoiceId);
  if (!invoice) notFound();

  return <MockPaymentClient lang={lang} dict={dict} invoice={invoice} />;
}

