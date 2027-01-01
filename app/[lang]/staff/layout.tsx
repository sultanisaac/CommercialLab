import React from "react";
import { redirect } from "next/navigation";
import { CalendarClock, CalendarRange, QrCode, Camera, UploadCloud } from "lucide-react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getCurrentSessionUser } from "@/lib/auth";
import { PortalShell } from "@/components/layout/PortalShell";

export const dynamic = "force-dynamic";

export default async function StaffPortalLayout({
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

  if (!user) redirect(`/${lang}/login?next=/${lang}/staff`);
  if (user.role !== "staff" && user.role !== "admin") redirect(`/${lang}/noAccess`);

  const navItems = [
    { href: "/staff", label: dict.staffPortal.nav.today, icon: <CalendarClock className="h-4 w-4" /> },
    { href: "/staff/schedule", label: dict.staffPortal.nav.schedule, icon: <CalendarRange className="h-4 w-4" /> },
    { href: "/staff/checkin", label: dict.staffPortal.nav.checkin, icon: <QrCode className="h-4 w-4" /> },
    { href: "/staff/gear", label: dict.staffPortal.nav.gear, icon: <Camera className="h-4 w-4" /> },
    { href: "/staff/uploads", label: dict.staffPortal.nav.uploads, icon: <UploadCloud className="h-4 w-4" /> },
  ];

  return (
    <PortalShell
      lang={lang}
      dict={dict}
      portalTitle={dict.staffPortal.title}
      theme="staff"
      userName={user.name}
      userEmail={user.email}
      navItems={navItems}
    >
      {children}
    </PortalShell>
  );
}

