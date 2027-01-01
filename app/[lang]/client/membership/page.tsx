import React from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getCurrentSessionUser, sanitizeUser } from "@/lib/auth";
import { MembershipClient } from "@/components/client/MembershipClient";

export const dynamic = "force-dynamic";

export default async function ClientMembershipPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const user = await getCurrentSessionUser();
  if (!user) return null;

  return <MembershipClient lang={lang} dict={dict} user={sanitizeUser(user)} />;
}

