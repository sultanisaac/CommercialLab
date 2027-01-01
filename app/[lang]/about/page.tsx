import React from "react";
import Image from "next/image";
import { getDictionary, normalizeLocale } from "@/lib/i18n";
import { Card } from "@/components/ui/Card";
import { LocalizedLink } from "@/components/layout/LocalizedLink";
import { getButtonClasses } from "@/components/ui/Button";

const TEAM = [
  {
    name: "Andra Kusuma",
    roleId: "Pendiri & Direktur Operasional",
    roleEn: "Founder & Operations Director",
    bioId: "12 tahun menangani produksi kampanye komersial di Jakarta dan Singapura.",
    bioEn: "12 years producing commercial fashion and brand campaigns across Jakarta and Singapore.",
  },
  {
    name: "Reza Mahendra",
    roleId: "Manajer Studio & Teknisi Senior",
    roleEn: "Studio Manager & Lead Engineer",
    bioId: "Spesialis pencahayaan cinema, setup podcast 3 kamera, dan sistem siaran langsung.",
    bioEn: "Specialist in cinema lighting, 3 camera podcast setups, and live broadcast systems.",
  },
  {
    name: "Sinta Larasati",
    roleId: "Kepala Pasca Produksi & Galeri Klien",
    roleEn: "Head of Post Production & Client Delivery",
    bioId: "Memastikan kualitas warna, retouching, dan ketepatan waktu setiap galeri klien.",
    bioEn: "Oversees color fidelity, retouching quality, and turnaround across every client gallery.",
  },
];

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  const lang = normalizeLocale(rawLang);
  const dict = getDictionary(lang);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="eyebrow text-umber">{dict.nav.about}</p>
          <h1 className="heading-xl font-medium text-charcoal">
            {lang === "id"
              ? "Dibangun untuk produksi komersial modern di jantung Kemang"
              : "Built for modern commercial production in the heart of Kemang"}
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-umber">
            {lang === "id"
              ? "CommercialLab lahir dari kebutuhan brand, UMKM, kreator, dan agensi akan studio foto, video, serta podcast yang transparan soal harga, rapi secara teknis, dan langsung terhubung ke galeri pengiriman file."
              : "CommercialLab was created so Indonesian brands, UMKM, creators, and agencies can book commercial photo, video, and podcast stages with transparent Rupiah rates, cinema grade gear, and seamless client file delivery."}
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <LocalizedLink href="/book" lang={lang} className={getButtonClasses("primary", "md")}>
              {dict.nav.bookNow}
            </LocalizedLink>
            <LocalizedLink href="/contact" lang={lang} className={getButtonClasses("secondary", "md")}>
              {dict.nav.contact}
            </LocalizedLink>
          </div>
        </div>
        <div className="lg:col-span-6 relative aspect-[16/10] overflow-hidden rounded-2xl border border-mist">
          <Image
            src="/images/studioDaylight.jpg"
            alt="CommercialLab Kemang Studio"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </div>

      <section className="space-y-6">
        <h2 className="heading-lg font-medium text-charcoal">
          {lang === "id" ? "Tim di Balik Layar" : "Meet the Studio Team"}
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {TEAM.map((m) => (
            <Card key={m.name} surface="linen" className="space-y-2">
              <p className="eyebrow text-umber">{lang === "id" ? m.roleId : m.roleEn}</p>
              <h3 className="font-serif text-2xl font-medium text-charcoal">{m.name}</h3>
              <p className="text-sm text-umber">{lang === "id" ? m.bioId : m.bioEn}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

