// Articles are written only from facts already captured in docs/brand-research.md.
// No dates, no promo prices, no claims the research did not verify.
// If a topic has no source, there is no article — an empty section beats an invented one.

export type Article = {
  slug: string;
  title: string;
  dek: string;
  paragraphs: string[];
  bullets?: { title: string; text?: string }[];
  closing?: string;
  sources: { label: string; href: string }[];
};

export const articles: Article[] = [
  {
    slug: 'treatment-yang-tersedia',
    title: 'Treatment apa saja yang benar-benar ada di VALPURE',
    dek: 'Daftar ini diambil dari caption resmi brand, bukan dari daftar harga yang beredar.',
    paragraphs: [
      'VALPURE memposisikan diri sebagai klinik kecantikan dan slimming, bukan klinik estetika medis murni. Cakupannya lebar: dari alat slimming dan laser sampai salon rambut, nail art, waxing, dan eyelash.',
      'Karena cakupannya lebar, yang menentukan pilihan bukan tren, tapi kondisi area dan target yang dibawa saat konsultasi. Alat dipilih per area — fat freezing untuk area lemak besar, mesolipo untuk area kecil.',
    ],
    bullets: [
      { title: 'Slimming', text: 'Fat Freezing (cryolipolysis), EMSculpt+, Mesolipo Spanyol, Meso Metabolic Burner, Skin Booster.' },
      { title: 'Contouring', text: 'Threadlift, botox Korea, bio-filler collagen stimulator, lips booster, brow booster.' },
      { title: 'Kulit & wajah', text: 'PICO+ laser, ZIFU+, IPL, laser stretchmark, hapus tato, HIFU, DNA skin booster, LHALA Peel, Caviar Oxygen Facial, Hydra Facial.' },
      { title: 'Hair & beauty', text: 'Smoothing, keratin, hair coloring, nail art, eyelash extension, brow lamination, waxing, spa, callus spa.' },
    ],
    closing:
      'Harga tidak dicantumkan di sini. Semua harga yang beredar adalah promo yang dipublikasikan pada tanggal tertentu, bukan price list resmi — konfirmasi ke cabang lewat WhatsApp.',
    sources: [
      { label: 'Caption Instagram @valbeautyslimming (2024-03-11)', href: 'https://instagram.com/valbeautyslimming' },
      { label: 'Highlight menu Instagram brand', href: 'https://instagram.com/valbeautyslimming' },
    ],
  },
  {
    slug: 'cek-produk-sebelum-beli',
    title: 'Cara mengecek produk VALPURE sebelum membeli',
    dek: 'Satu nomor BPOM, satu produsen, satu toko resmi — semuanya bisa diverifikasi sendiri.',
    paragraphs: [
      'Produk VALPURE SKINCARE dijual lewat toko Shopee resmi. Yang bisa diverifikasi publik bukan klaim di iklan, tapi nomor registrasi dan nama produsennya.',
      'Dari registry BPOM, produk Calm Down Skin Barrier Repair terdaftar dengan nomor NA18260112165, status berlaku, diproduksi PT Soojin Nareswari Kosmetika, tersedia dalam varian tube 10 g / 15 g dan pot 10 g / 15 g / 30 g.',
      'Katalog toko mencantumkan delapan item, termasuk facial wash, toner & cleanser 2-in-1, produk jerawat, antioksidan, sunscreen SPF 50+, paket whitening, dan HALAL Strengthen Gel.',
    ],
    bullets: [
      { title: 'Cek nomor BPOM', text: 'Cocokkan NA18260112165 dengan kemasan fisik, bukan dengan screenshot.' },
      { title: 'Cek produsen', text: 'PT Soojin Nareswari Kosmetika tercantum sebagai produsen pada data registri.' },
      { title: 'Cek toko', text: 'Hanya toko Shopee VALPURE SKINCARE yang tercatat sebagai kanal resmi produk.' },
    ],
    closing:
      'Klaim "dermatologically tested" dan "halal terjamin" untuk seluruh lini belum punya bukti yang bisa dicek, jadi tidak ditampilkan di situs ini.',
    sources: [
      { label: 'Registry BPOM via maklonhub — NA18260112165', href: 'https://maklonhub.com/product/calm-down-skin-barrier-repair-na18260112165' },
      { label: 'Toko Shopee VALPURE SKINCARE', href: 'https://shopee.co.id/valpure' },
    ],
  },
  {
    slug: 'lima-cabang',
    title: 'Lima cabang, satu jam buka',
    dek: 'Alamat, patokan, dan nomor WhatsApp per cabang — apa adanya dari sumber publik brand.',
    paragraphs: [
      'Semua cabang VALPURE buka setiap hari 09.00–19.00 WIB. Yang berbeda per cabang adalah alamat dan nomor WhatsApp yang dipakai untuk menjadwalkan treatment.',
      'Untuk cabang Solo, alamat jalan belum dipublikasikan di kanal mana pun. Nomor WhatsApp yang tampil untuk Solo juga masih identik dengan nomor Kroya, jadi konfirmasi lokasi lewat admin sebelum berangkat.',
    ],
    bullets: [
      { title: 'Purwokerto', text: 'Jl. D.I. Panjaitan no. 167, Purwokerto Selatan — klinik pusat, depan Dealer Yamaha.' },
      { title: 'Banyumas', text: 'Ruko Trisula, Jl. Jend. Gatot Subroto, Sudagaran — sebelah BRI Banyumas.' },
      { title: 'Kroya', text: 'Jl. Jend. A. Yani, Kedawung, Kroya — sebelah BCA Kroya.' },
      { title: 'Karawang', text: 'Ruko Kartika Residence A1B no. 12A & 14, Klari — depan Food Park Kartika Residence.' },
      { title: 'Solo', text: 'Alamat belum dipublikasikan; konfirmasi lewat WhatsApp.' },
    ],
    closing: 'Alamat lengkap dan tombol chat per cabang ada di halaman Cabang.',
    sources: [
      { label: 'Bio Linktree & caption cabang @valbeautyslimming', href: 'https://instagram.com/valbeautyslimming' },
    ],
  },
];

export const articleBySlug = (slug: string) => articles.find((a) => a.slug === slug) ?? null;
