import type { Studio } from "@/lib/types";

const COMMON_INCLUDED = [
  {
    id: "Kit lampu continuous dasar, C stand, dan sandbag",
    en: "Basic continuous lighting kit, C stands, and sandbags",
  },
  {
    id: "Wi Fi cepat dan AC sentral",
    en: "High speed Wi Fi and air conditioning",
  },
  {
    id: "Ruang rias dan ruang ganti privat",
    en: "Private makeup and changing room",
  },
  {
    id: "Steamer pakaian dan setrika",
    en: "Garment steamer and iron",
  },
  {
    id: "Air mineral dan parkir gratis untuk 2 mobil",
    en: "Mineral water and free parking for 2 cars",
  },
];

export const SEED_STUDIOS: Studio[] = [
  {
    slug: "cyclorama",
    name: { id: "Aula Siklorama", en: "Cyclorama Hall" },
    shortDesc: {
      id: "Ruang siklorama putih 10 x 12 m dengan plafon 5 m dan pintu muat kendaraan.",
      en: "10 x 12 m white infinity cove with 5 m ceiling and drive in loading door.",
    },
    description: {
      id: "Aula Siklorama adalah ruang produksi terbesar kami di Kemang. Dirancang untuk kampanye fashion skala besar, syuting video komersial, produk berukuran besar, hingga otomotif dengan pintu akses muat langsung dan daya listrik 3 fase.",
      en: "Cyclorama Hall is our flagship commercial stage in Kemang. Built for large fashion campaigns, commercial video shoots, bulky products, and automotive productions with a drive in loading door and 3 phase power.",
    },
    dimensions: "10 x 12 m",
    ceilingHeight: "5 m",
    maxPeople: 25,
    weekdayRate: 850000,
    weekendPeakRate: 1000000,
    minHours: 2,
    powerSpecs: {
      id: "Listrik 3 fase 33.000 VA dengan panel distribusi langsung di sisi panggung",
      en: "3 phase 33.000 VA power with stage side distribution panel",
    },
    loadInInfo: {
      id: "Pintu muat lantai dasar lebar 3,2 m, bisa akses langsung van produksi atau mobil",
      en: "Ground floor 3.2 m wide loading door with direct drive in access for production vans or cars",
    },
    specs: [
      { id: "Luas 10 x 12 meter, plafon 5 meter", en: "10 x 12 meter footprint, 5 meter ceiling" },
      { id: "Infinity cove putih lebar 7 meter", en: "7 meter wide white infinity cove" },
      { id: "Akses pintu muat langsung lantai dasar", en: "Drive in ground floor loading door" },
      { id: "Daya listrik 3 fase untuk lampu cinema", en: "3 phase power ready for cinema lighting" },
    ],
    included: COMMON_INCLUDED,
    bestFor: [
      { id: "Fashion", en: "Fashion" },
      { id: "Otomotif", en: "Automotive" },
      { id: "Video Kampanye", en: "Campaign Video" },
      { id: "Produk Besar", en: "Large Product" },
    ],
    images: [
      "/images/studioCyclorama.jpg",
      "/images/portfolioFashion.jpg",
      "/images/gearShowcase.jpg",
    ],
    floorPlanImage: "/images/floorPlan.svg",
    active: true,
    reviews: [
      {
        id: "rev-cyc-1",
        author: "Nadya Pramesti",
        company: "Karsa Apparel Jakarta",
        rating: 5,
        comment: {
          id: "Lantai siklorama sangat mulus dan akses muat barang sangat memudahkan tim produksi kami.",
          en: "Spotless cyclorama floor and effortless drive in load in for our full production truck.",
        },
        date: "2026-12-14",
      },
      {
        id: "rev-cyc-2",
        author: "Bima Santoso",
        company: "Framehouse Agency",
        rating: 5,
        comment: {
          id: "Listrik 3 fase aman untuk dua lampu Aputure 600d sekaligus tanpa kendala.",
          en: "Three phase power handled multiple high output cinema lights cleanly all day.",
        },
        date: "2026-11-28",
      },
    ],
  },
  {
    slug: "daylight",
    name: { id: "Loft Cahaya Alami", en: "Daylight Loft" },
    shortDesc: {
      id: "Loft 8 x 9 m dengan jendela hadap selatan, dinding beton dan bata, plus tirai blackout.",
      en: "8 x 9 m loft with south facing windows, concrete and brick walls, plus blackout curtains.",
    },
    description: {
      id: "Loft Cahaya Alami menghadirkan cahaya matahari lembut sepanjang hari melalui jendela tinggi hadap selatan. Tekstur dinding beton dan bata ekspos memberikan nuansa editorial hangat, sementara tirai blackout penuh memberi kontrol cahaya kapan saja.",
      en: "Daylight Loft delivers soft natural sunlight through tall south facing industrial windows. Textured concrete and warm brick surfaces elevate lifestyle and lookbook shoots, with full blackout curtains ready whenever you switch to strobes.",
    },
    dimensions: "8 x 9 m",
    ceilingHeight: "4.2 m",
    maxPeople: 15,
    weekdayRate: 550000,
    weekendPeakRate: 650000,
    minHours: 2,
    powerSpecs: {
      id: "Listrik 16.500 VA dengan 6 jalur stop kontak terpisah",
      en: "16.500 VA power across 6 dedicated wall circuits",
    },
    loadInInfo: {
      id: "Lift barang lebar 1,8 m langsung ke koridor studio dengan troli siap pakai",
      en: "1.8 m service elevator directly to studio corridor with rolling carts provided",
    },
    specs: [
      { id: "Luas 8 x 9 meter, plafon 4,2 meter", en: "8 x 9 meter footprint, 4.2 meter ceiling" },
      { id: "Jendela hadap selatan untuk cahaya lembut", en: "South facing windows for consistent daylight" },
      { id: "Dinding beton ekspos dan bata tekstur", en: "Textured concrete and warm brick walls" },
      { id: "Tirai blackout penuh untuk kontrol lampu", en: "Full blackout curtains for strobe shoots" },
    ],
    included: COMMON_INCLUDED,
    bestFor: [
      { id: "Lifestyle", en: "Lifestyle" },
      { id: "Editorial", en: "Editorial" },
      { id: "Potret", en: "Portraits" },
      { id: "Lookbook", en: "Lookbook" },
    ],
    images: [
      "/images/studioDaylight.jpg",
      "/images/portfolioFashion.jpg",
      "/images/studioProduct.jpg",
    ],
    floorPlanImage: "/images/floorPlan.svg",
    active: true,
    reviews: [
      {
        id: "rev-day-1",
        author: "Rania Kusuma",
        company: "Sora Beauty",
        rating: 5,
        comment: {
          id: "Cahaya jam 09.00 sampai 12.00 luar biasa indah untuk kampanye skincare kami.",
          en: "The morning window light from 09:00 to 12:00 was extraordinary for our skincare editorial.",
        },
        date: "2026-12-19",
      },
    ],
  },
  {
    slug: "product",
    name: { id: "Lab Foto Produk", en: "Product Table Lab" },
    shortDesc: {
      id: "Studio 5 x 6 m dengan 2 meja pemotretan, latar sweep, rig overhead, dan turntable.",
      en: "5 x 6 m studio with 2 shooting tables, sweep backdrops, overhead rig, and turntable.",
    },
    description: {
      id: "Dirancang khusus untuk efisiensi foto katalog ecommerce, F&B, kosmetik, dan perhiasan. Dilengkapi dua meja kerja, rig kamera overhead, turntable bermotor, dan berbagai permukaan batu serta akrilik untuk mempercepat alur kerja SKU.",
      en: "Purpose built for high output ecommerce catalogs, F&B, cosmetics, and jewelry. Equipped with two shooting tables, an overhead camera rig, motorized turntable, and curated stone and sweep surfaces.",
    },
    dimensions: "5 x 6 m",
    ceilingHeight: "3.4 m",
    maxPeople: 8,
    weekdayRate: 350000,
    weekendPeakRate: 425000,
    minHours: 1,
    powerSpecs: {
      id: "Listrik 7.700 VA stabil untuk strobe dan lampu makro",
      en: "7.700 VA regulated power for strobes and macro lights",
    },
    loadInInfo: {
      id: "Akses troli datar langsung dari area parkir ke meja persiapan produk",
      en: "Flat rolling cart access straight from parking bay to product prep counter",
    },
    specs: [
      { id: "Luas 5 x 6 meter dengan 2 meja produk", en: "5 x 6 meter layout with 2 shooting tables" },
      { id: "Rig overhead terpasang untuk foto flatlay", en: "Mounted overhead rig for flatlay shots" },
      { id: "Turntable 360 derajat dan latar sweep", en: "360 degree turntable and sweep backdrops" },
      { id: "Area persiapan khusus untuk makanan & skincare", en: "Dedicated prep table for F&B and skincare" },
    ],
    included: COMMON_INCLUDED,
    bestFor: [
      { id: "Katalog Ecommerce", en: "Ecommerce Catalog" },
      { id: "F&B", en: "F&B" },
      { id: "Kosmetik", en: "Cosmetics" },
      { id: "Perhiasan", en: "Jewelry" },
    ],
    images: [
      "/images/studioProduct.jpg",
      "/images/portfolioFood.jpg",
      "/images/gearShowcase.jpg",
    ],
    floorPlanImage: "/images/floorPlan.svg",
    active: true,
    reviews: [
      {
        id: "rev-prod-1",
        author: "Dimas Wijaya",
        company: "Kopi Senja Roastery",
        rating: 5,
        comment: {
          id: "Kami berhasil memotret 48 SKU dalam tiga jam berkat rig overhead yang sudah siap pakai.",
          en: "We cleared 48 SKUs in three hours thanks to the pre mounted overhead rig and prep bench.",
        },
        date: "2026-12-10",
      },
    ],
  },
  {
    slug: "podcast",
    name: { id: "Ruang Podcast", en: "Podcast Room" },
    shortDesc: {
      id: "Ruang akustik 4 kursi dengan 3 kamera, RODECaster Pro II, dan 4 mikrofon Shure SM7B.",
      en: "Acoustically treated 4 seat set with 3 cameras, RODECaster Pro II, and 4 Shure SM7B mics.",
    },
    description: {
      id: "Ruang Podcast dengan peredaman akustik profesional dan pencahayaan sinematik siap rekam. Sudah termasuk 4 mikrofon Shure SM7B, RODECaster Pro II, dan setup 3 kamera dengan penyerahan file mentah di hari yang sama.",
      en: "Acoustically treated video podcast studio ready to record the moment you sit down. Includes 4 Shure SM7B microphones, RODECaster Pro II, cinematic LED set lights, interchangeable backdrops, and same day raw file handoff.",
    },
    dimensions: "5 x 5.5 m",
    ceilingHeight: "3.2 m",
    maxPeople: 8,
    weekdayRate: 450000,
    weekendPeakRate: 550000,
    minHours: 2,
    powerSpecs: {
      id: "Listrik UPS cadangan agar rekaman audio video aman dari gangguan listrik",
      en: "UPS backed power circuits to protect live audio and video recordings",
    },
    loadInInfo: {
      id: "Akses langsung dari lobi utama, cukup bawa kartu SD atau SSD eksternal Anda",
      en: "Direct ground lobby entry, just walk in with your SD card or external SSD",
    },
    specs: [
      { id: "Peredaman akustik panel kayu & kain", en: "Acoustic wood slat and fabric treatment" },
      { id: "Set 4 kursi dengan latar belakang fleksibel", en: "4 seat table with interchangeable backdrops" },
      { id: "RODECaster Pro II dan 4x Shure SM7B", en: "RODECaster Pro II and 4x Shure SM7B mics" },
      { id: "Setup 3 kamera dan lampu LED set", en: "3 camera setup with cinema LED lighting" },
    ],
    included: [
      ...COMMON_INCLUDED,
      {
        id: "4 mikrofon Shure SM7B, RODECaster Pro II, dan rekam ke SD card dengan serah terima file mentah",
        en: "4 Shure SM7B microphones, RODECaster Pro II, and SD card recording with raw file handoff",
      },
    ],
    bestFor: [
      { id: "Video Podcast", en: "Video Podcast" },
      { id: "Wawancara", en: "Interviews" },
      { id: "Talk Show", en: "Talk Shows" },
      { id: "Konten YouTube", en: "YouTube Shows" },
    ],
    images: [
      "/images/studioPodcast.jpg",
      "/images/gearShowcase.jpg",
      "/images/studioLive.jpg",
    ],
    floorPlanImage: "/images/floorPlan.svg",
    active: true,
    reviews: [
      {
        id: "rev-pod-1",
        author: "Arif Rahman",
        company: "Suara Bisnis Podcast",
        rating: 5,
        comment: {
          id: "Kualitas suara sangat bersih dan tim langsung menyerahkan file mentah setelah sesi selesai.",
          en: "Broadcast clean audio right out of the room and raw files delivered immediately after wrap.",
        },
        date: "2026-12-22",
      },
    ],
  },
  {
    slug: "live",
    name: {
      id: "Studio Livestream & Green Screen",
      en: "Livestream & Green Screen Studio",
    },
    shortDesc: {
      id: "Ruang 6 x 7 m dengan dinding green screen, fiber 1 Gbps dedicated, PC streaming, dan teleprompter.",
      en: "6 x 7 m space with green screen wall, dedicated 1 Gbps fiber, streaming PC, and teleprompter.",
    },
    description: {
      id: "Dibangun khusus untuk sesi TikTok Shop, Shopee Live, webinar korporat, dan produksi virtual tanpa putus. Dilengkapi koneksi internet fiber dedicated 1 Gbps dengan jalur cadangan, PC streaming OBS/vMix, dinding green screen rata, dan teleprompter 17 inci.",
      en: "Engineered for high conversion TikTok Shop and Shopee Live selling, executive webinars, and virtual production. Equipped with dedicated 1 Gbps fiber with backup failover, streaming PC, seamless green screen wall, and 17 inch teleprompter.",
    },
    dimensions: "6 x 7 m",
    ceilingHeight: "3.6 m",
    maxPeople: 10,
    weekdayRate: 400000,
    weekendPeakRate: 500000,
    minHours: 2,
    powerSpecs: {
      id: "Listrik 11.000 VA dengan UPS untuk router, switcher, dan PC streaming",
      en: "11.000 VA power with UPS protection for fiber router, switcher, and streaming PC",
    },
    loadInInfo: {
      id: "Area penyimpanan rak produk di samping set untuk sesi live selling harian",
      en: "Adjacent product rack staging area for multi SKU live selling shifts",
    },
    specs: [
      { id: "Luas 6 x 7 meter dengan dinding green screen", en: "6 x 7 meter stage with green screen wall" },
      { id: "Internet fiber dedicated 1 Gbps simetris", en: "Dedicated symmetrical 1 Gbps fiber internet" },
      { id: "PC streaming siap pakai (OBS & vMix)", en: "Streaming PC ready for OBS & vMix" },
      { id: "Teleprompter 17 inci dan monitor host", en: "17 inch teleprompter and host monitor" },
    ],
    included: COMMON_INCLUDED,
    bestFor: [
      { id: "TikTok Shop & Shopee Live", en: "TikTok Shop & Shopee Live" },
      { id: "Webinar Korporat", en: "Corporate Webinars" },
      { id: "Produksi Virtual", en: "Virtual Production" },
      { id: "Peluncuran Produk", en: "Product Launches" },
    ],
    images: [
      "/images/studioLive.jpg",
      "/images/studioPodcast.jpg",
      "/images/gearShowcase.jpg",
    ],
    floorPlanImage: "/images/floorPlan.svg",
    active: true,
    reviews: [
      {
        id: "rev-live-1",
        author: "Melisa Tan",
        company: "Lumina Official Store",
        rating: 5,
        comment: {
          id: "Siaran 4 jam penuh saat kampanye tanggal kembar berjalan mulus tanpa turun frame sekalipun.",
          en: "Four straight hours of double date campaign streaming with zero dropped frames.",
        },
        date: "2026-12-12",
      },
    ],
  },
];

