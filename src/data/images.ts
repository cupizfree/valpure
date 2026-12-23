// Image manifest - the only place image paths live.
// Swap a file in public/img/ and update `src` here; no layout file changes.
// Contains licensed placeholder photography AND generated illustrations.
// These are not brand photography, real staff, real patients, or before/after evidence.
// Licensed-photo provenance lives in docs/placeholder-assets.md.
// Generated-image provenance and prompts live in docs/AI-IMAGES.md.

export type Photo = {
  src: string;
  alt: string;
  /** visible credit line, rendered under the photo */
  credit: string;
  /** true until real VALPURE photography replaces the stock placeholder */
  placeholder: boolean;
};

export const photos: Record<string, Photo> = {
  hero: {
    src: '/img/hero.jpg',
    alt: 'Placeholder: close-up seorang perempuan menerima tetesan serum dari pipet saat perawatan wajah.',
    credit: 'Foto placeholder: Shixart1985 / Wikimedia Commons, CC BY 2.0',
    placeholder: true,
  },
  aboutClinic: {
    src: '/img/about-clinic.jpg',
    alt: 'Placeholder: interior ruang perawatan dengan pencahayaan hangat dan kursi salon.',
    credit: 'Foto placeholder: Shixart1985 / Wikimedia Commons, CC BY 2.0',
    placeholder: true,
  },
  skincareBand: {
    src: '/img/skincare-band.jpg',
    alt: 'Placeholder: tangan mengoleskan krim pelembap ke wajah, latar hangat.',
    credit: 'Foto placeholder: Shixart1985 / Wikimedia Commons, CC BY 2.0',
    placeholder: true,
  },
  treatmentFacial: {
    src: '/img/treatment-facial.webp',
    alt: 'Placeholder: perawatan facial di kursi treatment.',
    credit: 'Foto placeholder: Gloow europe / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  treatmentSlimming: {
    src: '/img/treatment-slimming.jpg',
    alt: 'Placeholder: ruang pijat dengan ranjang treatment dan handuk bersih.',
    credit: 'Foto placeholder: Basile Morin / Wikimedia Commons, CC BY-SA 4.0',
    placeholder: true,
  },
  treatmentLaser: {
    src: '/img/treatment-laser.jpg',
    alt: 'Placeholder: ruang treatment klinik dengan peralatan dan pencahayaan terang.',
    credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  treatmentEyelash: {
    src: '/img/treatment-eyelash.jpg',
    alt: 'Placeholder: close-up mata dengan bulu mata hasil extension.',
    credit: 'Foto placeholder: SRozenbaum / Wikimedia Commons, CC BY-SA 4.0',
    placeholder: true,
  },
  treatmentPmu: {
    src: '/img/treatment-pmu.jpg',
    alt: 'Placeholder: tangan dirawat manicure sebagai bagian layanan beauty.',
    credit: 'Foto placeholder: Lelê Breveglieri / Wikimedia Commons, CC BY 2.0',
    placeholder: true,
  },
  clinicPurwokerto: {
    src: '/img/clinic-purwokerto.jpg',
    alt: 'Placeholder: interior klinik dengan meja perawatan dan kursi.',
    credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  clinicBanyumas: {
    src: '/img/clinic-banyumas.jpg',
    alt: 'Placeholder: sudut ruang klinik dengan cermin dan pencahayaan lembut.',
    credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  clinicKarawang: {
    src: '/img/clinic-karawang.jpg',
    alt: 'Placeholder: ruang tunggu klinik dengan kursi dan tanaman.',
    credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  clinicKroya: {
    src: '/img/clinic-kroya.jpg',
    alt: 'Placeholder: interior klinik dengan meja perawatan dan pencahayaan hangat.',
    credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  clinicSolo: {
    src: '/img/clinic-solo.jpg',
    alt: 'Placeholder: koridor klinik dengan lantai terang dan pencahayaan hangat.',
    credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  // CUP-11 parity assets - sudah dipotong ke rasio slot mockup 881 px
  // (lihat docs/mockups/parity-map.md §12). Jangan di-crop ulang di CSS.
  heroPortrait: {
    src: '/img/ai/hero-korean.jpg',
    alt: 'Perempuan Korea dengan kemeja putih, tangan di dagu, latar krem.',
    credit: '',
    placeholder: true,
  },
  aiAboutClinic: {
    src: '/img/ai/about-clinic.jpg',
    alt: 'Interior klinik kecantikan dengan meja kayu, batu terang, dan anggrek.',
    credit: '',
    placeholder: true,
  },
  aiTreatmentFacial: {
    src: '/img/ai/treatment-facial.jpg',
    alt: 'Klien berbaring dengan masker wajah di ruang perawatan.',
    credit: '',
    placeholder: true,
  },
  aiTreatmentSlimming: {
    src: '/img/ai/treatment-slimming.jpg',
    alt: 'Ruang body contouring dengan bed dan alat perawatan.',
    credit: '',
    placeholder: true,
  },
  aiTreatmentContouring: {
    src: '/img/ai/treatment-contouring.jpg',
    alt: 'Perawatan contouring wajah dengan caliper di kursi treatment, klien berpakaian tertutup.',
    credit: '',
    placeholder: true,
  },
  aiSkincareProducts: {
    src: '/img/ai/skincare-products.jpg',
    alt: 'Botol dan jar skincare tanpa merek di atas batu travertine.',
    credit: '',
    placeholder: true,
  },
  aiArticleSkincare: {
    src: '/img/ai/article-skincare.jpg',
    alt: 'Flat lay produk skincare dan handuk di atas batu beige.',
    credit: '',
    placeholder: true,
  },
  aiConsultation: {
    src: '/img/ai/consultation.jpg',
    alt: 'Dua perempuan dalam sesi konsultasi di klinik.',
    credit: '',
    placeholder: true,
  },

  // Gambar hasil generatif (GPT Image 2.5 via Manus, Des 2026). Bukan fotografi brand,
  // bukan pasien asli. Prompt & task id di manus/home-jobs.json + assets/gen/home/manifest.json.
  aboutLobby: {
    src: '/img/ai/about-clinic.jpg',
    alt: 'Interior resepsionis klinik kecantikan dengan meja kayu oak, dinding travertine, dan anggrek putih.',
    credit: '',
    placeholder: true,
  },
  skincareStill: {
    src: '/img/ai/skincare-band.jpg',
    alt: 'Deretan botol dan jar skincare tanpa merek di atas batu travertine, cahaya pagi lembut.',
    credit: '',
    placeholder: true,
  },
  treatmentFacial2: {
    src: '/img/katalog/hydra-facial.jpg',
    alt: 'Perawatan hydra facial pada klien berbaring di bed treatment.',
    credit: '',
    placeholder: true,
  },
  treatmentSlimming2: {
    src: '/img/katalog/em-sculpt.jpg',
    alt: 'Sesi body sculpting dengan elektroda ditempel pada area punggung pasien.',
    credit: '',
    placeholder: true,
  },
  treatmentLaser2: {
    src: '/img/katalog/pico-laser.jpg',
    alt: 'Perawatan laser pikodetik pada wajah dengan pelindung mata.',
    credit: '',
    placeholder: true,
  },
  treatmentEyelash2: {
    src: '/img/ai/treatment-eyelash.jpg',
    alt: 'Pemasangan ekstensi bulu mata dengan pinset dan lampu pembesar.',
    credit: '',
    placeholder: true,
  },
  treatmentPmu2: {
    src: '/img/katalog/botox.jpg',
    alt: 'Injeksi kosmetik halus di area dahi oleh dokter estetika.',
    credit: '',
    placeholder: true,
  },
  clinicPurwokerto2: {
    src: '/img/ai/clinic-purwokerto.jpg',
    alt: 'Area resepsionis klinik dengan meja oak, dinding travertine, dan kursi lounge.',
    credit: '',
    placeholder: true,
  },
  clinicBanyumas2: {
    src: '/img/ai/clinic-banyumas.jpg',
    alt: 'Ruang tunggu klinik dengan bangku melengkung, meja samping, dan jendela cahaya lembut.',
    credit: '',
    placeholder: true,
  },
  clinicKarawang2: {
    src: '/img/ai/clinic-karawang.jpg',
    alt: 'Ruang treatment dengan bed putih, trolley stainless, dan cermin bulat.',
    credit: '',
    placeholder: true,
  },
  clinicKroya2: {
    src: '/img/clinic-kroya.jpg',
    alt: 'Interior klinik dengan meja perawatan, kursi, dan pencahayaan terang.',
    credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  clinicSolo2: {
    src: '/img/parity/clinic-solo.jpg',
    alt: 'Placeholder: interior klinik, cermin besar dan kursi.',
    credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  baSalsaBefore: {
    src: '/img/parity/ba-salsa-before.jpg',
    alt: 'Placeholder before: wajah perempuan, crop rapat.',
    credit: 'Foto placeholder: Shiny Diamond / Pexels',
    placeholder: true,
  },
  baSalsaAfter: {
    src: '/img/parity/ba-salsa-after.jpg',
    alt: 'Placeholder after: frame yang sama, crop longgar.',
    credit: 'Foto placeholder: Shiny Diamond / Pexels',
    placeholder: true,
  },
  baRinaBefore: {
    src: '/img/parity/ba-rina-before.jpg',
    alt: 'Placeholder before: wajah perempuan, crop rapat.',
    credit: 'Foto placeholder: Anna Nekrashevich / Pexels',
    placeholder: true,
  },
  baRinaAfter: {
    src: '/img/parity/ba-rina-after.jpg',
    alt: 'Placeholder after: frame yang sama, crop longgar.',
    credit: 'Foto placeholder: Anna Nekrashevich / Pexels',
    placeholder: true,
  },
  baDewiBefore: {
    src: '/img/parity/ba-dewi-before.jpg',
    alt: 'Placeholder before: wajah perempuan, crop rapat.',
    credit: 'Foto placeholder: Ron Lach / Pexels',
    placeholder: true,
  },
  baDewiAfter: {
    src: '/img/parity/ba-dewi-after.jpg',
    alt: 'Placeholder after: frame yang sama, crop longgar.',
    credit: 'Foto placeholder: Ron Lach / Pexels',
    placeholder: true,
  },
  // Foto dokter - sumber: docs/mockups/Dokter.png (diberikan brand, Des 2026).
  // WebP dengan alpha dipertahankan supaya latar transparan menyatu dengan warna halaman.
  doctorPortrait: {
    src: '/img/team/dokter.webp',
    alt: 'Dr. Vincensia Valentine, founder & dokter penanggung jawab VAL Beauty & Slimming.',
    credit: 'Foto: dokumentasi VAL Beauty & Slimming',
    placeholder: false,
  },
};

export const photo = (key: keyof typeof photos): Photo => photos[key];

// Admin CMS boleh menyimpan key manifest (mis. "clinicKarawang") atau URL langsung
// (mis. "/uploads/foto.jpg" atau URL Supabase Storage). Helper ini menyatukan keduanya.
export const resolvePhoto = (keyOrUrl: string | undefined, fallbackKey: string, alt = ''): Photo => {
  const value = (keyOrUrl || '').trim();
  if (value && (value.startsWith('/') || value.startsWith('http://') || value.startsWith('https://'))) {
    return { src: value, alt, credit: '', placeholder: false };
  }
  const fromManifest = value ? photos[value] : undefined;
  return fromManifest ?? photos[fallbackKey] ?? { src: value || '/img/hero.jpg', alt, credit: '', placeholder: false };
};
