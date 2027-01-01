"use client";

import React, { Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, User } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { LocalizedLink } from "./LocalizedLink";
import { LanguageToggle } from "./LanguageToggle";
import { getButtonClasses } from "@/components/ui/Button";
import type { Dictionary, Locale } from "@/lib/i18n";

interface HeaderProps {
  lang: Locale;
  dict: Dictionary;
  userRole?: "client" | "staff" | "admin" | null;
  userName?: string | null;
}

export function Header({ lang, dict, userRole: initialRole, userName: initialName }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userRole, setUserRole] = useState<"client" | "staff" | "admin" | null>(initialRole ?? null);
  const [userName, setUserName] = useState<string | null>(initialName ?? null);
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled) return;
        if (d?.user) {
          setUserRole(d.user.role);
          setUserName(d.user.name);
        } else {
          setUserRole(null);
          setUserName(null);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const navLinks = [
    { href: "/studios", label: dict.nav.studios },
    { href: "/gear", label: dict.nav.gear },
    { href: "/pricing", label: dict.nav.pricing },
    { href: "/packages", label: dict.nav.packages },
    { href: "/portfolio", label: dict.nav.portfolio },
    { href: "/guides", label: dict.nav.guides },
    { href: "/contact", label: dict.nav.contact },
  ];

  const portalHref =
    userRole === "admin" ? "/admin" : userRole === "staff" ? "/staff" : "/client";

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-mist bg-ivory/95 backdrop-blur-md no-print">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <LocalizedLink href="/" lang={lang} className="shrink-0 min-w-0">
            <BrandLogo compact />
          </LocalizedLink>

          <nav
            aria-label="Primary navigation"
            className="hidden xl:flex items-center gap-6 text-sm font-medium text-umber"
          >
            {navLinks.map((item) => {
              const active = pathname?.startsWith(`/${lang}${item.href}`);
              return (
                <LocalizedLink
                  key={item.href}
                  href={item.href}
                  lang={lang}
                  className={`transition-colors hover:text-charcoal ${
                    active ? "text-charcoal underline underline-offset-8 decoration-sandstone decoration-2" : ""
                  }`}
                >
                  {item.label}
                </LocalizedLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Suspense fallback={<div className="h-7 w-16 rounded-full bg-bone" />}>
              <LanguageToggle lang={lang} />
            </Suspense>

            {userRole ? (
              <LocalizedLink
                href={portalHref}
                lang={lang}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-mist bg-linen px-3.5 py-2 text-xs font-medium text-charcoal hover:bg-bone transition-colors"
              >
                <User className="h-3.5 w-3.5" />
                <span className="max-w-[110px] truncate">{userName || dict.nav.portal}</span>
              </LocalizedLink>
            ) : (
              <LocalizedLink
                href="/login"
                lang={lang}
                className="hidden sm:inline-flex items-center rounded-full px-3 py-2 text-sm font-medium text-charcoal hover:bg-bone transition-colors"
              >
                {dict.nav.login}
              </LocalizedLink>
            )}

            <div className="hidden md:block shrink-0">
              <LocalizedLink
                href="/book"
                lang={lang}
                className={getButtonClasses("primary", "sm")}
              >
                {dict.nav.bookNow}
              </LocalizedLink>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={dict.nav.menu}
              aria-expanded={menuOpen}
              className="inline-flex xl:hidden h-10 w-10 items-center justify-center rounded-full border border-mist bg-linen text-charcoal hover:bg-bone cursor-pointer shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div
          className="fixed inset-0 z-50 bg-ivory flex flex-col xl:hidden overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={dict.nav.menu}
        >
          <div className="flex h-16 items-center justify-between border-b border-mist px-4 shrink-0">
            <LocalizedLink href="/" lang={lang} onClick={() => setMenuOpen(false)}>
              <BrandLogo compact />
            </LocalizedLink>
            <div className="flex items-center gap-2">
              <Suspense fallback={null}>
                <LanguageToggle lang={lang} />
              </Suspense>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={dict.nav.close}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-mist bg-linen text-charcoal cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 px-4 py-6 flex flex-col justify-between gap-8">
            <nav className="flex flex-col divide-y divide-mist">
              {[
                ...navLinks,
                { href: "/services", label: dict.nav.services },
                { href: "/industries", label: dict.nav.industries },
                { href: "/process", label: dict.nav.process },
                { href: "/faq", label: dict.nav.faq },
                { href: "/policies", label: dict.nav.policies },
                { href: "/about", label: dict.nav.about },
              ].map((item) => (
                <LocalizedLink
                  key={item.href}
                  href={item.href}
                  lang={lang}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[48px] items-center justify-between py-3 font-serif text-2xl text-charcoal hover:text-umber"
                >
                  <span>{item.label}</span>
                  <span className="text-sandstone text-base">&rarr;</span>
                </LocalizedLink>
              ))}
            </nav>

            <div className="flex flex-col gap-3 pb-safe">
              <LocalizedLink
                href="/book"
                lang={lang}
                onClick={() => setMenuOpen(false)}
                className={getButtonClasses("primary", "lg", true)}
              >
                {dict.nav.bookNow}
              </LocalizedLink>
              {userRole ? (
                <LocalizedLink
                  href={portalHref}
                  lang={lang}
                  onClick={() => setMenuOpen(false)}
                  className={getButtonClasses("secondary", "lg", true)}
                >
                  {dict.nav.portal} ({userName || userRole})
                </LocalizedLink>
              ) : (
                <LocalizedLink
                  href="/login"
                  lang={lang}
                  onClick={() => setMenuOpen(false)}
                  className={getButtonClasses("secondary", "lg", true)}
                >
                  {dict.nav.login}
                </LocalizedLink>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

