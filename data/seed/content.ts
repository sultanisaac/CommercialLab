import type { FaqItem, GuideArticle, PortfolioItem } from "@/lib/types";

export const SEED_GUIDES: GuideArticle[] = [
  {
    slug: "product-shoot-checklist",
    category: { id: "Foto Produk", en: "Product Photography" },
    readMinutes: 6,
    publishedAt: "2026-12-05",
    coverImage: "/images/studioProduct.jpg",
    title: {
      id: "Cara menyiapkan pemotretan produk: daftar periksa lengkap",
      en: "How to prepare for a product photo shoot: a complete checklist",
    },
    excerpt: {
      id: "Panduan praktis mulai dari pembersihan kemasan, penyetrikaan label, pengelompokan SKU, sampai perkiraan jumlah produk per jam.",
      en: "Practical studio prep covering packaging inspection, garment steaming, label alignment, and realistic hourly SKU counts.",
    },
    sections: [
      {
        heading: { id: "1. Siapkan sampel terbaik (bawa cadangan)", en: "1. Bring hero samples plus spares" },
        body: [
          {
            id: "Kamera komersial menangkap debu, goresan tipis, dan label miring yang sering tidak terlihat mata biasa. Bawa minimal dua unit terbaik untuk setiap SKU utama.",
            en: "Commercial sensors pick up micro dust, scuffs, and crooked labels invisible to the naked eye. Pack at least two pristine hero units per key SKU.",
          },
        ],
        bullets: [
          { id: "Bersihkan botol kaca dengan kain mikrofiber sebelum dikemas", en: "Wipe glass and glossy packaging with microfiber before packing" },
          { id: "Lepas stiker harga atau segel distribusi yang tidak perlu difoto", en: "Remove warehouse barcode stickers not meant to appear on camera" },
          { id: "Setrika atau steam produk kain dan gantung rapi di rak pakaian", en: "Steam garments ahead of time and transport them on hangers" },
        ],
      },
      {
        heading: { id: "2. Kelompokkan berdasarkan ukuran dan warna", en: "2. Group items by size and finish" },
        body: [
          {
            id: "Memotret botol kaca reflektif lalu langsung pindah ke kotak matte membuang waktu ubah lampu. Susun urutan pemotretan berdasarkan material dan ukuran agar output per jam meningkat hingga 40%.",
            en: "Switching from reflective glass to matte cartons forces lighting resets. Batch your SKU sequence by surface finish and height to increase hourly throughput by up to 40%.",
          },
        ],
      },
      {
        heading: { id: "3. Estimasi jumlah foto per jam", en: "3. Realistic hourly output" },
        body: [
          {
            id: "Untuk latar putih bersih di Lab Foto Produk, tim umumnya menyelesaikan 15 sampai 25 SKU per jam. Untuk foto berset properti dan styling F&B, rencanakan 6 sampai 10 adegan per jam.",
            en: "On clean white sweeps inside Product Table Lab, teams average 15 to 25 SKUs per hour. For styled tabletop scenes and F&B sets, plan on 6 to 10 scenes per hour.",
          },
        ],
      },
    ],
  },
  {
    slug: "starting-video-podcast-jakarta",
    category: { id: "Podcast", en: "Podcast" },
    readMinutes: 7,
    publishedAt: "2026-12-10",
    coverImage: "/images/studioPodcast.jpg",
    title: {
      id: "Memulai video podcast di Jakarta: alat, format, dan anggaran dalam Rupiah",
      en: "Starting a video podcast in Jakarta: gear, format and budget in Rupiah",
    },
    excerpt: {
      id: "Rincian biaya produksi podcast profesional dengan 3 kamera, mikrofon broadcast, serta cara memaksimalkan 1 sesi menjadi konten sebulan.",
      en: "A transparent Rupiah breakdown of 3 camera podcast production, acoustic setup, and batching a month of episodes in one session.",
    },
    sections: [
      {
        heading: { id: "Mengapa rekaman batch jauh lebih hemat", en: "Why batch recording wins on budget" },
        body: [
          {
            id: "Dalam sesi 3 jam di Ruang Podcast CommercialLab, sebagian besar host mampu merekam 2 sampai 3 episode berdurasi 40 menit. Biaya per episode menjadi sangat efisien tanpa perlu membeli peralatan ratusan juta.",
            en: "In a single 3 hour booking inside our Podcast Room, most hosts record 2 to 3 forty minute episodes. Your effective cost per episode drops sharply without buying expensive studio gear.",
          },
        ],
      },
      {
        heading: { id: "Perkiraan anggaran per episode di Jakarta", en: "Sample Rupiah budget per session" },
        body: [
          {
            id: "Paket Podcast Starter mulai dari Rp 1.350.000 untuk 2 jam lengkap dengan teknisi dan 3 kamera. Jika ingin hasil siap tayang beserta 5 klip vertikal untuk Reels dan TikTok, Paket Podcast Pro tersedia di Rp 3.500.000.",
            en: "Podcast Starter begins at Rp 1.350.000 for 2 hours with engineer and 3 cameras. For full episode editing plus 5 captioned clips for Reels and TikTok, Podcast Pro is Rp 3.500.000.",
          },
        ],
      },
    ],
  },
  {
    slug: "cyclorama-vs-daylight-studio",
    category: { id: "Panduan Studio", en: "Studio Guide" },
    readMinutes: 5,
    publishedAt: "2026-12-14",
    coverImage: "/images/studioCyclorama.jpg",
    title: {
      id: "Studio siklorama vs studio cahaya alami: mana yang cocok untuk kampanye Anda?",
      en: "Cyclorama vs natural light studio: which one fits your campaign?",
    },
    excerpt: {
      id: "Perbandingan teknis dan visual antara Aula Siklorama dan Loft Cahaya Alami untuk fashion, iklan video, dan editorial brand.",
      en: "A visual and technical comparison between Cyclorama Hall and Daylight Loft for fashion, brand video, and editorial storytelling.",
    },
    sections: [
      {
        heading: { id: "Kapan memilih Aula Siklorama", en: "When to book Cyclorama Hall" },
        body: [
          {
            id: "Pilih Aula Siklorama saat Anda membutuhkan kontrol penuh terhadap pencahayaan dari pagi hingga malam, latar tanpa garis sudut untuk lookbook konsisten, ruang gerakan luas, atau akses kendaraan langsung.",
            en: "Choose Cyclorama Hall when you need consistent lighting from morning to night, a seamless infinity horizon, wide camera movement, or drive in vehicle and large prop access.",
          },
        ],
      },
      {
        heading: { id: "Kapan memilih Loft Cahaya Alami", en: "When to book Daylight Loft" },
        body: [
          {
            id: "Pilih Loft Cahaya Alami bila identitas brand Anda menonjolkan kehangatan tekstur beton, bata, dan bayangan sinar matahari alami. Waktu terbaik adalah pukul 08.00 sampai 11.00 WIB yang sekaligus mendapat diskon pagi 15% di hari kerja.",
            en: "Choose Daylight Loft when your brand leans into organic sunlight, warm shadows, concrete, and brick texture. Peak golden window light hits between 08:00 and 11:00 WIB, coinciding with our 15% weekday morning off peak discount.",
          },
        ],
      },
    ],
  },
  {
    slug: "ecommerce-photos-per-hour",
    category: { id: "Ecommerce", en: "Ecommerce" },
    readMinutes: 5,
    publishedAt: "2026-12-18",
    coverImage: "/images/portfolioFood.jpg",
    title: {
      id: "Berapa banyak foto ecommerce yang bisa diambil per jam?",
      en: "How many photos can you shoot per hour for ecommerce?",
    },
    excerpt: {
      id: "Angka realistis untuk merencanakan durasi sewa studio: 15 sampai 25 SKU per jam untuk latar putih dan 6 sampai 10 adegan gaya hidup.",
      en: "Realistic production benchmarks so you book the right hours: 15 to 25 white background SKUs or 6 to 10 styled scenes per hour.",
    },
    sections: [
      {
        heading: { id: "Patokan kecepatan berdasarkan jenis foto", en: "Hourly benchmarks by shoot style" },
        body: [
          {
            id: "Kesalahan tersering penjual ecommerce adalah memesan durasi terlalu singkat sehingga 30% produk belum terfoto. Gunakan patokan dari ribuan sesi kami di CommercialLab:",
            en: "The most common mistake ecommerce teams make is under booking studio time. Use these real benchmarks gathered across thousands of CommercialLab shoots:",
          },
        ],
        bullets: [
          { id: "Katalog latar putih (1 sampai 2 sudut): 15 sampai 25 SKU per jam", en: "White background catalog (1 to 2 angles): 15 to 25 SKUs per hour" },
          { id: "Flatlay dan set properti bergaya: 6 sampai 10 adegan per jam", en: "Styled flatlays and tabletop scenes: 6 to 10 scenes per hour" },
          { id: "Lookbook fashion dengan model: 6 sampai 10 set pakaian per jam", en: "On model fashion lookbook: 6 to 10 outfits per hour" },
        ],
      },
    ],
  },
  {
    slug: "live-selling-setup-converts",
    category: { id: "Livestream", en: "Livestream" },
    readMinutes: 6,
    publishedAt: "2026-12-21",
    coverImage: "/images/studioLive.jpg",
    title: {
      id: "Setup live selling yang menghasilkan konversi: lampu, audio, dan internet",
      en: "Live selling setup that converts: lighting, audio and internet",
    },
    excerpt: {
      id: "Tiga pilar teknis untuk meningkatkan waktu tonton dan transaksi di TikTok Shop serta Shopee Live tanpa gangguan koneksi.",
      en: "The three technical pillars that lift watch time and checkout conversion on TikTok Shop and Shopee Live.",
    },
    sections: [
      {
        heading: { id: "Pencahayaan yang menjaga warna produk akurat", en: "True to life color lighting" },
        body: [
          {
            id: "Pembeli langsung meninggalkan siaran jika warna kain atau kosmetik terlihat kusam. Gunakan lampu LED CRI 95+ dengan sudut 45 derajat dan rim light lembut agar host tampak menonjol dari latar.",
            en: "Shoppers leave quickly when fabric or cosmetic colors look muddy. Use CRI 95+ key lights at 45 degrees with a clean separation rim light so products pop naturally.",
          },
        ],
      },
      {
        heading: { id: "Internet fiber simetris dengan cadangan", en: "Dedicated fiber with failover" },
        body: [
          {
            id: "Di Studio Livestream CommercialLab, jalur fiber 1 Gbps dedicated menjaga bitrate tetap stabil bahkan saat jam puncak promo tanggal kembar.",
            en: "Inside CommercialLab Livestream Studio, dedicated 1 Gbps symmetrical fiber holds a crisp bitrate throughout peak promo nights.",
          },
        ],
      },
    ],
  },
  {
    slug: "writing-creative-brief",
    category: { id: "Produksi", en: "Production" },
    readMinutes: 5,
    publishedAt: "2026-12-26",
    coverImage: "/images/portfolioFashion.jpg",
    title: {
      id: "Menulis brief kreatif yang disukai fotografer Anda",
      en: "Writing a creative brief your photographer will love",
    },
    excerpt: {
      id: "Struktur brief satu halaman lengkap dengan rasio aspek, daftar bidikan prioritas, dan template siap unduh untuk sesi Anda.",
      en: "A crisp one page brief structure covering deliverables, aspect ratios, priority shot lists, and a downloadable template.",
    },
    sections: [
      {
        heading: { id: "Lima komponen wajib dalam brief", en: "Five essential brief elements" },
        body: [
          {
            id: "Brief yang jelas menghemat minimal satu jam diskusi di lokasi. Anda bahkan dapat mengisi daftar bidikan langsung di halaman detail booking Portal Klien CommercialLab agar kru bisa menyiapkan lampu sebelum Anda tiba.",
            en: "A focused brief saves at least an hour on set. You can also enter your shot list directly inside the CommercialLab Client Portal so our crew pre lights before you arrive.",
          },
        ],
        bullets: [
          { id: "Tujuan kampanye dan kanal tayang (marketplace, Instagram, billboard)", en: "Campaign goal and placements (marketplace, Instagram, print)" },
          { id: "Rasio aspek wajib (1:1, 4:5, 9:16, 16:9)", en: "Required aspect ratios (1:1, 4:5, 9:16, 16:9)" },
          { id: "Referensi moodboard 5 sampai 8 gambar terbaik", en: "Curated moodboard of 5 to 8 reference frames" },
          { id: "Urutan prioritas bidikan dari hero hingga detail", en: "Prioritized shot list from hero frames to texture details" },
          { id: "Daftar properti dan kontak PIC di hari produksi", en: "Prop checklist and day of shoot point of contact" },
        ],
      },
    ],
    hasDownloadableTemplate: true,
  },
];

