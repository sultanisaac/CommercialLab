"use client";

import React, { Suspense, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, MoreHorizontal, X, ExternalLink } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { LocalizedLink } from "./LocalizedLink";
import { LanguageToggle } from "./LanguageToggle";
import type { Dictionary, Locale } from "@/lib/i18n";

export interface PortalNavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

interface PortalShellProps {
  lang: Locale;
  dict: Dictionary;
  portalTitle: string;
  theme: "client" | "staff" | "admin";
  userName: string;
  userEmail: string;
  navItems: PortalNavItem[];
  children: React.ReactNode;
}

export function PortalShell({
  lang,
  dict,
  portalTitle,
  theme,
  userName,
  userEmail,
  navItems,
  children,
}: PortalShellProps) {
  const pathname = usePathname() || "";
  const router = useRouter();
  const [moreOpen, setMoreOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push(`/${lang}/login`);
      router.refresh();
    }
  };

  const isDarkSidebar = theme === "admin" || theme === "staff";
  const sidebarBg =
    theme === "admin"
      ? "bg-espresso text-linen border-cocoa dark-surface"
      : theme === "staff"
      ? "bg-charcoal text-linen border-cocoa dark-surface"
      : "bg-linen text-charcoal border-mist";

  const hasOverflow = navItems.length > 5;
  const primaryMobileItems = hasOverflow ? navItems.slice(0, 4) : navItems.slice(0, 5);
  const overflowMobileItems = hasOverflow ? navItems.slice(4) : [];

  const isActive = (href: string) => {
    const full = `/${lang}${href}`;
    const segments = href.split("/").filter(Boolean);
    if (segments.length <= 1) {
      return pathname === full;
    }
    return pathname === full || pathname.startsWith(`${full}/`);
  };

  return (
    <div className="min-h-screen flex bg-ivory text-charcoal">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r no-print ${sidebarBg}`}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-current/10 shrink-0">
          <LocalizedLink href="/" lang={lang}>
            <BrandLogo inverted={isDarkSidebar} compact />
          </LocalizedLink>
        </div>

        <div className="px-5 py-4 border-b border-current/10">
          <p className={`eyebrow ${isDarkSidebar ? "text-sandstone" : "text-umber"}`}>
            {portalTitle}
          </p>
          <p className="mt-1 text-sm font-semibold truncate">{userName}</p>
          <p className={`text-xs truncate ${isDarkSidebar ? "text-taupe" : "text-umber"}`}>
            {userEmail}
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <LocalizedLink
                key={item.href}
                href={item.href}
                lang={lang}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? isDarkSidebar
                      ? "bg-sandstone text-espresso"
                      : "bg-charcoal text-linen"
                    : isDarkSidebar
                    ? "text-linen/80 hover:bg-cocoa/60 hover:text-linen"
                    : "text-umber hover:bg-bone hover:text-charcoal"
                }`}
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </LocalizedLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-current/10 space-y-2.5 shrink-0">
          <LocalizedLink
            href="/"
            lang={lang}
            className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
              isDarkSidebar
                ? "text-taupe hover:bg-cocoa/60 hover:text-linen"
                : "text-umber hover:bg-bone hover:text-charcoal"
            }`}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>{lang === "id" ? "Situs Publik" : "Public Site"}</span>
          </LocalizedLink>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className={`w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
              isDarkSidebar
                ? "text-rose hover:bg-cocoa/60"
                : "text-brick hover:bg-brick/10"
            }`}
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{dict.nav.logout}</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Portal Header (always has ID / EN toggle + Logout) */}
        <header className="sticky top-0 z-30 h-16 border-b border-mist bg-ivory/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="lg:hidden">
              <LocalizedLink href="/" lang={lang}>
                <BrandLogo compact />
              </LocalizedLink>
            </div>
            <span className="hidden lg:inline-block eyebrow text-umber">{portalTitle}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Suspense fallback={null}>
              <LanguageToggle lang={lang} />
            </Suspense>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label={dict.nav.logout}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-mist bg-linen px-3 py-1.5 text-xs font-medium text-charcoal hover:bg-bone cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{dict.nav.logout}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 min-w-0 px-4 py-6 pb-24 lg:pb-10 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label={portalTitle}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-mist bg-ivory/98 backdrop-blur-md lg:hidden pb-safe no-print"
      >
        <div className="grid grid-cols-5 h-16">
          {primaryMobileItems.map((item) => {
            const active = isActive(item.href);
            return (
              <LocalizedLink
                key={item.href}
                href={item.href}
                lang={lang}
                className={`flex flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors ${
                  active ? "text-charcoal font-semibold" : "text-umber"
                }`}
              >
                <span className={active ? "text-charcoal" : "text-umber"}>{item.icon}</span>
                <span className="truncate max-w-full">{item.label}</span>
              </LocalizedLink>
            );
          })}
          {hasOverflow ? (
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className="flex flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium text-umber cursor-pointer"
            >
              <MoreHorizontal className="h-4 w-4" />
              <span>{dict.nav.more}</span>
            </button>
          ) : null}
        </div>
      </nav>

      {/* Mobile "More" Sheet */}
      {moreOpen ? (
        <div
          className="fixed inset-0 z-50 bg-espresso/60 flex items-end lg:hidden"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="w-full max-h-[80vh] rounded-t-3xl bg-ivory border-t border-mist overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-mist bg-linen">
              <p className="font-serif text-xl font-medium text-charcoal">{portalTitle}</p>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label={dict.nav.close}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-mist bg-ivory text-charcoal cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-4 space-y-1 pb-safe">
              {overflowMobileItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <LocalizedLink
                    key={item.href}
                    href={item.href}
                    lang={lang}
                    onClick={() => setMoreOpen(false)}
                    className={`flex min-h-[48px] items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                      active ? "bg-charcoal text-linen" : "text-charcoal hover:bg-linen"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </LocalizedLink>
                );
              })}
              <LocalizedLink
                href="/"
                lang={lang}
                onClick={() => setMoreOpen(false)}
                className="flex min-h-[48px] items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-umber hover:bg-linen"
              >
                <ExternalLink className="h-4 w-4" />
                <span>{lang === "id" ? "Kembali ke Situs Publik" : "Back to Public Site"}</span>
              </LocalizedLink>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

