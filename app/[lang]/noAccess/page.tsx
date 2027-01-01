import React from "react";
import { ShieldAlert } from "lucide-react";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { getCurrentSessionUser } from "@/lib/auth";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default async function NoAccessPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);
  const user = await getCurrentSessionUser();
  const targetPortal = user ? `/${user.role}` : "/login";

  return (
    <div className="mx-auto max-w-lg px-4 py-20">
      <Card surface="linen" className="text-center space-y-4">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-brick/15 text-brick">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="heading-lg font-medium text-charcoal">{dict.auth.noAccessTitle}</h1>
        <p className="text-sm text-umber">{dict.auth.noAccessDesc}</p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <LocalizedLink href={targetPortal} lang={lang} className={getButtonClasses("primary", "md")}>
            {user ? dict.auth.goOwnPortal : dict.auth.signIn}
          </LocalizedLink>
          <LocalizedLink href="/" lang={lang} className={getButtonClasses("secondary", "md")}>
            {dict.notFound.backHome}
          </LocalizedLink>
        </div>
      </Card>
    </div>
  );
}

