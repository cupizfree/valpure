// Image manifest — the only place image paths live.
// Swap a file in public/img/ and update `src` here; no layout file changes.
// Contains licensed placeholder photography AND AI-generated illustrations.
// AI images are labelled in the manifest and in visible captions. They are not
// brand photography, real staff, real patients, or before/after evidence.
// Licensed-photo provenance lives in docs/placeholder-assets.md.
// AI-image provenance and prompts live in docs/AI-IMAGES.md.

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
  clinicSolo: {
    src: '/img/clinic-solo.jpg',
    alt: 'Placeholder: koridor klinik dengan lantai terang dan pencahayaan hangat.',
    credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  clinicKroya: {
    src: '/img/clinic-kroya.jpg',
    alt: 'Placeholder: lounge klinik dengan sofa rotan dan meja kayu.',
    credit: 'Foto placeholder: Basile Morin / Wikimedia Commons, CC BY-SA 4.0',
    placeholder: true,
  },

  // CUP-11 parity assets — sudah dipotong ke rasio slot mockup 881 px
  // (lihat docs/mockups/parity-map.md §12). Jangan di-crop ulang di CSS.
  heroPortrait: {
    src: '/img/ai/hero-korean.jpg',
    alt: 'Ilustrasi AI: perempuan Korea dengan kemeja putih, tangan di dagu, latar krem.',
    credit: 'Ilustrasi AI dibuat dengan Manus, bukan foto brand',
    placeholder: true,
  },
  aiAboutClinic: {
    src: '/img/ai/about-clinic.jpg',
    alt: 'Ilustrasi AI: interior klinik kecantikan dengan meja kayu, batu terang, dan anggrek.',
    credit: 'Ilustrasi AI dibuat dengan Manus, bukan foto brand',
    placeholder: true,
  },
  aiTreatmentFacial: {
    src: '/img/ai/treatment-facial.jpg',
    alt: 'Ilustrasi AI: klien berbaring dengan masker wajah di ruang perawatan.',
    credit: 'Ilustrasi AI dibuat dengan Manus, bukan foto brand',
    placeholder: true,
  },
  aiTreatmentSlimming: {
    src: '/img/ai/treatment-slimming.jpg',
    alt: 'Ilustrasi AI: ruang body contouring dengan bed dan alat perawatan.',
    credit: 'Ilustrasi AI dibuat dengan Manus, bukan foto brand',
    placeholder: true,
  },
  aiSkincareProducts: {
    src: '/img/ai/skincare-products.jpg',
    alt: 'Ilustrasi AI: botol dan jar skincare tanpa merek di atas batu travertine.',
    credit: 'Ilustrasi AI dibuat dengan Manus, bukan foto brand',
    placeholder: true,
  },
  aiArticleSkincare: {
    src: '/img/ai/article-skincare.jpg',
    alt: 'Ilustrasi AI: flat lay produk skincare dan handuk di atas batu beige.',
    credit: 'Ilustrasi AI dibuat dengan Manus, bukan foto brand',
    placeholder: true,
  },
  aiConsultation: {
    src: '/img/ai/consultation.jpg',
    alt: 'Ilustrasi AI: dua perempuan dalam sesi konsultasi di klinik.',
    credit: 'Ilustrasi AI dibuat dengan Manus, bukan foto brand',
    placeholder: true,
  },

  aboutLobby: {
    src: '/img/parity/about-clinic-lobby.jpg',
    alt: 'Placeholder: lobi hotel terang dengan meja resepsionis kayu dan tanaman hijau.',
    credit: 'Foto placeholder: Basile Morin / Wikimedia Commons, CC BY-SA 4.0',
    placeholder: true,
  },
  skincareStill: {
    src: '/img/parity/skincare-still-life.jpg',
    alt: 'Placeholder: empat botol skincare di atas alas batu dengan dedaunan.',
    credit: 'Foto placeholder: Polina Kovaleva / Pexels',
    placeholder: true,
  },
  treatmentFacial2: {
    src: '/img/parity/treatment-facial.jpg',
    alt: 'Placeholder: perawatan facial pada wajah berbaring.',
    credit: 'Foto placeholder: Gustavo Fring / Pexels',
    placeholder: true,
  },
  treatmentSlimming2: {
    src: '/img/parity/treatment-slimming.jpg',
    alt: 'Placeholder: pijat punggung untuk body slimming.',
    credit: 'Foto placeholder: KoolShooters / Pexels',
    placeholder: true,
  },
  treatmentLaser2: {
    src: '/img/parity/treatment-laser.jpg',
    alt: 'Placeholder: alat laser diarahkan ke kulit.',
    credit: 'Foto placeholder: Kerim Eveyik / Pexels',
    placeholder: true,
  },
  treatmentEyelash2: {
    src: '/img/parity/treatment-eyelash.jpg',
    alt: 'Placeholder: close-up mata dengan pinset bulu mata.',
    credit: 'Foto placeholder: N. Voitkevich / Pexels',
    placeholder: true,
  },
  treatmentPmu2: {
    src: '/img/parity/treatment-pmu.jpg',
    alt: 'Placeholder: close-up bibir dengan alat permanent make up.',
    credit: 'Foto placeholder: Shiny Diamond / Pexels',
    placeholder: true,
  },
  clinicPurwokerto2: {
    src: '/img/parity/clinic-purwokerto.jpg',
    alt: 'Placeholder: interior klinik, koridor dan cermin.',
    credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  clinicBanyumas2: {
    src: '/img/parity/clinic-banyumas.jpg',
    alt: 'Placeholder: interior klinik, dinding kayu dan bangku.',
    credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  clinicKarawang2: {
    src: '/img/parity/clinic-karawang.jpg',
    alt: 'Placeholder: interior klinik, batu hias dan tanaman.',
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
};

export const photo = (key: keyof typeof photos): Photo => photos[key];
