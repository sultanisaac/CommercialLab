"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { PublicUser } from "@/lib/auth";

export function ProfileForm({
  lang,
  dict,
  user,
}: {
  lang: Locale;
  dict: Dictionary;
  user: PublicUser;
}) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [company, setCompany] = useState(user.company || "");
  const [npwp, setNpwp] = useState(user.npwp || "");
  const [prefLang, setPrefLang] = useState<Locale>(user.lang);
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          company,
          npwp,
          lang: prefLang,
          newPassword: newPassword.trim() ? newPassword : undefined,
        }),
      });
      if (res.ok) {
        setSavedMsg(dict.common.saved);
        setNewPassword("");
        if (prefLang !== lang) {
          router.replace(`/${prefLang}/client/profile`);
        } else {
          router.refresh();
        }
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <p className="eyebrow text-umber">{dict.clientPortal.title}</p>
        <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.clientPortal.nav.profile}</h1>
      </div>

      <Card surface="linen">
        <form onSubmit={handleSave} className="space-y-4">
          {savedMsg ? (
            <div className="rounded-xl border border-olive/35 bg-olive/10 px-4 py-2.5 text-xs text-olive">
              {savedMsg}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
                {dict.auth.fullName}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
                {dict.auth.phone}
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
                {dict.booking.company}
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
                {dict.booking.npwp}
              </label>
              <input
                type="text"
                value={npwp}
                onChange={(e) => setNpwp(e.target.value)}
                className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
                {lang === "id" ? "Bahasa Utama" : "Preferred Language"}
              </label>
              <select
                value={prefLang}
                onChange={(e) => setPrefLang(e.target.value as Locale)}
                className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5"
              >
                <option value="id">Bahasa Indonesia (ID)</option>
                <option value="en">English (EN)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
                {lang === "id" ? "Kata Sandi Baru (opsional)" : "New Password (optional)"}
              </label>
              <input
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? dict.common.saving : dict.common.save}
          </Button>
        </form>
      </Card>
    </div>
  );
}

