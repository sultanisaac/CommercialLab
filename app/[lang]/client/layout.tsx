import React from "react";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Images,
  Receipt,
  Award,
  UserCircle,
} from "lucide-react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getCurrentSessionUser } from "@/lib/auth";
import { PortalShell } from "@/components/layout/PortalShell";

export const dynamic = "force-dynamic";

export default async function ClientPortalLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const user = await getCurrentSessionUser();

  if (!user) redirect(`/${lang}/login?next=/${lang}/client`);
  if (user.role !== "client" && user.role !== "admin") redirect(`/${lang}/noAccess`);

  const navItems = [
    { href: "/client", label: dict.clientPortal.nav.dashboard, icon: <LayoutDashboard className="h-4 w-4" /> },
    { href: "/client/bookings", label: dict.clientPortal.nav.bookings, icon: <CalendarDays className="h-4 w-4" /> },
    { href: "/client/galleries", label: dict.clientPortal.nav.galleries, icon: <Images className="h-4 w-4" /> },
    { href: "/client/invoices", label: dict.clientPortal.nav.invoices, icon: <Receipt className="h-4 w-4" /> },
    { href: "/client/membership", label: dict.clientPortal.nav.membership, icon: <Award className="h-4 w-4" /> },
    { href: "/client/profile", label: dict.clientPortal.nav.profile, icon: <UserCircle className="h-4 w-4" /> },
  ];

  return (
    <PortalShell
      lang={lang}
      dict={dict}
      portalTitle={dict.clientPortal.title}
      theme="client"
      userName={user.name}
      userEmail={user.email}
      navItems={navItems}
    >
      {children}
    </PortalShell>
  );
}

