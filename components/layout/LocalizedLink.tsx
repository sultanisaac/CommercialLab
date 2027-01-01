"use client";

import React from "react";
import Link, { type LinkProps } from "next/link";
import { useParams } from "next/navigation";
import { localizePath, normalizeLocale, type Locale } from "@/lib/i18n";

export interface LocalizedLinkProps extends Omit<LinkProps, "href"> {
  href: string;
  lang?: Locale;
  className?: string;
  children: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  "aria-label"?: string;
  target?: string;
  rel?: string;
}

export function LocalizedLink({
  href,
  lang,
  className,
  children,
  ...rest
}: LocalizedLinkProps) {
  const params = useParams();
  const activeLang = lang ?? normalizeLocale(typeof params?.lang === "string" ? params.lang : undefined);
  const localizedHref = localizePath(activeLang, href);

  return (
    <Link href={localizedHref} className={className} {...rest}>
      {children}
    </Link>
  );
}

