"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import type { Dictionary, Locale } from "@/lib/i18n";

interface SiteShellProps {
  lang: Locale;
  dict: Dictionary;
  userRole?: "client" | "staff" | "admin" | null;
  userName?: string | null;
  children: React.ReactNode;
}

export function SiteShell({
  lang,
  dict,
  userRole,
  userName,
  children,
}: SiteShellProps) {
  const pathname = usePathname() || "";
  const isPortal =
    pathname.startsWith(`/${lang}/client`) ||
    pathname.startsWith(`/${lang}/staff`) ||
    pathname.startsWith(`/${lang}/admin`);

  if (isPortal) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header lang={lang} dict={dict} userRole={userRole} userName={userName} />
      <main className="flex-1 min-w-0">{children}</main>
      <Footer lang={lang} dict={dict} />
      <FloatingWhatsApp lang={lang} />
    </div>
  );
}

