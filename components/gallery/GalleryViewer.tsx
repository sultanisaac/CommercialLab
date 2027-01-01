"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Heart,
  MessageSquare,
  Download,
  Share2,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  X,
  Play,
  Pause,
  FileText,
  Film,
  Check,
  Clock,
  Send,
  Copy,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge, getStatusTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ModalSheet } from "@/components/ui/ModalSheet";
import {
  formatDate,
  pickLocalized,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";
import type { FileComment, Gallery, GalleryFile } from "@/lib/types";

interface GalleryViewerProps {
  lang: Locale;
  dict: Dictionary;
  initialGallery: Gallery;
  initialFiles: GalleryFile[];
  initialComments: Record<string, FileComment[]>;
  isStaffOrAdmin?: boolean;
}

const FOLDERS: ("All" | GalleryFile["folder"])[] = [
  "All",
  "Photos",
  "Videos",
  "Audio",
  "Raw",
  "Documents",
];

function formatBytes(bytes: number): string {
  if (bytes >= 1000000) return `${(bytes / 1000000).toFixed(1)} MB`;
  return `${Math.round(bytes / 1000)} KB`;
}

export function GalleryViewer({
  lang,
  dict,
  initialGallery,
  initialFiles,
  initialComments,
  isStaffOrAdmin = false,
}: GalleryViewerProps) {
  const router = useRouter();
  const [gallery, setGallery] = useState<Gallery>(initialGallery);
  const [files, setFiles] = useState<GalleryFile[]>(initialFiles);
  const [commentsByFile, setCommentsByFile] = useState<Record<string, FileComment[]>>(initialComments);
  const [folder, setFolder] = useState<"All" | GalleryFile["folder"]>("All");
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  // Lightbox / active file inspection
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [videoQuality, setVideoQuality] = useState<"4K" | "1080p" | "720p">("1080p");
  const [commentText, setCommentText] = useState("");
  const [postingComment, setPostingComment] = useState(false);

  // Audio player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  // Share modal
  const [shareOpen, setShareOpen] = useState(false);
  const [shareEnabled, setShareEnabled] = useState(gallery.shareEnabled);
  const [sharePassword, setSharePassword] = useState(gallery.sharePassword || "");
  const [shareAllowDownloads, setShareAllowDownloads] = useState(gallery.shareAllowDownloads);
  const [copiedLink, setCopiedLink] = useState(false);
  const [notice, setNotice] = useState("");

  const isProofing = gallery.status === "proofing";

  const favoriteCount = useMemo(() => files.filter((f) => f.favorite).length, [files]);

  const visibleFiles = useMemo(() => {
    return files.filter((f) => {
      if (folder !== "All" && f.folder !== folder) return false;
      if (onlyFavorites && !f.favorite) return false;
      return true;
    });
  }, [files, folder, onlyFavorites]);

  const activeFile = useMemo(
    () => files.find((f) => f.id === activeFileId) || null,
    [files, activeFileId]
  );

  const toggleFavorite = async (fileId: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === fileId ? { ...f, favorite: !f.favorite } : f))
    );
    await fetch(`/api/galleries/${gallery.id}/files`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileId, action: "toggleFavorite" }),
    });
  };

  const openFile = (file: GalleryFile) => {
    setActiveFileId(file.id);
    setZoomed(false);
    fetch(`/api/galleries/${gallery.id}/files`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileId: file.id, action: "trackView" }),
    }).catch(() => {});
  };

  const navigateLightbox = (dir: -1 | 1) => {
    if (!activeFileId) return;
    const idx = visibleFiles.findIndex((f) => f.id === activeFileId);
    if (idx === -1) return;
    const nextIdx = (idx + dir + visibleFiles.length) % visibleFiles.length;
    openFile(visibleFiles[nextIdx]);
  };

  const trackAndDownload = (file: GalleryFile) => {
    fetch(`/api/galleries/${gallery.id}/files`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileId: file.id, action: "trackDownload" }),
    }).catch(() => {});
    const a = document.createElement("a");
    a.href = file.url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFile || !commentText.trim()) return;
    setPostingComment(true);
    try {
      const res = await fetch(`/api/galleries/${gallery.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId: activeFile.id, text: commentText.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setCommentsByFile((prev) => ({
          ...prev,
          [activeFile.id]: [...(prev[activeFile.id] || []), data.comment],
        }));
        setCommentText("");
      }
    } finally {
      setPostingComment(false);
    }
  };

  const updateCommentStatus = async (fileId: string, commentId: string, status: FileComment["status"]) => {
    const res = await fetch(`/api/galleries/${gallery.id}/comments`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileId, commentId, status }),
    });
    if (res.ok) {
      setCommentsByFile((prev) => ({
        ...prev,
        [fileId]: (prev[fileId] || []).map((c) => (c.id === commentId ? { ...c, status } : c)),
      }));
    }
  };

  const submitSelection = async () => {
    const res = await fetch(`/api/galleries/${gallery.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "submitSelection", lang }),
    });
    if (res.ok) {
      const data = await res.json();
      setGallery(data.gallery);
      setNotice(
        lang === "id"
          ? `Pilihan ${favoriteCount} file telah dikirim ke tim retouch CommercialLab.`
          : `Selection of ${favoriteCount} files submitted to our post production team.`
      );
    }
  };

  const saveShareSettings = async () => {
    const res = await fetch(`/api/galleries/${gallery.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "updateShare",
        shareEnabled,
        sharePassword,
        shareAllowDownloads,
        lang,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setGallery(data.gallery);
      setNotice(dict.common.saved);
      setShareOpen(false);
    }
  };

  const extendGallery = async () => {
    const res = await fetch(`/api/galleries/${gallery.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "extendExpiry", lang }),
    });
    if (res.ok) {
      const data = await res.json();
      const url = data.invoice?.invoiceUrl as string;
      if (url?.startsWith("http")) window.location.href = url;
      else if (url) router.push(url);
    }
  };

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/${lang}/client/galleries/${gallery.id}?token=${gallery.shareToken}`
      : "";

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card surface="linen" className="space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="dark">{gallery.bookingCode}</Badge>
              <Badge tone={getStatusTone(gallery.status)}>
                {dict.common.status[gallery.status as keyof typeof dict.common.status] || gallery.status}
              </Badge>
              <span className="inline-flex items-center gap-1 text-xs text-umber">
                <Clock className="h-3.5 w-3.5" />
                {lang === "id" ? "Aktif hingga" : "Expires"} {formatDate(gallery.expiresAt, lang)}
              </span>
            </div>
            <h1 className="heading-lg font-medium text-charcoal">
              {pickLocalized(gallery.title, lang)}
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShareOpen(true)}>
              <Share2 className="h-4 w-4" />
              {dict.clientPortal.shareGallery}
            </Button>
            {!isProofing && files.length > 0 ? (
              <a
                href={`/api/galleries/${gallery.id}/zip${folder !== "All" ? `?folder=${folder}` : ""}`}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-charcoal px-4 py-1.5 text-xs font-medium text-linen hover:bg-sandstone hover:text-espresso transition-colors"
              >
                <Download className="h-4 w-4" />
                {folder === "All" ? dict.common.downloadAll : `ZIP (${folder})`}
              </a>
            ) : null}
            <Button type="button" variant="secondary" size="sm" onClick={extendGallery}>
              {dict.clientPortal.extendGallery}
            </Button>
          </div>
        </div>

        {/* Proofing Selection Bar */}
        {isProofing ? (
          <div className="rounded-xl border border-sandstone bg-ivory p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-charcoal">
                {dict.clientPortal.proofingLimit}: {favoriteCount} / {gallery.proofingLimit}
              </p>
              <p className="text-xs text-umber">
                {lang === "id"
                  ? "Mode proofing menampilkan pratinjau berwatermark. Tandai ikon hati lalu kirim pilihan Anda."
                  : "Proofing mode shows watermarked previews. Heart your favorites and submit selection for retouching."}
              </p>
            </div>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={gallery.selectionSubmitted || favoriteCount === 0}
              onClick={submitSelection}
            >
              <Check className="h-4 w-4" />
              {gallery.selectionSubmitted
                ? dict.clientPortal.selectionSubmitted
                : dict.clientPortal.submitSelection}
            </Button>
          </div>
        ) : null}

        {notice ? (
          <div className="rounded-xl border border-olive/35 bg-olive/10 px-4 py-2.5 text-xs text-olive">
            {notice}
          </div>
        ) : null}
      </Card>

      {/* Folder Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
          {FOLDERS.map((f) => {
            const count = f === "All" ? files.length : files.filter((x) => x.folder === f).length;
            if (f !== "All" && count === 0) return null;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFolder(f)}
                className={`shrink-0 min-h-[38px] rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                  folder === f
                    ? "border-charcoal bg-charcoal text-linen"
                    : "border-mist bg-linen text-charcoal hover:border-sandstone"
                }`}
              >
                {f} ({count})
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setOnlyFavorites((v) => !v)}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
            onlyFavorites
              ? "border-brick bg-brick/15 text-brick"
              : "border-mist bg-linen text-charcoal"
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${onlyFavorites ? "fill-brick" : ""}`} />
          <span>{favoriteCount}</span>
        </button>
      </div>

      {/* Podcast Audio Section if audio files present */}
      {visibleFiles.filter((f) => f.fileType === "audio").map((audioFile) => (
        <Card key={audioFile.id} surface="charcoal" className="space-y-4">
          <audio
            ref={audioRef}
            src={audioFile.url}
            onEnded={() => setPlayingAudioId(null)}
          />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => {
                  const el = audioRef.current;
                  if (!el) return;
                  if (playingAudioId === audioFile.id) {
                    el.pause();
                    setPlayingAudioId(null);
                  } else {
                    el.play().then(() => setPlayingAudioId(audioFile.id)).catch(() => {});
                  }
                }}
                className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-sandstone text-espresso cursor-pointer shrink-0"
              >
                {playingAudioId === audioFile.id ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
              </button>
              <div className="min-w-0">
                <p className="text-sm font-medium text-linen truncate">{audioFile.name}</p>
                <p className="text-xs text-taupe">{formatBytes(audioFile.sizeBytes)} · WAV Master</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button type="button" variant="sandstone" size="sm" onClick={() => trackAndDownload(audioFile)}>
                <Download className="h-3.5 w-3.5" />
                {dict.common.download}
              </Button>
            </div>
          </div>

          {audioFile.chapters && audioFile.chapters.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-cocoa">
              {audioFile.chapters.map((ch) => (
                <button
                  key={ch.label}
                  type="button"
                  onClick={() => {
                    if (audioRef.current) {
                      audioRef.current.currentTime = ch.timeSec;
                      audioRef.current.play().then(() => setPlayingAudioId(audioFile.id)).catch(() => {});
                    }
                  }}
                  className="rounded-full border border-cocoa bg-espresso px-3 py-1 text-xs text-sandstone hover:bg-cocoa cursor-pointer"
                >
                  {ch.label}
                </button>
              ))}
            </div>
          ) : null}
        </Card>
      ))}

      {/* Grid for Photos, Videos, Documents */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleFiles
          .filter((f) => f.fileType !== "audio")
          .map((file) => {
            const cCount = (commentsByFile[file.id] || []).length;
            return (
              <div
                key={file.id}
                className="group rounded-2xl border border-mist bg-linen overflow-hidden flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() => openFile(file)}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-bone block cursor-pointer"
                >
                  <Image
                    src={file.previewUrl}
                    alt={file.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {isProofing ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-espresso/20 pointer-events-none">
                      <span className="rotate-[-20deg] border border-linen/60 bg-espresso/40 px-3 py-1 text-[11px] font-semibold tracking-[0.25em] text-linen/85 uppercase">
                        CommercialLab Proof
                      </span>
                    </div>
                  ) : null}
                  {file.fileType === "video" ? (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-espresso/85 px-2.5 py-1 text-[11px] text-linen">
                      <Film className="h-3 w-3" /> Video
                    </span>
                  ) : file.fileType === "document" ? (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-espresso/85 px-2.5 py-1 text-[11px] text-linen">
                      <FileText className="h-3 w-3" /> PDF
                    </span>
                  ) : null}
                </button>

                <div className="p-3.5 space-y-2.5">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-charcoal truncate">{file.name}</p>
                    <p className="text-[11px] text-umber">
                      {file.folder} · {formatBytes(file.sizeBytes)}
                      {file.resolution ? ` · ${file.resolution}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-mist">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleFavorite(file.id)}
                        aria-label="Favorite"
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer ${
                          file.favorite
                            ? "border-brick bg-brick/15 text-brick"
                            : "border-mist bg-ivory text-umber hover:text-charcoal"
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${file.favorite ? "fill-brick" : ""}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => openFile(file)}
                        className="inline-flex h-9 items-center gap-1 rounded-full border border-mist bg-ivory px-3 text-xs text-charcoal hover:bg-bone cursor-pointer"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>{cCount}</span>
                      </button>
                    </div>
                    {!isProofing ? (
                      <button
                        type="button"
                        onClick={() => trackAndDownload(file)}
                        className="inline-flex h-9 items-center gap-1 rounded-full bg-charcoal px-3 text-xs font-medium text-linen hover:bg-sandstone hover:text-espresso cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>{dict.common.download}</span>
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      {/* Lightbox & Comments Drawer */}
      {activeFile ? (
        <div
          className="fixed inset-0 z-50 bg-espresso/95 text-linen flex flex-col lg:flex-row overflow-hidden"
          role="dialog"
          aria-modal="true"
        >
          {/* Media Stage */}
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-cocoa shrink-0">
              <p className="text-xs sm:text-sm font-medium truncate">{activeFile.name}</p>
              <div className="flex items-center gap-2 shrink-0">
                {activeFile.fileType === "photo" ? (
                  <button
                    type="button"
                    onClick={() => setZoomed((z) => !z)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cocoa bg-charcoal text-linen cursor-pointer"
                    aria-label="Zoom"
                  >
                    {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setActiveFileId(null)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cocoa bg-charcoal text-linen cursor-pointer"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative flex-1 flex items-center justify-center p-4 overflow-auto">
              <button
                type="button"
                onClick={() => navigateLightbox(-1)}
                aria-label="Previous"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-charcoal/80 border border-cocoa text-linen cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              {activeFile.fileType === "video" ? (
                <div className="w-full max-w-2xl space-y-3">
                  <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-cocoa">
                    <Image
                      src={activeFile.previewUrl}
                      alt={activeFile.name}
                      fill
                      sizes="800px"
                      className="object-cover opacity-80"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-espresso/40 p-4 text-center">
                      <Play className="h-12 w-12 text-sandstone" />
                      <p className="text-sm font-medium text-linen">
                        HTML5 Video Player Preview ({videoQuality})
                      </p>
                      <p className="text-xs text-taupe">{activeFile.resolution}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    {(["4K", "1080p", "720p"] as const).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setVideoQuality(q)}
                        className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                          videoQuality === q
                            ? "bg-sandstone text-espresso"
                            : "border border-cocoa text-linen"
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div
                  className={`relative transition-transform duration-300 ${
                    zoomed ? "scale-150 cursor-zoom-out" : "w-full max-w-3xl aspect-[4/3] cursor-zoom-in"
                  }`}
                  onClick={() => setZoomed((z) => !z)}
                >
                  <Image
                    src={activeFile.previewUrl}
                    alt={activeFile.name}
                    fill
                    sizes="900px"
                    className="object-contain"
                  />
                  {isProofing ? (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="rotate-[-20deg] border border-linen/60 bg-espresso/40 px-4 py-1.5 text-sm font-semibold tracking-[0.3em] text-linen/85 uppercase">
                        CommercialLab Proof
                      </span>
                    </div>
                  ) : null}
                </div>
              )}

              <button
                type="button"
                onClick={() => navigateLightbox(1)}
                aria-label="Next"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-charcoal/80 border border-cocoa text-linen cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Per File Comment & Revision Thread */}
          <div className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-cocoa bg-charcoal flex flex-col max-h-[45vh] lg:max-h-full">
            <div className="p-4 border-b border-cocoa flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-sandstone">
                {dict.clientPortal.requestRevision}
              </p>
              <button
                type="button"
                onClick={() => toggleFavorite(activeFile.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-cocoa px-3 py-1 text-xs cursor-pointer"
              >
                <Heart className={`h-3.5 w-3.5 ${activeFile.favorite ? "fill-rose text-rose" : ""}`} />
                <span>{activeFile.favorite ? "Favorited" : "Favorite"}</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {(commentsByFile[activeFile.id] || []).length === 0 ? (
                <p className="text-xs text-taupe">
                  {lang === "id"
                    ? "Belum ada komentar. Tulis catatan retouch atau revisi di bawah."
                    : "No comments yet. Leave a retouching or revision note below."}
                </p>
              ) : (
                (commentsByFile[activeFile.id] || []).map((c) => (
                  <div key={c.id} className="rounded-xl border border-cocoa bg-espresso/70 p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-linen">{c.authorName}</span>
                      <Badge tone={getStatusTone(c.status)}>
                        {dict.common.status[c.status as keyof typeof dict.common.status] || c.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-linen/90 leading-relaxed">{c.text}</p>
                    {isStaffOrAdmin ? (
                      <div className="flex gap-1.5 pt-1">
                        {(["open", "inProgress", "done"] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => updateCommentStatus(activeFile.id, c.id, st)}
                            className={`rounded px-2 py-0.5 text-[10px] cursor-pointer ${
                              c.status === st ? "bg-sandstone text-espresso" : "bg-cocoa text-taupe"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))
              )}
            </div>

            <form onSubmit={submitComment} className="p-3 border-t border-cocoa flex gap-2 pb-safe">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={lang === "id" ? "Tulis catatan revisi..." : "Write a revision comment..."}
                className="flex-1 min-w-0 rounded-xl border border-cocoa bg-espresso px-3 py-2 text-linen placeholder:text-taupe"
              />
              <Button type="submit" variant="sandstone" size="sm" disabled={postingComment}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      ) : null}

      {/* Share Gallery Modal */}
      <ModalSheet open={shareOpen} onClose={() => setShareOpen(false)} title={dict.clientPortal.shareGallery}>
        <div className="space-y-4">
          <label className="flex items-center justify-between gap-3 rounded-xl border border-mist bg-linen p-3.5 cursor-pointer">
            <span className="text-sm font-medium text-charcoal">
              {lang === "id" ? "Aktifkan tautan berbagi baca saja" : "Enable read only team share link"}
            </span>
            <input
              type="checkbox"
              checked={shareEnabled}
              onChange={(e) => setShareEnabled(e.target.checked)}
              className="h-5 w-5 accent-charcoal"
            />
          </label>

          <label className="flex items-center justify-between gap-3 rounded-xl border border-mist bg-linen p-3.5 cursor-pointer">
            <span className="text-sm font-medium text-charcoal">
              {lang === "id" ? "Izinkan unduhan file dari tautan berbagi" : "Allow file downloads via share link"}
            </span>
            <input
              type="checkbox"
              checked={shareAllowDownloads}
              onChange={(e) => setShareAllowDownloads(e.target.checked)}
              className="h-5 w-5 accent-charcoal"
            />
          </label>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-umber mb-1">
              {lang === "id" ? "Kata sandi opsional" : "Optional password"}
            </label>
            <input
              type="text"
              value={sharePassword}
              onChange={(e) => setSharePassword(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-xl border border-mist bg-ivory px-3.5 py-2.5"
            />
          </div>

          {shareEnabled ? (
            <div className="rounded-xl border border-mist bg-linen p-3 space-y-2">
              <p className="text-xs font-mono break-all text-charcoal">{shareUrl}</p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(shareUrl).catch(() => {});
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 1500);
                }}
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-olive" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedLink ? dict.common.copied : dict.common.copy}
              </Button>
            </div>
          ) : null}

          <Button type="button" variant="primary" fullWidth onClick={saveShareSettings}>
            {dict.common.save}
          </Button>
        </div>
      </ModalSheet>
    </div>
  );
}

