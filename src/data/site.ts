// Single source of truth for site data.
// Every field traces to docs/brand-research.md (CUP-3). Nothing invented.
// Fields the research could not confirm are omitted, not filled with placeholders.

export const site = {
  name: 'VALPURE',
  legalName: 'VAL BEAUTY & SLIMMING',
  // Verbatim from the logo artwork and Linktree: "- Your Luxurious Beauty -"
  tagline: '- Your Luxurious Beauty -',
  url: 'https://valpure.id',
  // Functional positioning that repeats across every channel. The brand's own
  // "#1 Slimming & Contouring" claim is unverified and is deliberately not used.
  positioning: 'Klinik kecantikan & slimming — alat lengkap, harga terjangkau.',
  description:
    'VALPURE — klinik kecantikan & slimming dengan 5 cabang: Purwokerto, Banyumas, Kroya, Karawang, dan Solo. Buka setiap hari 09.00-19.00 WIB.',
  // Promoted on every branch post; applies to all locations.
  hours: 'Setiap hari, 09.00-19.00 WIB',
  socials: [
    { label: 'Instagram', handle: '@valbeautyslimming', href: 'https://instagram.com/valbeautyslimming' },
    { label: 'Before-After', handle: '@beforeafterval', href: 'https://instagram.com/beforeafterval' },
    { label: 'TikTok', handle: '@valbeautyslimming', href: 'https://tiktok.com/@valbeautyslimming' },
    { label: 'Threads', handle: '@valbeautyslimming', href: 'https://www.threads.com/@valbeautyslimming' },
    { label: 'Shopee', handle: 'VALPURE SKINCARE', href: 'https://shopee.co.id/valpure' },
  ],
};

// Addresses and WhatsApp numbers verbatim from the branch table in brand-research.md.
// `wa` is digits only for wa.me links; `waDisplay` keeps the published formatting.
export const branches = [
  {
    slug: 'purwokerto',
    city: 'Purwokerto',
    region: 'Jawa Tengah',
    role: 'Klinik pusat',
    address: 'Jl. D.I. Panjaitan no. 167, Purwokerto Selatan, Jawa Tengah 53141',
    landmark: 'depan Dealer Yamaha',
    wa: '62895403250140',
    waDisplay: '0895-4032-50140',
  },
  {
    slug: 'banyumas',
    city: 'Banyumas',
    region: 'Jawa Tengah',
    role: 'Cabang',
    address: 'Ruko Trisula, Jl. Jend. Gatot Subroto, Sudagaran, Banyumas, Jawa Tengah 53192',
    landmark: 'sebelah BRI Banyumas',
    wa: '6285647018139',
    waDisplay: '0856-4701-8139',
  },
  {
    slug: 'kroya',
    city: 'Kroya',
    region: 'Jawa Tengah',
    role: 'Cabang',
    address: 'Jl. Jend. A. Yani, Kedawung, Kroya, Jawa Tengah 53282',
    landmark: 'sebelah BCA Kroya',
    wa: '6285225841607',
    waDisplay: '0852-2584-1607',
  },
  {
    slug: 'karawang',
    city: 'Karawang',
    region: 'Jawa Barat',
    role: 'Cabang',
    address: 'Ruko Kartika Residence, A1B no. 12A & 14, Klari, Karawang, Jawa Barat 41311',
    landmark: 'depan Food Park Kartika Residence',
    wa: '6285746149200',
    waDisplay: '0857-46-149-200',
  },
  {
    slug: 'solo',
    city: 'Solo',
    region: 'Jawa Tengah',
    role: 'Cabang',
    // Street address is not published anywhere; only the WhatsApp number is.
    address: null,
    landmark: null,
    // WA Solo still carries the same digits as Kroya in every published source —
    // shown as-is, pending confirmation from the brand. Do not "fix" by guessing.
    wa: '6285225841607',
    waDisplay: '085-225-84-1607',
  },
];

export const branchByCity = (city) => branches.find((b) => b.city === city) ?? null;

