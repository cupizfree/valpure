// Uji paritas teks homepage: teks DOM per section harus sama persis dengan
// daftar verbatim PNG (docs/mockups/parity-map.md §3.2–§10.6).
//
//   node scripts/check-home-text.mjs                      (preview :4321)
//   BASE_URL=http://127.0.0.1:4331 node scripts/check-home-text.mjs
//
// Keluar dengan kode 1 kalau ada satu baris yang hilang, berlebih, atau berbeda.
import { chromium } from 'playwright';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4321';

// Verbatim dari PNG. Urutan = urutan baca kiri→kanan, atas→bawah.
const EXPECTED = {
  header: [
    'VAL', 'BEAUTY & SLIMMING', 'YOUR LUXURIOUS BEAUTY',
    'Home', 'About', 'Treatments', 'VALPURE Skincare', 'Our Clinics', 'Articles', 'Contact',
    'ID', 'Book Appointment',
  ],
  hero: [
    'YOUR LUXURIOUS BEAUTY',
    'Confidence', 'Looks Good', 'On You',
    'Wujudkan versi terbaik dirimu bersama VAL Beauty & Slimming',
    'dengan perawatan profesional, teknologi modern, dan solusi',
    'kecantikan yang dipersonalisasi.',
    'Book Appointment', 'Explore Treatments',
    'Healthy', 'Confident', 'More You',
    'Profesional', '& Berpengalaman',
    'Teknologi', 'Modern',
    'Treatment Aman', '& Terpercaya',
    'Hasil Nyata', 'dan Personal',
  ],
  about: [
    'Watch Our Story', 'ABOUT US',
    'More Than a Beauty Clinic', 'A Trusted Beauty Partner',
    'VAL Beauty & Slimming hadir untuk memberikan pengalaman',
    'kecantikan yang aman, nyaman, dan hasil yang nyata dengan',
    'didukung oleh tenaga ahli profesional, teknologi terkini, dan',
    'standar pelayanan terbaik.',
    'Tentang Kami',
    '5', 'Cabang di Indonesia',
    '10K+', 'Pelanggan Puas',
    '50+', 'Jenis Treatment',
    '4.9/5', 'Rating Pelanggan',
  ],
  treatments: [
    'OUR TREATMENTS',
    'Solusi Kecantikan Lengkap', 'untuk Setiap Kebutuhanmu',
    'Mulai dari perawatan wajah, tubuh, hingga prosedur estetika modern,',
    'semua dirancang secara personal sesuai kondisi dan tujuan kecantikanmu.',
    'Lihat Semua Treatment',
    'Facial &', 'Skin Treatment', 'Kulit lebih bersih, sehat, dan glowing.',
    'Body Slimming', '& Contouring', 'Bentuk tubuh ideal dengan teknologi modern.',
    'Laser Hair', 'Removal', 'Kulit lebih halus dan bebas bulu.',
    'Eyelash &', 'Beauty Enhancement', 'Tampilan lebih percaya diri setiap hari.',
    'Permanent', 'Make Up', 'Kecantikan natural yang tahan lama.',
  ],
  skincare: [
    'VALPURE SKINCARE',
    'Science-Backed Skincare', 'for Healthier, Glowing Skin',
    'VALPURE menghadirkan rangkaian skincare dengan formula',
    'aman, lembut, dan efektif untuk berbagai jenis kulit. Dirancang',
    'untuk merawat kulitmu setiap hari, di setiap langkah.',
    'Lihat Semua Produk',
    // "Halal" = keputusan PM CUP-19 (parity-map §11.5, commit 66fb72c).
    'BPOM', 'Tersertifikasi',
    'Halal', 'Terjamin',
    'Dermatologically', 'Tested',
    'Aman untuk', 'Semua Jenis Kulit',
  ],
  clinics: [
    'OUR CLINICS',
    'Temukan Klinik VAL Terdekat', 'di Kotamu',
    'Lihat Semua Cabang',
    'Purwokerto', 'Jl. Di Panjaitan No. 167,', 'Purwokerto, Jawa Tengah',
    'Banyumas', 'Banyumas, Jawa Tengah',
    'Karawang', 'Karawang, Jawa Barat',
    'Solo', 'Surakarta, Jawa Tengah',
  ],
  testimonials: [
    'REAL STORIES, REAL BEAUTY',
    'Kata Mereka', 'tentang VAL',
    'Ribuan pelanggan telah merasakan perubahan',
    'nyata bersama VAL Beauty & Slimming.',
    'Lihat Semua Testimoni',
    'before', 'after',
    '"Kulit jauh lebih bersih dan glowing.', 'Pelayanan sangat ramah."',
    'Salsa, Purwokerto',
    'before', 'after',
    '"Lingkar tubuh berkurang, hasilnya', 'terlihat dan bikin makin percaya diri."',
    'Rina, Karawang',
    'before', 'after',
    '"Jerawat berkurang dan kulit lebih', 'halus setelah treatment rutin."',
    'Dewi, Solo',
  ],
  cta: [
    'Mulai Perjalanan Kecantikanmu Sekarang',
    'Dapatkan konsultasi dengan tim kami dan temukan treatment yang sesuai dengan kebutuhanmu.',
    'Book Appointment',
  ],
  footer: [
    'VAL', 'BEAUTY & SLIMMING', 'YOUR LUXURIOUS BEAUTY',
    'Navigasi',
    'Beranda', 'Tentang Kami', 'Layanan', 'VALPURE Skincare', 'Cabang', 'Promo', 'Artikel', 'Kontak',
    'Layanan Populer',
    'Facial Treatment', 'Body Slimming', 'Laser Hair Removal', 'Eyelash Extension', 'Permanent Make Up',
    'Hubungi Kami', '+62 812-xxxx-xxxx', 'hello@valbeautyslimming.com',
    'Dapatkan update promo terbaru',
    '© 2026 VAL Beauty & Slimming. All Rights Reserved.',
    'Kebijakan Privasi', 'Syarat & Ketentuan',
  ],
};