export const SEED_FAQS: FaqItem[] = [
  // Booking
  {
    id: "faq-1",
    group: "booking",
    question: { id: "Bolehkah saya membawa fotografer dan peralatan sendiri?", en: "Can I bring my own photographer and gear?" },
    answer: {
      id: "Tentu saja. Sewa ruang studio saja diperbolehkan tanpa biaya tambahan untuk membawa kamera, lampu, atau kru Anda sendiri.",
      en: "Yes, studio only rental is welcome with zero extra fees for bringing your own photographer, videographer, or gear.",
    },
  },
  {
    id: "faq-2",
    group: "booking",
    question: { id: "Seberapa jauh hari saya bisa melakukan booking?", en: "How far in advance can I book a studio?" },
    answer: {
      id: "Klien umum dapat booking hingga 45 hari ke depan. Anggota tier Gold dan Black mendapatkan akses prioritas hingga 60 hari ke depan.",
      en: "Standard accounts can book up to 45 days ahead. Gold and Black members unlock priority booking up to 60 days ahead.",
    },
  },
  {
    id: "faq-3",
    group: "booking",
    question: { id: "Apakah ada jam minimal pemesanan?", en: "Is there a minimum booking duration?" },
    answer: {
      id: "Lab Foto Produk memiliki minimal 1 jam. Aula Siklorama, Loft Cahaya Alami, Ruang Podcast, dan Studio Livestream memiliki minimal 2 jam.",
      en: "Product Table Lab has a 1 hour minimum. Cyclorama Hall, Daylight Loft, Podcast Room, and Livestream Studio have a 2 hour minimum.",
    },
  },
  // Payment
  {
    id: "faq-4",
    group: "payment",
    question: { id: "Bisakah membayar dengan QRIS, Virtual Account, atau DP?", en: "Can I pay with QRIS or bank transfer? Is a down payment possible?" },
    answer: {
      id: "Ya, semua pembayaran diproses instan melalui Xendit (QRIS, VA BCA, BNI, BRI, Mandiri, Permata, OVO, DANA, ShopeePay, LinkAja, serta kartu). Untuk transaksi di atas Rp 3.000.000, tersedia opsi DP 50% dengan pelunasan maksimal 24 jam sebelum sesi.",
      en: "Yes, payments process instantly via Xendit (QRIS, BCA, BNI, BRI, Mandiri, Permata Virtual Accounts, OVO, DANA, ShopeePay, LinkAja, and cards). Orders over Rp 3.000.000 qualify for a 50% down payment, with the balance due 24 hours before your session.",
    },
  },
  {
    id: "faq-5",
    group: "payment",
    question: { id: "Apakah tersedia faktur pajak (PPN) untuk perusahaan?", en: "Do you provide tax invoices (faktur pajak) for companies?" },
    answer: {
      id: "Ya. Masukkan nama perusahaan dan NPWP di formulir booking atau halaman Profil Klien. Faktur pajak resmi diterbitkan setelah pembayaran lunas.",
      en: "Yes. Enter your company name and NPWP during checkout or in your Client Profile. Official Indonesian tax invoices are issued upon payment.",
    },
  },
  {
    id: "faq-6",
    group: "payment",
    question: { id: "Berapa lama slot saya ditahan saat proses pembayaran?", en: "How long are my selected slots held during checkout?" },
    answer: {
      id: "Slot Anda dikunci otomatis selama 15 menit sejak menekan tombol bayar. Jika pembayaran belum selesai dalam 15 menit, slot dilepas kembali otomatis.",
      en: "Your slots are locked automatically for 15 minutes once you click Pay. Unpaid holds expire automatically so slots reopen.",
    },
  },
  // Studio Use
  {
    id: "faq-7",
    group: "studio",
    question: { id: "Apakah tersedia area parkir dan loading barang? Seberapa awal saya boleh datang?", en: "Is there parking and a loading area? How early can I arrive for setup?" },
    answer: {
      id: "Setiap booking mencakup parkir gratis 2 mobil dan area muat langsung. Anda dapat datang 15 menit lebih awal untuk registrasi di lobi, sementara waktu bongkar muat dan setup di dalam studio termasuk dalam jam booking.",
      en: "Every booking includes free parking for 2 cars and a dedicated load in bay. You may check in at reception 15 minutes early; load in and setup inside the stage count toward booked time.",
    },
  },
  {
    id: "faq-8",
    group: "studio",
    question: { id: "Apa yang terjadi jika sesi saya melebihi waktu (overtime)?", en: "What happens if my session runs over time?" },
    answer: {
      id: "Selama slot berikutnya tidak terisi, lembur dihitung per 30 menit dengan tarif 1,25 kali tarif per jam dan dibayarkan melalui tautan pembayaran Xendit dari staf kami.",
      en: "Subject to availability, overtime is billed per 30 minutes at 1.25 times the hourly rate and settled via a Xendit payment link sent by our staff.",
    },
  },
  {
    id: "faq-9",
    group: "studio",
    question: { id: "Apakah makanan, hewan peliharaan, mesin asap, konfeti, atau api diperbolehkan?", en: "Are food, pets, smoke machines, confetti or open flames allowed?" },
    answer: {
      id: "Pemotretan makanan diperbolehkan di Lab Foto Produk dengan alas pelindung. Mesin asap hanya diperbolehkan dengan hazer berizin terlebih dahulu. Konfeti dikenakan biaya pembersihan tambahan. Api terbuka dan rokok di dalam ruangan dilarang keras.",
      en: "Food shoots are welcome in Product Table Lab with surface protection. Haze machines require prior approval. Confetti incurs a cleanup fee. Open flames and indoor smoking are strictly prohibited.",
    },
  },
  // Gear
  {
    id: "faq-10",
    group: "gear",
    question: { id: "Apakah sewa peralatan di dalam studio membutuhkan uang jaminan?", en: "Do I need a security deposit for in studio gear rental?" },
    answer: {
      id: "Tidak. Pemakaian peralatan di dalam studio CommercialLab tidak memerlukan uang jaminan. Uang jaminan hanya berlaku untuk penyewaan ke luar lokasi.",
      en: "No. In studio gear rental requires zero security deposit. Deposits only apply to gear taken outside our Kemang facility.",
    },
  },
  {
    id: "faq-11",
    group: "gear",
    question: { id: "Apakah saya bisa menambah alat di hari H?", en: "Can I add extra gear on the day of my shoot?" },
    answer: {
      id: "Bisa, selama stok tersedia. Staf kami mencatat penambahan di lokasi atau Anda dapat menambahkannya dari halaman detail booking di Portal Klien.",
      en: "Yes, subject to live stock. Our gear desk can check out extra items on site or you can add them directly from your booking detail page.",
    },
  },
  // Crew
  {
    id: "faq-12",
    group: "crew",
    question: { id: "Berapa durasi minimal pemesanan kru?", en: "What is the minimum duration when booking crew?" },
    answer: {
      id: "Fotografer, videografer, teknisi podcast, operator livestream, dan asisten lampu memiliki minimal 2 jam. MUA dan stylist dihitung per sesi.",
      en: "Photographers, videographers, podcast engineers, livestream operators, and lighting assistants carry a 2 hour minimum. MUA and stylists are billed per session.",
    },
  },
  {
    id: "faq-13",
    group: "crew",
    question: { id: "Bagaimana cara membagikan brief dan daftar bidikan ke kru?", en: "How do I share my creative brief and shot list with the crew?" },
    answer: {
      id: "Setelah booking terkonfirmasi, buka detail booking di Portal Klien untuk mengisi daftar bidikan interaktif dan catatan brief yang langsung terlihat oleh kru di Portal Staf.",
      en: "Once confirmed, open your booking inside the Client Portal to fill out the interactive shot list and brief, which syncs straight to your assigned crew in the Staff Portal.",
    },
  },
  // Files and Delivery
  {
    id: "faq-14",
    group: "files",
    question: { id: "Berapa lama sampai saya menerima hasil file produksi?", en: "How long until I receive my files?" },
    answer: {
      id: "File mentah tersedia di hari yang sama melalui galeri klien. Foto retouch selesai dalam 3 sampai 5 hari kerja. Video edit selesai dalam 5 sampai 10 hari kerja. Episode podcast selesai dalam 3 hari kerja. Opsi kilat 24 jam tersedia.",
      en: "Raw files arrive the same day via your private gallery. Retouched photos take 3 to 5 business days. Edited videos take 5 to 10 business days. Podcast episodes take 3 business days. 24 hour rush delivery is available.",
    },
  },
  {
    id: "faq-15",
    group: "files",
    question: { id: "Berapa lama file saya tersimpan di galeri klien?", en: "How long are my files stored in the client gallery?" },
    answer: {
      id: "Galeri tetap aktif selama 30 hari setelah status terkirim, dengan pengingat 7 hari sebelumnya. Anda dapat memperpanjang penyimpanan selama 30 hari lagi dengan biaya Rp 150.000 melalui Xendit.",
      en: "Galleries remain active for 30 days after final delivery, with a reminder sent 7 days before expiry. You can extend storage by another 30 days for Rp 150.000 via Xendit.",
    },
  },
  {
    id: "faq-16",
    group: "files",
    question: { id: "Bisakah saya membagikan galeri ke tim atau klien saya?", en: "Can I share my gallery with teammates or clients?" },
    answer: {
      id: "Ya. Di Portal Klien Anda dapat membuat tautan berbagi baca saja dengan opsi kata sandi, tanggal kedaluwarsa, dan izin unduh.",
      en: "Yes. Inside the Client Portal you can generate a read only share link with optional password protection, expiry date, and download toggle.",
    },
  },
  // Podcast
  {
    id: "faq-17",
    group: "podcast",
    question: { id: "Apakah Ruang Podcast kedap suara? Bisakah siaran langsung ke YouTube?", en: "Is the podcast room soundproof? Can I livestream directly to YouTube?" },
    answer: {
      id: "Ruang Podcast menggunakan perlakuan akustik profesional yang meredam gema dan kebisingan luar. Ya, Anda bisa siaran langsung ke YouTube, Instagram, atau Zoom dengan jalur internet fiber studio.",
      en: "Yes, our Podcast Room features professional acoustic treatment to suppress echo and outside noise, and you can stream live straight to YouTube or Zoom over our fiber connection.",
    },
  },
  {
    id: "faq-18",
    group: "podcast",
    question: { id: "Apakah saya perlu membawa kartu memori sendiri untuk podcast?", en: "Do I need to bring my own SD card for podcast recording?" },
    answer: {
      id: "Tidak wajib. Kami merekam ke media studio dan langsung mengunggah file mentah ke galeri klien Anda, atau menyalinnya ke SSD eksternal yang Anda bawa.",
      en: "Not required. We record onto studio media and upload raw files straight to your client gallery, or copy them onto your external SSD right after wrap.",
    },
  },
  // Policies
  {
    id: "faq-19",
    group: "policies",
    question: { id: "Bagaimana aturan pembatalan dan jadwal ulang?", en: "What are your cancellation and reschedule policies?" },
    answer: {
      id: "Pembatalan lebih dari 72 jam sebelum sesi mendapat pengembalian 100% berupa kredit atau 90% ke metode pembayaran asal. Antara 24 sampai 72 jam mendapat 50% kredit. Kurang dari 24 jam tidak dapat dikembalikan. Jadwal ulang gratis 1 kali jika diajukan lebih dari 48 jam sebelumnya, setelah itu biaya Rp 100.000.",
      en: "Cancellations more than 72 hours ahead receive 100% studio credit or a 90% refund to the original method. Between 24 and 72 hours receives 50% credit. Under 24 hours is non refundable. One reschedule is free more than 48 hours ahead; after that a Rp 100.000 fee applies.",
    },
  },
  {
    id: "faq-20",
    group: "policies",
    question: { id: "Apakah ada biaya pengecatan ulang lantai siklorama?", en: "Is there a cyclorama repainting fee?" },
    answer: {
      id: "Pelindung sepatu kami sediakan gratis. Jika terjadi noda permanen, lecet berat, atau ban kendaraan meninggalkan bekas di lantai siklorama, biaya pengecatan ulang sebesar Rp 500.000 akan ditagihkan.",
      en: "Complimentary shoe covers are provided at check in. If heavy scuffs, stains, or tire marks require resurfacing the cove, a Rp 500.000 repainting fee applies.",
    },
  },
];