// Service categories follow the brand's own IG highlights menu
// (Menu / Hair / SLIM+ / LIPS+ / Skin Booster / Botox / LHALA Peel / Contouring / ZIFU+).
// Treatment names below are verbatim from brand-research.md §2.
export const services = [
  {
    slug: 'slimming',
    title: 'Slimming',
    kicker: 'Pilar 01',
    summary:
      'Program penurunan lemak tubuh dengan alat yang dipilih sesuai area, bukan satu mesin untuk semua orang.',
    intro:
      'Slimming di VALPURE memakai beberapa modalitas berbeda. Yang menentukan pilihan bukan tren, tapi area lemak, ketebalan jaringan, dan target yang kamu bawa saat konsultasi.',
    treatments: [
      'Fat Freezing (cryolipolysis)',
      'EMSculpt+ body sculpting',
      'Mesolipo Spanyol + Skin Tightening',
      'Meso Metabolic Burner',
      'Skin Booster',
    ],
    points: [
      'Konsultasi awal memetakan area dan menetapkan target yang bisa dievaluasi.',
      'Alat dipilih per area — fat freezing untuk area lemak besar, mesolipo untuk area kecil.',
      'Evaluasi berkala dengan ukur dan foto, bukan perasaan setelah sesi.',
    ],
    note: 'Untuk area lemak membandel yang besar, fat freezing umumnya lebih awet dibanding mesolipo yang butuh volume lebih banyak.',
  },
  {
    slug: 'contouring',
    title: 'Contouring',
    kicker: 'Pilar 02',
    summary:
      'Pembentukan garis wajah dan tubuh pada area spesifik: rahang, pipi, hidung, dagu, sampai kontur tubuh.',
    intro:
      'Contouring menangani area yang tidak berubah hanya dengan diet — garis rahang, pipi chubby, smile line, sampai proporsi tubuh. Rencana dibuat per area, dengan batas yang jelas sejak konsultasi pertama.',
    treatments: [
      'Threadlift',
      'Botox Korea (dahi / rahang / full face)',
      'Bio-Filler Collagen Stimulator',
      'Lips Booster (LIPS+)',
      'Brow Booster',
    ],
    points: [
      'Konsultasi area: mana yang diubah, mana yang dibiarkan, dan kenapa.',
      'Jumlah sesi dan area disepakati di depan, supaya tidak ada tagihan yang membengkak.',
      'Evaluasi dengan foto pada sudut dan pencahayaan yang sama.',
    ],
    note: 'Tindakan injeksi hanya dilakukan setelah asesmen riwayat medis dan kontraindikasi.',
  },
  {
    slug: 'kulit',
    title: 'Kulit & Wajah',
    kicker: 'Pilar 03',
    summary:
      'Perawatan kulit berbasis alat dan booster: pigmentasi, jerawat, kusam, sampai peremajaan.',
    intro:
      'Lini kulit menangani masalah permukaan dan lapisan lebih dalam — flek, jerawat, bekas jerawat, kusam, dan tanda penuaan. Pendekatannya bertahap, disesuaikan kondisi kulit saat asesmen.',
    treatments: [
      'PICO+ laser',
      'ZIFU+',
      'IPL',
      'Laser Stretchmark',
      'Hapus Tato',
      'HIFU',
      'DNA Skin Booster Korea',
      'Regenpro Skin Booster 3-in-1 (Italia)',
      'LHALA Peel',
      'Caviar Oxygen Facial',
      'Hydra Facial',
      'Paket acne 12-in-1',
    ],
    points: [
      'Asesmen kondisi kulit sebelum menentukan modalitas dan intensitas.',
      'Booster dan laser dijadwalkan berjarak, bukan ditumpuk dalam satu hari.',
      'Perawatan rumah (sunscreen, barrier repair) jadi bagian rencana, bukan tambahan.',
    ],
    note: 'Kulit yang sedang aktif meradang atau terinfeksi ditunda sampai kondisinya stabil.',
  },
  {
    slug: 'hair-beauty',
    title: 'Hair & Beauty',
    kicker: 'Pilar 04',
    summary:
      'Rambut, kuku, dan perawatan tubuh: smoothing, keratin, hair coloring, nail art, waxing, eyelash, brow.',
    intro:
      'VALPURE bukan hanya klinik medis — layanan salon dan beauty ikut berjalan di cabang yang sama. Ini yang membuat kunjungan bisa digabung: satu jadwal untuk treatment dan perawatan rutin.',
    treatments: [
      'Smoothing',
      'Keratin',
      'Hair Coloring',
      'Hair Spa / Creambath',
      'Nail Art & Manicure / Pedicure',
      'Eyelash Extension',
      'Brow Lamination',
      'Waxing + IPL Hair Removal',
      'Callus Spa',
      'Spa',
    ],
    points: [
      'Layanan beauty bisa digabung dengan jadwal treatment di hari yang sama.',
      'Produk yang dipakai dikonsultasikan dulu untuk kulit sensitif.',
      'Harga per layanan dikonfirmasi via WhatsApp cabang karena promo berubah.',
    ],
    note: null,
  },
];

