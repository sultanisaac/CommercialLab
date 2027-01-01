import type { CrewService, StudioPackage } from "@/lib/types";

export const SEED_CREW_SERVICES: CrewService[] = [
  {
    id: "crew-photographer",
    name: { id: "Fotografer Komersial", en: "Commercial Photographer" },
    description: {
      id: "Fotografer spesialis produk, katalog ecommerce, fashion, dan editorial. Minimal 2 jam.",
      en: "Commercial specialist for product, ecommerce catalogs, fashion, and editorial. Minimum 2 hours.",
    },
    unit: "hour",
    rate: 350000,
    minUnits: 2,
    category: "crew",
  },
  {
    id: "crew-videographer",
    name: { id: "Videografer & DOP", en: "Videographer & DOP" },
    description: {
      id: "Pengarah sinematografi dan operator kamera untuk video kampanye, profil brand, dan iklan pendek. Minimal 2 jam.",
      en: "Director of photography and camera operator for brand films, social campaigns, and commercials. Minimum 2 hours.",
    },
    unit: "hour",
    rate: 450000,
    minUnits: 2,
    category: "crew",
  },
  {
    id: "crew-podcast-eng",
    name: { id: "Teknisi Podcast & Switcher", en: "Podcast Engineer / Switcher Operator" },
    description: {
      id: "Menangani level audio RODECaster, pemantauan 3 kamera, dan switching langsung selama rekaman. Minimal 2 jam.",
      en: "Manages RODECaster audio levels, 3 camera framing, and live switching throughout recording. Minimum 2 hours.",
    },
    unit: "hour",
    rate: 300000,
    minUnits: 2,
    category: "crew",
  },
  {
    id: "crew-live-op",
    name: { id: "Operator Livestream & Koordinator Host", en: "Livestream Operator & Host Coordinator" },
    description: {
      id: "Pengaturan OBS / vMix, overlay produk, manajemen komentar, dan transisi etalase. Minimal 2 jam.",
      en: "OBS / vMix broadcast control, product overlays, live chat cueing, and pin coordination. Minimum 2 hours.",
    },
    unit: "hour",
    rate: 300000,
    minUnits: 2,
    category: "crew",
  },
  {
    id: "crew-lighting-asst",
    name: { id: "Asisten Pencahayaan (Gaffer)", en: "Lighting Assistant" },
    description: {
      id: "Membantu pemasangan lampu, modifier, grip, dan pergantian set cepat. Minimal 2 jam.",
      en: "Handles lighting rigging, modifier swaps, grip safety, and fast set turnovers. Minimum 2 hours.",
    },
    unit: "hour",
    rate: 150000,
    minUnits: 2,
    category: "crew",
  },
  {
    id: "crew-mua",
    name: { id: "MUA (Makeup Artist)", en: "MUA (Makeup Artist)" },
    description: {
      id: "Tata rias dan rambut untuk pemotretan komersial, editorial, atau presenter video (per sesi).",
      en: "Commercial makeup and hair styling for campaigns, lookbooks, or on camera hosts (per session).",
    },
    unit: "session",
    rate: 750000,
    minUnits: 1,
    category: "crew",
  },
  {
    id: "crew-stylist",
    name: { id: "Penata Busana & Produk (Stylist)", en: "Wardrobe & Product Stylist" },
    description: {
      id: "Penataan busana model, properti set, atau penataan komposisi produk F&B dan kecantikan (per sesi).",
      en: "Model wardrobe curation, prop sourcing, or F&B and beauty tabletop styling (per session).",
    },
    unit: "session",
    rate: 500000,
    minUnits: 1,
    category: "crew",
  },
  {
    id: "post-retouch-basic",
    name: { id: "Retouch Foto Dasar", en: "Photo Retouching (Basic)" },
    description: {
      id: "Koreksi warna, pembersihan debu, perapihan latar belakang putih untuk katalog ecommerce.",
      en: "Color balance, dust cleanup, and clean white background finishing for ecommerce listings.",
    },
    unit: "image",
    rate: 35000,
    minUnits: 1,
    category: "post",
  },
  {
    id: "post-retouch-highend",
    name: { id: "Retouch Foto High End", en: "Photo Retouching (High End)" },
    description: {
      id: "Retouch kulit alami, refleksi kemasan, dan grading warna editorial untuk kampanye utama.",
      en: "Natural skin retouching, packaging reflection cleanup, and editorial color grading for hero assets.",
    },
    unit: "image",
    rate: 90000,
    minUnits: 1,
    category: "post",
  },
  {
    id: "post-video-short",
    name: { id: "Editing Video Pendek", en: "Video Editing (Short Form)" },
    description: {
      id: "Penyuntingan, grading warna, dan desain suara per menit video jadi.",
      en: "Editing, color grading, and sound design per finished minute.",
    },
    unit: "minute",
    rate: 750000,
    minUnits: 1,
    category: "post",
  },
  {
    id: "post-podcast-ep",
    name: { id: "Editing Episode Podcast Penuh", en: "Podcast Full Episode Edit" },
    description: {
      id: "Sinkronisasi 3 kamera, mastering audio broadcast, intro dan outro per episode.",
      en: "3 camera sync cut, broadcast audio mastering, intro and outro per episode.",
    },
    unit: "episode",
    rate: 500000,
    minUnits: 1,
    category: "post",
  },
  {
    id: "post-podcast-clip",
    name: { id: "Klip Vertikal Podcast (Reels / TikTok / Shorts)", en: "Short Form Podcast Clips (with Captions)" },
    description: {
      id: "Potongan vertikal 9:16 lengkap dengan teks takarir dinamis dan grading warna per klip.",
      en: "Vertical 9:16 highlights complete with dynamic captions and color polish per clip.",
    },
    unit: "clip",
    rate: 150000,
    minUnits: 1,
    category: "post",
  },
  {
    id: "post-rush",
    name: { id: "Pengiriman Kilat 24 Jam (Tambah 50%)", en: "Rush Delivery 24 Hours (Plus 50%)" },
    description: {
      id: "Prioritas antrean pasca produksi dengan penyerahan file final dalam 24 jam.",
      en: "Priority post production queue with final files delivered inside 24 hours.",
    },
    unit: "session",
    rate: 500000,
    minUnits: 1,
    category: "rush",
  },
];