const SELECTORS = {
  header: 'header.hdr',
  hero: 'section.hero',
  about: 'section.about',
  treatments: 'section.treat',
  skincare: 'section.band',
  clinics: 'section.clinics',
  testimonials: 'section.testi',
  cta: 'section.cta',
  footer: 'footer.ftr',
};

// Baris dekoratif yang bukan teks PNG.
const IGNORE = new Set(['|']);

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge' });
const page = await browser.newPage({ viewport: { width: 881, height: 1000 }, deviceScaleFactor: 1 });
const res = await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
if (!res || res.status() !== 200) {
  console.error(`FAIL: homepage ${res?.status()}`);
  process.exit(1);
}
await page.evaluate(async () => { await document.fonts.ready; });

let failures = 0;

for (const [section, expected] of Object.entries(EXPECTED)) {
  const actual = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    return el.innerText.split('\n').map((l) => l.trim()).filter(Boolean);
  }, SELECTORS[section]);

  if (!actual) {
    console.log(`FAIL ${section}: elemen ${SELECTORS[section]} tidak ada`);
    failures++;
    continue;
  }

  const got = actual.filter((l) => !IGNORE.has(l));
  const missing = expected.filter((l) => !got.includes(l));
  const extra = got.filter((l) => !expected.includes(l));
  const orderOk = missing.length === 0 && extra.length === 0
    && got.length === expected.length
    && got.every((l, i) => l === expected[i]);

  if (orderOk) {
    console.log(`ok   ${section.padEnd(13)} ${got.length} baris, identik dengan PNG`);
  } else {
    failures++;
    console.log(`FAIL ${section.padEnd(13)} ${got.length} baris (harap ${expected.length})`);
    if (missing.length) console.log('     hilang :', JSON.stringify(missing));
    if (extra.length) console.log('     berlebih:', JSON.stringify(extra));
    if (!missing.length && !extra.length) console.log('     urutan berbeda');
  }
}

await browser.close();
console.log(failures ? `\n${failures} section tidak identik` : '\nsemua 9 section identik dengan PNG');
process.exit(failures ? 1 : 0);
