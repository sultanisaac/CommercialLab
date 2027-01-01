import React from "react";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  CalendarRange,
  ClipboardList,
  Building2,
  Camera,
  Tag,
  Package,
  Users,
  Images,
  CreditCard,
  UserCheck,
  BarChart3,
  Settings,
} from "lucide-react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getCurrentSessionUser } from "@/lib/auth";
import { PortalShell } from "@/components/layout/PortalShell";

export const dynamic = "force-dynamic";

export default async function AdminPortalLayout({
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

  if (!user) redirect(`/${lang}/login?next=/${lang}/admin`);
  if (user.role !== "admin") redirect(`/${lang}/noAccess`);

  const navItems = [
    { href: "/admin", label: dict.adminPortal.nav.dashboard, icon: <LayoutDashboard className="h-4 w-4" /> },
    { href: "/admin/calendar", label: dict.adminPortal.nav.calendar, icon: <CalendarRange className="h-4 w-4" /> },
    { href: "/admin/bookings", label: dict.adminPortal.nav.bookings, icon: <ClipboardList className="h-4 w-4" /> },
    { href: "/admin/studios", label: dict.adminPortal.nav.studios, icon: <Building2 className="h-4 w-4" /> },
    { href: "/admin/gear", label: dict.adminPortal.nav.gear, icon: <Camera className="h-4 w-4" /> },
    { href: "/admin/pricing", label: dict.adminPortal.nav.pricing, icon: <Tag className="h-4 w-4" /> },
    { href: "/admin/packages", label: dict.adminPortal.nav.packages, icon: <Package className="h-4 w-4" /> },
    { href: "/admin/clients", label: dict.adminPortal.nav.clients, icon: <Users className="h-4 w-4" /> },
    { href: "/admin/galleries", label: dict.adminPortal.nav.galleries, icon: <Images className="h-4 w-4" /> },
    { href: "/admin/payments", label: dict.adminPortal.nav.payments, icon: <CreditCard className="h-4 w-4" /> },
    { href: "/admin/staff", label: dict.adminPortal.nav.staff, icon: <UserCheck className="h-4 w-4" /> },
    { href: "/admin/reports", label: dict.adminPortal.nav.reports, icon: <BarChart3 className="h-4 w-4" /> },
    { href: "/admin/settings", label: dict.adminPortal.nav.settings, icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <PortalShell
      lang={lang}
      dict={dict}
      portalTitle={dict.adminPortal.title}
      theme="admin"
      userName={user.name}
      userEmail={user.email}
      navItems={navItems}
    >
      {children}
    </PortalShell>
  );
}

