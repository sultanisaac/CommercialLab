"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { UploadCloud, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { pickLocalized, type Dictionary, type Locale } from "@/lib/i18n";
import type { Gallery, GalleryFile } from "@/lib/types";

const SAMPLE_ASSETS = [
  { label: "Studio Daylight Still", url: "/images/studioDaylight.jpg", type: "photo" as const },
  { label: "Fashion Editorial Still", url: "/images/portfolioFashion.jpg", type: "photo" as const },
  { label: "Product Tabletop Still", url: "/images/studioProduct.jpg", type: "photo" as const },
  { label: "Podcast Master WAV", url: "/audio/podcastSample.wav", type: "audio" as const },
  { label: "Campaign Video Preview", url: "/images/studioCyclorama.jpg", type: "video" as const },
];

export function StaffUploadsClient({
  lang,
  dict,
  initialGalleries,
}: {
  lang: Locale;
  dict: Dictionary;
  initialGalleries: Gallery[];
}) {
  const searchParams = useSearchParams();
  const [galleries, setGalleries] = useState<Gallery[]>(initialGalleries);
  const [selectedId, setSelectedId] = useState(
    searchParams.get("gallery") || initialGalleries[0]?.id || ""
  );
  const [folder, setFolder] = useState<GalleryFile["folder"]>("Photos");
  const [assetIdx, setAssetIdx] = useState(0);
  const [customName, setCustomName] = useState("SORA_HERO_01_FINAL.jpg");
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const activeGal = galleries.find((g) => g.id === selectedId) || galleries[0];

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGal) return;
    setUploading(true);
    setProgress(25);
    setMessage("");

    const asset = SAMPLE_ASSETS[assetIdx];
    try {
      setTimeout(() => setProgress(65), 150);
      const res = await fetch(`/api/galleries/${activeGal.id}/files`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: customName.trim() || `Deliverable_${Date.now()}.jpg`,
          folder,
          fileType: asset.type,
          fallbackUrl: asset.url,
          sizeBytes: 6200000,
        }),
      });
      setProgress(100);
      if (res.ok) {
        const data = await res.json();
        setGalleries((prev) => prev.map((g) => (g.id === activeGal.id ? data.gallery : g)));
        setMessage(
          lang === "id"
            ? `Berhasil mengunggah ${data.file.name} ke galeri ${activeGal.bookingCode}.`
            : `Uploaded ${data.file.name} to gallery ${activeGal.bookingCode}.`
        );
      }
    } finally {
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
      }, 400);
    }
  };

  const setStatus = async (status: Gallery["status"]) => {
    if (!activeGal) return;
    const res = await fetch(`/api/galleries/${activeGal.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "setStatus", status, lang }),
    });
    if (res.ok) {
      const data = await res.json();
      setGalleries((prev) => prev.map((g) => (g.id === activeGal.id ? data.gallery : g)));
      setMessage(`${dict.common.saved} (${status})`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow text-umber">{dict.staffPortal.title}</p>
        <h1 className="heading-lg mt-1 font-medium text-charcoal">
          {dict.staffPortal.uploadDeliverables}
        </h1>
      </div>

      {message ? (
        <div className="rounded-xl border border-olive/35 bg-olive/10 px-4 py-3 text-sm text-olive flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card surface="linen" className="lg:col-span-7 space-y-5">
          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
                {lang === "id" ? "Pilih Galeri Klien" : "Target Client Gallery"}
              </label>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5"
              >
                {galleries.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.bookingCode} · {pickLocalized(g.title, lang)} ({g.status})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
                  Folder
                </label>
                <select
                  value={folder}
                  onChange={(e) => setFolder(e.target.value as GalleryFile["folder"])}
                  className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5"
                >
                  <option value="Photos">Photos</option>
                  <option value="Videos">Videos</option>
                  <option value="Audio">Audio</option>
                  <option value="Raw">Raw</option>
                  <option value="Documents">Documents</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
                  {lang === "id" ? "Nama File" : "File Name"}
                </label>
                <input
                  type="text"
                  required
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
                {lang === "id" ? "Media Prototipe (atau Vercel Blob bila dikonfigurasi)" : "Prototype Media Source (switches to Vercel Blob with token)"}
              </label>
              <select
                value={assetIdx}
                onChange={(e) => setAssetIdx(Number(e.target.value))}
                className="w-full rounded-xl border border-mist bg-ivory px-4 py-2.5"
              >
                {SAMPLE_ASSETS.map((a, idx) => (
                  <option key={a.label} value={idx}>
                    {a.label} ({a.type})
                  </option>
                ))}
              </select>
            </div>

            {uploading ? (
              <div className="space-y-1">
                <div className="h-2.5 w-full rounded-full bg-bone overflow-hidden">
                  <div
                    className="h-full bg-olive transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-xs text-umber">{progress}%</p>
              </div>
            ) : null}

            <Button type="submit" variant="primary" size="lg" fullWidth disabled={uploading}>
              <UploadCloud className="h-4 w-4" />
              {uploading ? dict.common.loading : dict.staffPortal.nav.uploads}
            </Button>
          </form>
        </Card>

        {activeGal ? (
          <Card surface="ivory" className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <Badge tone="dark">{activeGal.bookingCode}</Badge>
              <Badge tone={getStatusTone(activeGal.status)}>
                {dict.common.status[activeGal.status as keyof typeof dict.common.status] || activeGal.status}
              </Badge>
            </div>
            <h2 className="font-serif text-2xl font-medium text-charcoal">
              {pickLocalized(activeGal.title, lang)}
            </h2>
            <p className="text-xs text-umber">{activeGal.clientName}</p>
            <div className="border-t border-mist pt-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-umber">
                {lang === "id" ? "Ubah Status Galeri" : "Set Gallery Status"}
              </p>
              <div className="grid grid-cols-1 gap-2">
                {(["proofing", "final", "delivered"] as const).map((st) => (
                  <Button
                    key={st}
                    type="button"
                    variant={activeGal.status === st ? "primary" : "secondary"}
                    size="sm"
                    fullWidth
                    onClick={() => setStatus(st)}
                  >
                    {dict.common.status[st]}
                  </Button>
                ))}
              </div>
            </div>
          </Card>
        ) : null}
      </div>
    </div>
  );
}

