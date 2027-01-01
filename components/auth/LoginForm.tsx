"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Copy, Check, ArrowRight, LogIn } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import type { Dictionary, Locale } from "@/lib/i18n";

interface LoginClientProps {
  lang: Locale;
  dict: Dictionary;
}

const DEMO_ACCOUNTS = [
  {
    role: "client" as const,
    email: "client@commerciallab.id",
    pass: "Client123!",
    descId: "2 booking akan datang, 1 riwayat, 2 galeri, 6 jam kredit, Silver",
    descEn: "2 upcoming bookings, 1 past, 2 galleries, 6 credit hours, Silver",
  },
  {
    role: "staff" as const,
    email: "staff@commerciallab.id",
    pass: "Staff123!",
    descId: "Jadwal sesi hari ini, antrean check in, 1 galeri siap unggah",
    descEn: "Today assigned sessions, check in queue, 1 gallery awaiting upload",
  },
  {
    role: "admin" as const,
    email: "admin@commerciallab.id",
    pass: "Admin123!",
    descId: "KPI 30 hari, kalender master, CRUD studio & alat, laporan",
    descEn: "30 day KPIs, master calendar, studio & gear CRUD, reports",
  },
];

export function LoginForm({ lang, dict }: LoginClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [instantRole, setInstantRole] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [copiedRole, setCopiedRole] = useState<string | null>(null);

  const performLogin = async (loginEmail: string, loginPassword: string, fromDemoRole?: string) => {
    setLoading(true);
    if (fromDemoRole) setInstantRole(fromDemoRole);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || (lang === "id" ? "Email atau kata sandi salah." : "Invalid email or password."));
        setLoading(false);
        setInstantRole(null);
        return;
      }

      const role = data.user.role as "client" | "staff" | "admin";
      // When using instant demo login for a specific role, land directly in that role's portal
      if (!fromDemoRole && nextParam && nextParam.startsWith(`/${lang}/`)) {
        router.push(nextParam);
      } else {
        router.push(`/${lang}/${role}`);
      }
      router.refresh();
    } catch {
      setError(lang === "id" ? "Terjadi kesalahan jaringan." : "Network error. Please try again.");
      setLoading(false);
      setInstantRole(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  const handleInstantDemoLogin = async (acc: (typeof DEMO_ACCOUNTS)[number]) => {
    setEmail(acc.email);
    setPassword(acc.pass);
    await performLogin(acc.email, acc.pass, acc.role);
  };

  const handleCopy = async (text: string, role: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRole(role);
      setTimeout(() => setCopiedRole(null), 1500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const roleLabel = (role: "client" | "staff" | "admin") => {
    if (role === "client") return dict.auth.roleClient;
    if (role === "staff") return dict.auth.roleStaff;
    return dict.auth.roleAdmin;
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:py-16">
      <div className="text-center mb-8">
        <p className="eyebrow text-umber">{dict.nav.portal}</p>
        <h1 className="heading-lg mt-2 font-medium text-charcoal">{dict.auth.loginTitle}</h1>
        <p className="mt-2 text-sm text-umber">{dict.auth.loginSubtitle}</p>
      </div>

      <Card surface="linen">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error ? (
            <div
              role="alert"
              className="rounded-xl border border-brick/40 bg-brick/10 px-4 py-3 text-sm text-brick"
            >
              {error}
            </div>
          ) : null}

          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
              {dict.auth.email}
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="client@commerciallab.id"
              className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal placeholder:text-taupe focus:border-charcoal focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
              {dict.auth.password}
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal placeholder:text-taupe focus:border-charcoal focus:outline-none"
            />
          </div>

          <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading}>
            {loading && !instantRole ? dict.common.loading : dict.auth.signIn}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-umber">
          {dict.auth.noAccount}{" "}
          <LocalizedLink href="/register" lang={lang} className="font-medium text-charcoal underline underline-offset-4">
            {dict.auth.signUp}
          </LocalizedLink>
        </p>
      </Card>

      <Card surface="ivory" className="mt-6">
        <div className="mb-4">
          <p className="eyebrow text-umber">{dict.auth.demoTitle}</p>
          <p className="mt-1 text-xs text-umber">{dict.auth.demoSubtitle}</p>
        </div>

        <div className="space-y-3">
          {DEMO_ACCOUNTS.map((acc) => {
            const isLoggingThis = instantRole === acc.role;
            return (
              <div
                key={acc.role}
                className="rounded-xl border border-mist bg-linen p-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={acc.role === "admin" ? "dark" : acc.role === "staff" ? "navy" : "sandstone"}>
                      {roleLabel(acc.role)}
                    </Badge>
                    <span className="text-xs font-medium text-charcoal break-all">{acc.email}</span>
                  </div>
                  <p className="text-xs text-umber">
                    {dict.auth.password}: <code className="rounded bg-ivory px-1.5 py-0.5 text-charcoal">{acc.pass}</code>
                  </p>
                  <p className="text-xs text-umber">{lang === "id" ? acc.descId : acc.descEn}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(`${acc.email} / ${acc.pass}`, acc.role)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-mist bg-ivory px-3 py-1.5 text-xs font-medium text-charcoal hover:bg-bone cursor-pointer"
                  >
                    {copiedRole === acc.role ? <Check className="h-3.5 w-3.5 text-olive" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedRole === acc.role ? dict.common.copied : dict.common.copy}</span>
                  </button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={loading}
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.pass);
                      setError("");
                    }}
                  >
                    {dict.auth.fill}
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={loading}
                    onClick={() => handleInstantDemoLogin(acc)}
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    {isLoggingThis ? dict.auth.signingIn : dict.auth.instantLogin}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
