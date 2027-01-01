"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { useDictionary } from "@/components/layout/DictionaryProvider";

export default function RegisterPage() {
  const { lang, dict } = useDictionary();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, company, password, lang }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        setLoading(false);
        return;
      }
      router.push(`/${lang}/client`);
      router.refresh();
    } catch {
      setError(lang === "id" ? "Gagal membuat akun." : "Unable to register right now.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:py-16">
      <div className="text-center mb-8">
        <p className="eyebrow text-umber">{dict.nav.register}</p>
        <h1 className="heading-lg mt-2 font-medium text-charcoal">{dict.auth.registerTitle}</h1>
        <p className="mt-2 text-sm text-umber">{dict.auth.registerSubtitle}</p>
      </div>

      <Card surface="linen">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error ? (
            <div role="alert" className="rounded-xl border border-brick/40 bg-brick/10 px-4 py-3 text-sm text-brick">
              {error}
            </div>
          ) : null}

          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
              {dict.auth.fullName}
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal focus:border-charcoal focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
              {dict.auth.email}
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal focus:border-charcoal focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-phone" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
              {dict.auth.phone}
            </label>
            <input
              id="reg-phone"
              type="tel"
              required
              placeholder="+62 812..."
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal focus:border-charcoal focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-company" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
              {dict.auth.company}
            </label>
            <input
              id="reg-company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal focus:border-charcoal focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-pass" className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1.5">
              {dict.auth.password}
            </label>
            <input
              id="reg-pass"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-mist bg-ivory px-4 py-3 text-charcoal focus:border-charcoal focus:outline-none"
            />
          </div>

          <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading}>
            {loading ? dict.common.loading : dict.auth.signUp}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-umber">
          {dict.auth.haveAccount}{" "}
          <LocalizedLink href="/login" lang={lang} className="font-medium text-charcoal underline underline-offset-4">
            {dict.auth.signIn}
          </LocalizedLink>
        </p>
      </Card>
    </div>
  );
}

