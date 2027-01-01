import React, { Suspense } from "react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { LoginForm } from "@/components/auth/LoginForm";

export default async function LoginPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);

  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-umber">{dict.common.loading}</div>}>
      <LoginForm lang={lang} dict={dict} />
    </Suspense>
  );
}