export const SEED_PORTFOLIO: PortfolioItem[] = [
  {
    id: "port-1",
    category: "photo",
    title: { id: "Kampanye Koleksi Musim Karsa Apparel", en: "Karsa Apparel Seasonal Lookbook" },
    client: "Karsa Apparel",
    studioSlug: "daylight",
    image: "/images/portfolioFashion.jpg",
    deliverableNote: { id: "42 foto retouch editorial + video reels", en: "42 editorial retouched stills + reels" },
  },
  {
    id: "port-2",
    category: "photo",
    title: { id: "Katalog Kopi & Pastry Kopi Senja", en: "Kopi Senja Artisanal Menu Shoot" },
    client: "Kopi Senja Roastery",
    studioSlug: "product",
    image: "/images/portfolioFood.jpg",
    deliverableNote: { id: "65 foto menu & kemasan ecommerce", en: "65 menu & ecommerce packaging stills" },
  },
  {
    id: "port-3",
    category: "video",
    title: { id: "Film Peluncuran Brand Sora Beauty", en: "Sora Beauty Hero Launch Film" },
    client: "Sora Beauty",
    studioSlug: "cyclorama",
    image: "/images/studioCyclorama.jpg",
    deliverableNote: { id: "Video hero 60 detik 4K + 6 cutdown vertikal", en: "60 s 4K hero commercial + 6 vertical cutdowns" },
  },
  {
    id: "port-4",
    category: "podcast",
    title: { id: "Suara Bisnis Musim ke 4 (12 Episode)", en: "Suara Bisnis Season 4 (12 Episodes)" },
    client: "Suara Bisnis Media",
    studioSlug: "podcast",
    image: "/images/studioPodcast.jpg",
    deliverableNote: { id: "12 episode 3 kamera + 60 klip vertikal", en: "12 three camera episodes + 60 vertical clips" },
  },
  {
    id: "port-5",
    category: "video",
    title: { id: "Maraton Live Selling 12.12 Lumina", en: "Lumina 12.12 Live Selling Marathon" },
    client: "Lumina Official Store",
    studioSlug: "live",
    image: "/images/studioLive.jpg",
    deliverableNote: { id: "24 jam siaran tanpa putus fiber 1 Gbps", en: "24 hours uninterrupted 1 Gbps fiber broadcast" },
  },
  {
    id: "port-6",
    category: "photo",
    title: { id: "Katalog Keramik & Perawatan Kulit Nusa", en: "Nusa Botanical Ceramic & Skincare Catalog" },
    client: "Nusa Botanical",
    studioSlug: "product",
    image: "/images/studioProduct.jpg",
    deliverableNote: { id: "50 foto putih bersih + 12 set editorial", en: "50 clean white cutouts + 12 styled scenes" },
  },
];

