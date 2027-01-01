"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Award, Copy, Check, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatIDR, pickLocalized, type Dictionary, type Locale } from "@/lib/i18n";
import { LOYALTY_TIERS, MEMBERSHIP_CREDIT_PACKS } from "@/data/seed/servicesAndPackages";
import type { PublicUser } from "@/lib/auth";

export function MembershipClient({
  lang,
  dict,
  user,
}: {
  lang: Locale;
  dict: Dictionary;
  user: PublicUser;
}) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [buyingId, setBuyingId] = useState<string | null>(null);

  const buyPack = async (packId: string) => {
    setBuyingId(packId);
    const res = await fetch("/api/payments/voucher", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "membership", itemId: packId, lang }),
    });
    if (res.ok) {
      const data = await res.json();
      const url = data.invoice?.invoiceUrl as string;
      if (url?.startsWith("http")) window.location.href = url;
      else if (url) router.push(url);
    } else {
      setBuyingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-umber">{dict.clientPortal.title}</p>
        <h1 className="heading-lg mt-1 font-medium text-charcoal">{dict.clientPortal.nav.membership}</h1>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card surface="charcoal" className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="eyebrow text-sandstone">{user.tier} Tier</span>
            <Award className="h-5 w-5 text-sandstone" />
          </div>
          <p className="font-serif text-3xl font-semibold text-linen">
            {user.totalBookedHours} {dict.common.hours}
          </p>
          <p className="text-xs text-taupe">
            {lang === "id" ? "Total jam terbooking sepanjang waktu" : "Total lifetime booked studio hours"}
          </p>
        </Card>

        <Card surface="linen" className="space-y-2">
          <span className="eyebrow text-umber">{dict.clientPortal.creditsBalance}</span>
          <p className="font-serif text-3xl font-semibold text-charcoal">
            {user.creditsHours} {dict.common.hours}
          </p>
          <p className="text-xs text-umber">
            + {formatIDR(user.creditBalanceIdr)} {lang === "id" ? "saldo kredit" : "wallet credit"}
          </p>
        </Card>

        <Card surface="ivory" className="space-y-2">
          <span className="eyebrow text-umber">{dict.clientPortal.referralCode}</span>
          <div className="flex items-center justify-between gap-2 pt-1">
            <code className="font-mono text-xl font-semibold text-charcoal">{user.referralCode}</code>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(user.referralCode).catch(() => {});
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
            >
              {copied ? <Check className="h-3.5 w-3.5 text-olive" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? dict.common.copied : dict.common.copy}
            </Button>
          </div>
          <p className="text-xs text-umber">{dict.pricing.referralDesc}</p>
        </Card>
      </div>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-medium text-charcoal">{dict.pricing.membershipTitle}</h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {MEMBERSHIP_CREDIT_PACKS.map((pack) => (
            <Card key={pack.id} surface="linen" className="flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <Badge tone="olive">
                  <Sparkles className="h-3 w-3" />
                  Save {pack.savingsPercent}%
                </Badge>
                <h3 className="font-serif text-2xl font-medium text-charcoal">
                  {pickLocalized(pack.name, lang)}
                </h3>
                <p className="text-xs text-umber">{pickLocalized(pack.desc, lang)}</p>
                <p className="font-serif text-3xl font-semibold text-charcoal">
                  {formatIDR(pack.price)}
                </p>
              </div>
              <Button
                type="button"
                variant="primary"
                fullWidth
                disabled={buyingId === pack.id}
                onClick={() => buyPack(pack.id)}
              >
                {buyingId === pack.id ? dict.common.loading : dict.nav.bookNow}
              </Button>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-medium text-charcoal">{dict.pricing.tiersTitle}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {LOYALTY_TIERS.map((t) => (
            <Card
              key={t.tier}
              surface={user.tier === t.tier ? "linen" : "ivory"}
              className={`space-y-2 ${user.tier === t.tier ? "ring-2 ring-charcoal" : ""}`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl font-medium text-charcoal">{t.tier}</h3>
                {user.tier === t.tier ? <Badge tone="olive">Current</Badge> : null}
              </div>
              <p className="text-xs font-semibold text-olive">
                {t.discountPercent}% off · {t.thresholdHours}+ {dict.common.hours}
              </p>
              <p className="text-xs text-umber">{pickLocalized(t.perks, lang)}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

