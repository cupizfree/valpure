// Single source of truth for site data.
// Konten tinggal di content/cms.json - dikelola lewat /valadmin (mode lokal) atau
// Supabase (mode produksi). Nilai awal ditelusuri ke docs/brand-research.md (CUP-3);
// field yang tidak bisa dikonfirmasi dikosongkan, bukan diisi placeholder.
//
// Aturan: path gambar boleh berupa key manifest (src/data/images.ts) atau URL
// (mis. /uploads/... atau Supabase Storage). Photo.astro menyelesaikan keduanya.

import cms from '../../content/cms.json';
import type { Photo } from './images';

export type Social = { label: string; handle: string; href: string };

export type SiteInfo = {
  name: string;
  legalName: string;
  tagline: string;
  url: string;
  positioning: string;
  description: string;
  hours: string;
  socials: Social[];
};

export type Branch = {
  slug: string;
  city: string;
  region: string;
  role: string;
  address: string;
  landmark: string;
  /** digits only untuk wa.me */
  wa: string;
  waDisplay: string;
  photo?: string;
};

export type Service = {
  slug: string;
  title: string;
  kicker: string;
  summary: string;
  intro: string;
  treatments: string[];
  points: string[];
  note: string | null;
  photo?: string;
};

export type Product = {
  name: string;
  size: string | null;
  category: string;
  price: string | null;
  note: string | null;
};

export type TeamMember = {
  name: string;
  role: string;
  note: string;
  source: string;
  photo?: string;
};

export type Testimonial = {
  quote: string;
  author: string;
  source: string;
  topic: string;
};

export type CatalogItem = {
  slug: string;
  nama: string;
  kategori: string;
  ringkasan: string;
  manfaat: string[];
  detail: string[];
  foto?: string;
};

export const site: SiteInfo = cms.site;
export const branches: Branch[] = cms.branches;
export const services: Service[] = cms.services;
export const products: Product[] = cms.products;
export const team: TeamMember[] = cms.team;
export const testimonials: Testimonial[] = cms.testimonials;
export const catalog: CatalogItem[] = (cms as any).catalog ?? [];

export type Promo = {
  slug: string;
  judul: string;
  gambar: string;
  alt?: string;
  tautan?: string;
  status: string;
};

/** Hanya promo berstatus "Aktif" yang tampil; urutan mengikuti urutan di CMS. */
export const promos: Promo[] = ((cms as any).promos ?? []).filter(
  (p: Promo) => String(p.status ?? '').toLowerCase() === 'aktif' && p.gambar,
);

// Urutan kategori di halaman /katalog.
export const catalogCategories = [
  'Slimming',
  'Contouring & Injeksi',
  'Kulit & Wajah',
  'Hair & Beauty',
  'Body & Intimate',
  'Infus & Program',
];

export const branchByCity = (city: string) => branches.find((b) => b.city === city) ?? null;

// Cocokkan nama treatment di pilar layanan dengan item katalog (/katalog/[slug]/).
// Mengembalikan slug katalog atau null kalau tidak ada padanan.
const normalizeTreatment = (value: string): string =>
  value
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/lhala/g, 'lha')
    .replace(/oxygen/g, 'oxy')
    .replace(/[^a-z0-9]/g, '');

export const catalogSlugFor = (label: string): string | null => {
  const needle = normalizeTreatment(label);
  if (needle.length < 4) return null;
  let best: { slug: string; score: number } | null = null;
  for (const item of catalog) {
    const hay = normalizeTreatment(item.nama);
    if (hay.length < 4) continue;
    let score = 0;
    if (needle === hay) score = 3;
    else if (needle.startsWith(hay)) score = 2;
    else if (hay.includes(needle)) score = 2;
    else if (needle.includes(hay)) score = 1;
    if (score > 0 && (!best || score > best.score)) best = { slug: item.slug, score };
  }
  return best?.slug ?? null;
};

// Nav labels follow the board mockup verbatim (English); page bodies stay Indonesian.
export const nav = [
  { href: '/', label: 'Home' },
  { href: '/tentang/', label: 'About' },
  {
    href: '/layanan/',
    label: 'Treatments',
    // Katalog sengaja tidak ditautkan dari navbar (Des 2026); halaman /katalog/
    // tetap ada dan dijangkau lewat kartu treatment + footer.
    children: services.map((s) => ({ href: `/layanan/${s.slug}/`, label: s.title })),
  },
  { href: '/produk/', label: 'Skincare' },
  { href: '/cabang/', label: 'Our Clinics', children: branches.map((b) => ({ href: `/cabang/#${b.slug}`, label: b.city })) },
  { href: '/artikel/', label: 'Articles & Promo' },
  { href: '/kontak/', label: 'Contact' },
];

export const waLink = (digits: string, message?: string) =>
  `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

export type { Photo };