export const SEED_TESTIMONIALS = [
  {
    id: "test-1",
    name: "Nadya Pramesti",
    company: "Karsa Apparel",
    rating: 5,
    quote: {
      id: "Booking per jam transparan dan galeri proofing online membuat tim brand kami memilih 30 foto kampanye hanya dalam setengah jam.",
      en: "Transparent hourly pricing and the online proofing gallery let our brand team finalize 30 campaign selects in thirty minutes.",
    },
  },
  {
    id: "test-2",
    name: "Arif Rahman",
    company: "Suara Bisnis Podcast",
    rating: 5,
    quote: {
      id: "Ruang Podcast terbaik di Jakarta Selatan. Datang bawa catatan, duduk, rekam 3 kamera, dan file langsung masuk galeri di hari yang sama.",
      en: "Best podcast room in South Jakarta. Walk in with notes, record 3 cameras cleanly, and raw files hit our gallery the same evening.",
    },
  },
  {
    id: "test-3",
    name: "Dimas Wijaya",
    company: "Kopi Senja Roastery",
    rating: 5,
    quote: {
      id: "Rig overhead dan meja di Lab Foto Produk sangat mempercepat jadwal foto 50 SKU kami untuk katalog marketplace.",
      en: "The overhead rig and dual prep tables inside Product Table Lab let us finish 50 marketplace SKUs well ahead of schedule.",
    },
  },
  {
    id: "test-4",
    name: "Melisa Tan",
    company: "Lumina Official Store",
    rating: 5,
    quote: {
      id: "Internet fiber 1 Gbps dan operator OBS mereka menyelamatkan puncak kampanye Shopee Live dan TikTok Shop kami.",
      en: "Their dedicated 1 Gbps fiber and calm OBS operator powered our highest revenue TikTok Shop and Shopee Live night.",
    },
  },
  {
    id: "test-5",
    name: "Rania Kusuma",
    company: "Sora Beauty",
    rating: 5,
    quote: {
      id: "Loft Cahaya Alami punya tekstur dinding dan sinar pagi yang tidak perlu banyak penyuntingan lagi. Diskon pagi 15% jadi bonus luar biasa.",
      en: "Daylight Loft gave us architectural shadows straight out of camera, and the 15% weekday morning off peak discount was a welcome bonus.",
    },
  },
  {
    id: "test-6",
    name: "Bima Santoso",
    company: "Framehouse Agency",
    rating: 5,
    quote: {
      id: "Faktur pajak rapi, QR check in cepat, dan stok kamera serta lampu selalu terawat. Sekarang semua proyek klien kami dipusatkan di sini.",
      en: "Clean tax invoicing, fast QR check in, and impeccably maintained cinema gear. We now route most of our Jakarta shoots here.",
    },
  },
];

