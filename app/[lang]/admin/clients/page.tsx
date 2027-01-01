import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getAllBookings, getAllUsers, getQuoteLeads } from "@/lib/db/repositories";
import { AdminClientsClient, type AdminClientRow } from "@/components/admin/AdminClientsClient";

export const dynamic = "force-dynamic";

export default async function AdminClientsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const [users, bookings, leads] = await Promise.all([
    getAllUsers(),
    getAllBookings(),
    getQuoteLeads(),
  ]);

  const clients: AdminClientRow[] = users
    .filter((u) => u.role === "client")
    .map((u) => {
      const userBookings = bookings.filter((b) => b.userId === u.id);
      const ltv = userBookings
        .filter((b) => b.paymentStatus === "paid" || b.paymentStatus === "partial")
        .reduce((sum, b) => sum + b.pricing.amountDueNow, 0);
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        company: u.company,
        tier: u.tier,
        creditsHours: u.creditsHours,
        totalBookedHours: u.totalBookedHours,
        lifetimeValue: ltv,
        bookingsCount: userBookings.length,
        notes: u.notes || "",
        tags: u.tags || [],
      };
    });

  return <AdminClientsClient lang={lang} dict={dict} initialClients={clients} leads={leads} />;
}

