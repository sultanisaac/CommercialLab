import React from "react";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";

export default function LocaleNotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 text-center">
      <p className="eyebrow text-umber">404</p>
      <h1 className="heading-xl mt-3 font-medium text-charcoal">
        Halaman tidak ditemukan / Page not found
      </h1>
      <p className="mt-4 text-sm text-umber">
        Tautan yang Anda tuju mungkin sudah berpindah. / The page you are looking for is not available.
      </p>
      <div className="mt-8 flex justify-center">
        <LocalizedLink href="/" className={getButtonClasses("primary", "md")}>
          CommercialLab Home
        </LocalizedLink>
      </div>
    </section>
  );
}