export const SEED_INDUSTRIES = [
  {
    id: "ecommerce",
    title: { id: "Penjual Ecommerce & UMKM", en: "Ecommerce Sellers & UMKM" },
    desc: {
      id: "Foto katalog cepat 15 sampai 25 SKU per jam, video produk pendek, dan retouch latar putih bersih untuk Tokopedia, Shopee, dan situs web.",
      en: "High speed 15 to 25 SKU per hour catalog shoots, product clips, and crisp white background retouching for marketplaces and storefronts.",
    },
    recommendedStudio: "product",
  },
  {
    id: "fashion",
    title: { id: "Brand Fashion & Lookbook", en: "Fashion & Lookbook Brands" },
    desc: {
      id: "Aula Siklorama 10 x 12 m atau Loft Cahaya Alami lengkap dengan ruang ganti, steamer, cermin penuh, dan tethering Capture One.",
      en: "10 x 12 m Cyclorama Hall or Daylight Loft complete with private wardrobe room, garment steamer, and Capture One tethering.",
    },
    recommendedStudio: "cyclorama",
  },
  {
    id: "fnb",
    title: { id: "F&B & Kuliner", en: "F&B & Culinary" },
    desc: {
      id: "Meja produk tahan panas, rig overhead flatlay, properti tekstur batu, dan lensa makro untuk foto menu dan kemasan makanan.",
      en: "Dedicated food prep bench, overhead flatlay rig, travertine surfaces, and macro lenses for menus and beverage campaigns.",
    },
    recommendedStudio: "product",
  },
  {
    id: "beauty",
    title: { id: "Kecantikan & Skincare", en: "Beauty & Skincare" },
    desc: {
      id: "Cahaya alami lembut dan strobe Profoto berpresisi warna tinggi untuk potret close up kulit serta foto botol kaca.",
      en: "Soft natural window light and color accurate Profoto strobes for clean beauty close ups and glass packaging.",
    },
    recommendedStudio: "daylight",
  },
  {
    id: "podcasters",
    title: { id: "Podcaster & Kreator YouTube", en: "Podcasters & YouTube Creators" },
    desc: {
      id: "Ruang akustik 4 kursi dengan 4x Shure SM7B, 3 kamera, dan layanan potong klip vertikal berteks.",
      en: "4 seat acoustic studio with 4x Shure SM7B mics, 3 cameras, and captioned vertical clip production.",
    },
    recommendedStudio: "podcast",
  },
  {
    id: "live",
    title: { id: "Penjual Livestream", en: "Livestream Sellers" },
    desc: {
      id: "Studio fiber dedicated 1 Gbps, operator OBS, teleprompter, dan paket bulanan 8 sesi di jam prime time.",
      en: "Dedicated 1 Gbps fiber studio, OBS operators, teleprompter, and 8 session monthly prime time packages.",
    },
    recommendedStudio: "live",
  },
  {
    id: "corporate",
    title: { id: "Korporat & Eksekutif", en: "Corporate & Executive Teams" },
    desc: {
      id: "Potret profil direksi, video tahunan perusahaan, webinar nasional, lengkap dengan faktur pajak PPN resmi.",
      en: "Leadership portraits, annual report films, and executive webinars complete with official VAT tax invoices.",
    },
    recommendedStudio: "daylight",
  },
  {
    id: "agencies",
    title: { id: "Agensi Kreatif & Rumah Produksi", en: "Creative Agencies & Production Houses" },
    desc: {
      id: "Listrik 3 fase, pintu muat van, stok alat cinema internal, dan galeri proofing yang bisa dibagikan ke klien Anda.",
      en: "3 phase power, drive in loading door, in house cinema gear, and shareable client proofing galleries.",
    },
    recommendedStudio: "cyclorama",
  },
];