export const SEED_PACKAGES: StudioPackage[] = [
  {
    slug: "podcast-starter",
    name: { id: "Podcast Starter", en: "Podcast Starter" },
    tagline: {
      id: "Rekam langsung 3 kamera dan terima file mentah dalam 24 jam.",
      en: "Record 3 cameras straight out of the room with raw files in 24 hours.",
    },
    studioSlug: "podcast",
    durationHours: 2,
    price: 1350000,
    includes: [
      { id: "2 jam Ruang Podcast akustik", en: "2 hours Podcast Room" },
      { id: "Teknisi audio & operator switcher", en: "Dedicated podcast engineer" },
      { id: "Perekaman 3 kamera + 4x Shure SM7B", en: "3 camera recording + 4x Shure SM7B" },
      { id: "File mentah siap unduh dalam 24 jam", en: "Raw files delivered within 24 hours" },
    ],
    deliverables: {
      id: "File audio multitrack WAV + rekaman video 3 kamera di galeri klien",
      en: "Multitrack WAV audio + 3 camera video files in client gallery",
    },
    retouchLimit: 0,
    popular: true,
    active: true,
  },
  {
    slug: "podcast-pro",
    name: { id: "Podcast Pro", en: "Podcast Pro" },
    tagline: {
      id: "Produksi episode penuh siap tayang plus 5 klip pendek berteks.",
      en: "Publish ready full episode edit plus 5 captioned vertical clips.",
    },
    studioSlug: "podcast",
    durationHours: 3,
    price: 3500000,
    includes: [
      { id: "3 jam Ruang Podcast akustik", en: "3 hours Podcast Room" },
      { id: "Teknisi audio & operator switcher", en: "Dedicated podcast engineer" },
      { id: "Editing 1 episode penuh 3 kamera + mastering audio", en: "Full episode 3 camera edit + audio mastering" },
      { id: "5 klip pendek (Reels / TikTok / Shorts) dengan takarir + thumbnail", en: "5 short clips with captions + YouTube thumbnail" },
    ],
    deliverables: {
      id: "1 episode 4K, 5 klip vertikal, audio WAV, dan desain thumbnail",
      en: "1 4K episode, 5 vertical clips, mastered WAV, and custom thumbnail",
    },
    retouchLimit: 5,
    popular: true,
    active: true,
  },
  {
    slug: "ecommerce-catalog-50",
    name: { id: "Katalog Ecommerce 50", en: "Ecommerce Catalog 50" },
    tagline: {
      id: "50 foto produk bersih berlatar putih siap unggah ke marketplace.",
      en: "50 retouched white background product images ready for online stores.",
    },
    studioSlug: "product",
    durationHours: 3,
    price: 3750000,
    includes: [
      { id: "3 jam Lab Foto Produk", en: "3 hours Product Table Lab" },
      { id: "Fotografer produk komersial", en: "Commercial product photographer" },
      { id: "50 foto retouch rapi berlatar putih", en: "50 retouched images on clean white background" },
      { id: "Galeri proofing untuk pilih sudut terbaik", en: "Online proofing gallery to select angles" },
    ],
    deliverables: {
      id: "50 foto resolusi penuh JPEG & WebP siap marketplace",
      en: "50 high resolution JPEG & WebP images sized for ecommerce",
    },
    retouchLimit: 50,
    popular: true,
    active: true,
  },
  {
    slug: "brand-campaign-day",
    name: { id: "Hari Kampanye Brand", en: "Brand Campaign Day" },
    tagline: {
      id: "Produksi iklan sehari penuh di Aula Siklorama bersama tim lengkap.",
      en: "Full day campaign production inside Cyclorama Hall with a complete crew.",
    },
    studioSlug: "cyclorama",
    durationHours: 10,
    price: 18500000,
    includes: [
      { id: "10 jam Aula Siklorama 10 x 12 m", en: "10 hours Cyclorama Hall" },
      { id: "Fotografer, videografer, asisten lampu, dan MUA", en: "Photographer, videographer, lighting assistant, and MUA" },
      { id: "30 foto retouch high end", en: "30 high end retouched campaign images" },
      { id: "1 video hero durasi 1 menit (landscape & vertikal)", en: "1 minute hero brand video (landscape & vertical)" },
    ],
    deliverables: {
      id: "30 foto kampanye resolusi cetak + 1 video hero 4K + galeri proofing",
      en: "30 print ready campaign photos + 1 4K hero film + proofing gallery",
    },
    retouchLimit: 30,
    popular: false,
    active: true,
  },
  {
    slug: "live-selling-monthly",
    name: { id: "Live Selling Bulanan", en: "Live Selling Monthly" },
    tagline: {
      id: "8 sesi siaran rutin berkecepatan fiber 1 Gbps di jam tayang utama.",
      en: "8 scheduled 3 hour broadcasts with dedicated 1 Gbps fiber in prime time.",
    },
    studioSlug: "live",
    durationHours: 3,
    price: 9900000,
    includes: [
      { id: "8 sesi x 3 jam di Studio Livestream & Green Screen", en: "8 sessions x 3 hours in Livestream Studio" },
      { id: "Operator siaran OBS / vMix di setiap sesi", en: "Live broadcast operator on every shift" },
      { id: "Koneksi fiber 1 Gbps stabil dengan prioritas slot prime time", en: "Stable 1 Gbps fiber with prime time slot reservation" },
      { id: "Area simpan produk antar sesi", en: "On site product rack storage between shifts" },
    ],
    deliverables: {
      id: "Rekaman siaran & laporan performa teknis bulanan",
      en: "Broadcast recordings & monthly technical quality summary",
    },
    retouchLimit: 0,
    popular: false,
    active: true,
  },
  {
    slug: "content-creator-half-day",
    name: { id: "Kreator Konten Setengah Hari", en: "Content Creator Half Day" },
    tagline: {
      id: "4 jam di Loft Cahaya Alami untuk lookbook, reels, dan stok konten bulanan.",
      en: "4 hours in Daylight Loft for lookbooks, reels, and a month of brand content.",
    },
    studioSlug: "daylight",
    durationHours: 4,
    price: 2450000,
    includes: [
      { id: "4 jam Loft Cahaya Alami", en: "4 hours Daylight Loft" },
      { id: "Kit lampu LED & modifier lengkap", en: "LED lighting & modifier kit" },
      { id: "1 jam fotografer untuk foto hero", en: "1 hour photographer for hero shots" },
      { id: "Akses ruang ganti, steamer, dan galeri file", en: "Wardrobe room, steamer, and private gallery access" },
    ],
    deliverables: {
      id: "Semua foto mentah + 15 foto retouch dasar di galeri klien",
      en: "All raw selects + 15 basic retouched images in client gallery",
    },
    retouchLimit: 15,
    popular: false,
    active: true,
  },
];