// Product names verbatim from brand-research.md §3 (Shopee store VALPURE SKINCARE, shop 432415812).
// `price` is only filled where the research actually captured it. null = "cek harga di Shopee",
// because the store page blocks scraping and no verified price exists for that item.
export const products = [
  {
    name: 'VALPURE Calm Down Skin Barrier Repair',
    size: '10 g',
    category: 'Pelembap / skin barrier',
    price: 'Rp53.000',
    note: 'Terdaftar BPOM: NA18260112165. Varian tube & pot 10/15/30 g.',
  },
  {
    name: 'VALPURE (2-in-1) Revitalize Anti-Aging Toner & Cleanser',
    size: '100 ml',
    category: 'Toner + pembersih',
    price: 'Rp53.000',
    note: null,
  },
  {
    name: 'VALPURE Glowing Facial Wash',
    size: '100 ml',
    category: 'Pembersih wajah',
    price: 'Rp53.000',
    note: null,
  },
  {
    name: 'VALPURE Detox • Bebas Jerawat Beruntusan',
    size: '10 g',
    category: 'Perawatan jerawat',
    price: 'Rp174.000',
    note: null,
  },
  {
    name: 'VALPURE Cyswhite Advance Anti Oxydant',
    size: '10 g',
    category: 'Antioksidan / pencerah',
    price: null,
    note: null,
  },
  {
    name: 'VALPURE Ultra Light Sunscreen SPF 50+ PA+4 with Blue Light Filter',
    size: '10 g',
    category: 'Tabir surya',
    price: null,
    note: null,
  },
  {
    name: 'VALPURE Paket Whitening Booster (4-in-1)',
    size: 'Paket',
    category: 'Bundling',
    price: null,
    note: null,
  },
  {
    name: 'HALAL Strengthen Gel',
    size: null,
    category: 'Gel',
    price: null,
    note: null,
  },
];

// Only names that appear in a public source. No specialist title is published anywhere,
// so none is written here — the doctor is credited exactly as the brand credits her.
export const team = [
  {
    name: 'dr. Vincensia Valentine',
    role: 'Founder & Dokter Penanggung Jawab',
    note: 'Tampil sebagai wajah brand di seluruh kanal resmi (@valbeautyslimming).',
    source: 'Bio resmi Instagram, TikTok, dan Threads VALPURE.',
  },
];

// Verbatim public reviews. Attributed, unedited. The first two are about beauty services,
// not slimming — kept because they are real, not because they prove a slimming claim.
export const testimonials = [
  {
    quote:
      'Pernah manicure pedicure di Val Beauty, sangat fast respon pengerjaan manicure dan pedicure memuaskan dan detail.',
    author: 'SC Wulandarii',
    source: 'idfirms, 16 Juni 2023 — cabang Purwokerto',
    topic: 'Beauty',
  },
  {
    quote:
      'Besttt banget deh sama pelayanan di VAL sangat baik, tempatnya super clean jdi tambah betah. Hasil eylashnya yg nyaman ga bikin risih bulutnya lembutt.',
    author: 'Riski',
    source: 'idfirms, 19 Juli 2023 — cabang Banyumas',
    topic: 'Beauty',
  },
  {
    quote: 'Langsinggg bersama Vall. Target turun 5kg bulan ini.',
    author: '@novi_sasmita9',
    source: 'Instagram, 2 Juli 2026',
    topic: 'Slimming',
  },
];

// Nav labels follow the board mockup verbatim (English); page bodies stay Indonesian.
export const nav = [
  { href: '/', label: 'Home' },
  { href: '/tentang/', label: 'About' },
  { href: '/layanan/', label: 'Treatments', children: services.map((s) => ({ href: `/layanan/${s.slug}/`, label: s.title })) },
  { href: '/produk/', label: 'VALPURE Skincare' },
  { href: '/cabang/', label: 'Our Clinics', children: branches.map((b) => ({ href: `/cabang/#${b.slug}`, label: b.city })) },
  { href: '/artikel/', label: 'Articles' },
  { href: '/kontak/', label: 'Contact' },
];

export const waLink = (digits, message) =>
  `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