export const SEED_POLICIES = [
  {
    id: "arrival",
    title: { id: "Waktu Kedatangan, Setup, dan Pembongkaran", en: "Arrival, Setup, and Wrap Time" },
    body: {
      id: "Waktu muat barang, setup lampu, tata rias di dalam panggung, serta pembongkaran dihitung dalam jam booking Anda. Tamu diperbolehkan hadir di lobi 15 menit sebelum jadwal untuk proses check in QR.",
      en: "Load in, lighting setup, stage makeup, and strike all take place within your booked hours. Guests may arrive at reception 15 minutes prior for QR check in.",
    },
  },
  {
    id: "cancellation",
    title: { id: "Pembatalan dan Jadwal Ulang", en: "Cancellation and Rescheduling" },
    body: {
      id: "Pembatalan lebih dari 72 jam sebelum sesi mendapatkan pengembalian 100% berupa kredit studio atau 90% ke metode pembayaran asal. Pembatalan 24 sampai 72 jam mendapatkan 50% kredit studio. Kurang dari 24 jam tidak dapat dikembalikan. Jadwal ulang gratis 1 kali bila diajukan lebih dari 48 jam sebelumnya; kurang dari 48 jam dikenakan biaya Rp 100.000 sesuai ketersediaan.",
      en: "Cancellations over 72 hours prior receive 100% studio credit or a 90% refund to the original payment method. Between 24 and 72 hours receives 50% credit. Under 24 hours is non refundable. One reschedule is free over 48 hours ahead; within 48 hours a Rp 100.000 fee applies subject to availability.",
    },
  },
  {
    id: "overtime",
    title: { id: "Kebijakan Lembur (Overtime)", en: "Overtime Policy" },
    body: {
      id: "Setiap sesi menyertakan jeda pembersihan 30 menit sesudahnya. Bila sesi melewati waktu akhir yang dipesan, biaya lembur dihitung per 30 menit dengan tarif 1,25 kali tarif per jam studio dan ditagihkan lewat tautan Xendit saat check out.",
      en: "Every booking includes a 30 minute turnover buffer afterwards. Sessions running past their scheduled end time are billed per 30 minutes at 1.25 times the studio hourly rate via a Xendit checkout link.",
    },
  },
  {
    id: "cyclorama",
    title: { id: "Perawatan Lantai Siklorama", en: "Cyclorama Floor Care" },
    body: {
      id: "Mohon jaga kebersihan permukaan infinity cove putih. Pelindung sepatu disediakan gratis di pintu masuk. Kerusakan berat, goresan, atau noda permanen yang membutuhkan pengecatan ulang dikenakan biaya Rp 500.000.",
      en: "Please keep the white infinity cove clean using the complimentary shoe covers provided. Permanent scuffs, stains, or heavy marks requiring resurfacing incur a Rp 500.000 repainting fee.",
    },
  },
  {
    id: "gearLiability",
    title: { id: "Tanggung Jawab Kerusakan Peralatan", en: "Gear Damage Liability" },
    body: {
      id: "Semua alat diperiksa kondisinya bersama klien saat serah terima dan pengembalian. Klien bertanggung jawab atas biaya perbaikan atau penggantian jika terjadi kerusakan akibat kelalaian selama pemakaian.",
      en: "All equipment is inspected together with the client at checkout and return. Clients are responsible for repair or replacement costs resulting from negligence during the rental period.",
    },
  },
  {
    id: "conduct",
    title: { id: "Kapasitas, Kebisingan, dan Keamanan Ruang", en: "Capacity, Noise, and Safety Rules" },
    body: {
      id: "Patuhi batas kapasitas maksimal setiap ruangan. Dilarang merokok atau menggunakan api terbuka di seluruh area dalam ruangan. Jaga ketenangan koridor khususnya saat Ruang Podcast sedang merekam. Klien bertanggung jawab penuh atas lisensi musik dalam konten yang dipublikasikan.",
      en: "Respect each studio maximum capacity. Smoking and open flames are strictly prohibited indoors. Please keep hallway noise low whenever the Podcast Room recording light is active. Clients hold full responsibility for music licensing in published media.",
    },
  },
  {
    id: "privacy",
    title: { id: "Privasi, Izin Foto, dan Retensi Data", en: "Privacy, Photo Release, and Data Retention" },
    body: {
      id: "Kami tidak pernah mempublikasikan hasil karya klien tanpa izin tertulis. Galeri file disimpan aman selama 30 hari pasca pengiriman (dapat diperpanjang Rp 150.000 per 30 hari). Data akun dan transaksi disimpan sesuai peraturan perlindungan data pribadi di Indonesia.",
      en: "CommercialLab never publishes client footage without written release. Delivery galleries remain hosted for 30 days after final delivery (extendable for Rp 150.000 per 30 days). Account and transaction records are handled in compliance with Indonesian personal data protection standards.",
    },
  },
];