export const MEMBERSHIP_CREDIT_PACKS = [
  {
    id: "credits-10",
    hours: 10,
    price: 4500000,
    savingsPercent: 10,
    validityMonths: 6,
    name: { id: "Lab Member 10 Jam", en: "Lab Member 10 Hours" },
    desc: {
      id: "Hemat 10% untuk semua studio dengan nilai setara tarif hari kerja. Berlaku 6 bulan.",
      en: "Save 10% across any studio at the weekday rate equivalent. Valid for 6 months.",
    },
  },
  {
    id: "credits-25",
    hours: 25,
    price: 10500000,
    savingsPercent: 16,
    validityMonths: 6,
    name: { id: "Lab Member 25 Jam", en: "Lab Member 25 Hours" },
    desc: {
      id: "Hemat 16% untuk brand aktif, agensi, dan kreator rutin. Berlaku 6 bulan.",
      en: "Save 16% for active brands, agencies, and regular creators. Valid for 6 months.",
    },
  },
];

export const LOYALTY_TIERS = [
  {
    tier: "Silver",
    thresholdHours: 20,
    discountPercent: 5,
    bookingDays: 45,
    perks: {
      id: "Diskon otomatis 5% untuk semua booking studio setelah mencapai 20 jam.",
      en: "Automatic 5% discount on all studio bookings after 20 booked hours.",
    },
  },
  {
    tier: "Gold",
    thresholdHours: 60,
    discountPercent: 10,
    bookingDays: 60,
    perks: {
      id: "Diskon 10% dan prioritas booking hingga 60 hari ke depan.",
      en: "10% off every booking plus priority scheduling up to 60 days ahead.",
    },
  },
  {
    tier: "Black",
    thresholdHours: 150,
    discountPercent: 15,
    bookingDays: 60,
    perks: {
      id: "Diskon 15%, prioritas 60 hari, dan jadwal ulang gratis kapan saja.",
      en: "15% off, 60 day priority window, and complimentary rescheduling anytime.",
    },
  },
];

export const GIFT_VOUCHERS = [
  { id: "voucher-500k", amount: 500000, label: "Rp 500.000" },
  { id: "voucher-1m", amount: 1000000, label: "Rp 1.000.000" },
  { id: "voucher-2500k", amount: 2500000, label: "Rp 2.500.000" },
];

