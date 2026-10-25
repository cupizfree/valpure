// Image manifest — the only place image paths live.
// Swap a file in public/img/ and update `src` here; no layout file changes.
// Every entry is a licensed placeholder, NOT brand photography.
// Full provenance (author, licence, source page, dimensions) lives in
// docs/placeholder-assets.md — regenerate that file from docs/placeholder-assets.json.
// No AI-generated faces anywhere in this manifest.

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
    src: '/img/mockup/hero-portrait.png',
    alt: 'Placeholder: perempuan dengan kemeja putih, menoleh ke kiri.',
    credit: 'Foto placeholder: Arina Krasnikova / Pexels',
    placeholder: true,
  },
  aboutLobby: {
    src: '/img/mockup/about-clinic-lobby.png',
    alt: 'Placeholder: lobi hotel terang dengan meja resepsionis kayu dan tanaman hijau.',
    credit: 'Foto placeholder: Basile Morin / Wikimedia Commons, CC BY-SA 4.0',
    placeholder: true,
  },
  skincareStill: {
    src: '/img/mockup/skincare-still-life.png',
    alt: 'Placeholder: empat botol skincare di atas alas batu dengan dedaunan.',
    credit: 'Foto placeholder: Polina Kovaleva / Pexels',
    placeholder: true,
  },
  treatmentFacial2: {
    src: '/img/mockup/treatment-facial.png',
    alt: 'Placeholder: perawatan facial pada wajah berbaring.',
    credit: 'Foto placeholder: Gustavo Fring / Pexels',
    placeholder: true,
  },
  treatmentSlimming2: {
    src: '/img/mockup/treatment-slimming.png',
    alt: 'Placeholder: pijat punggung untuk body slimming.',
    credit: 'Foto placeholder: KoolShooters / Pexels',
    placeholder: true,
  },
  treatmentLaser2: {
    src: '/img/mockup/treatment-laser.png',
    alt: 'Placeholder: alat laser diarahkan ke kulit.',
    credit: 'Foto placeholder: Kerim Eveyik / Pexels',
    placeholder: true,
  },
  treatmentEyelash2: {
    src: '/img/mockup/treatment-eyelash.png',
    alt: 'Placeholder: close-up mata dengan pinset bulu mata.',
    credit: 'Foto placeholder: N. Voitkevich / Pexels',
    placeholder: true,
  },
  treatmentPmu2: {
    src: '/img/mockup/treatment-pmu.png',
    alt: 'Placeholder: close-up bibir dengan alat permanent make up.',
    credit: 'Foto placeholder: Shiny Diamond / Pexels',
    placeholder: true,
  },
  clinicPurwokerto2: {
    src: '/img/mockup/clinic-purwokerto.png',
    alt: 'Placeholder: interior klinik, koridor dan cermin.',
    credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  clinicBanyumas2: {
    src: '/img/mockup/clinic-banyumas.png',
    alt: 'Placeholder: interior klinik, dinding kayu dan bangku.',
    credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  clinicKarawang2: {
    src: '/img/mockup/clinic-karawang.png',
    alt: 'Placeholder: interior klinik, batu hias dan tanaman.',
    credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  clinicSolo2: {
    src: '/img/mockup/clinic-solo.png',
    alt: 'Placeholder: interior klinik, cermin besar dan kursi.',
    credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0',
    placeholder: true,
  },
  baSalsaBefore: {
    src: '/img/mockup/ba-salsa-before.png',
    alt: 'Placeholder before: wajah perempuan, crop rapat.',
    credit: 'Foto placeholder: Shiny Diamond / Pexels',
    placeholder: true,
  },
  baSalsaAfter: {
    src: '/img/mockup/ba-salsa-after.png',
    alt: 'Placeholder after: frame yang sama, crop longgar.',
    credit: 'Foto placeholder: Shiny Diamond / Pexels',
    placeholder: true,
  },
  baRinaBefore: {
    src: '/img/mockup/ba-rina-before.png',
    alt: 'Placeholder before: wajah perempuan, crop rapat.',
    credit: 'Foto placeholder: Anna Nekrashevich / Pexels',
    placeholder: true,
  },
  baRinaAfter: {
    src: '/img/mockup/ba-rina-after.png',
    alt: 'Placeholder after: frame yang sama, crop longgar.',
    credit: 'Foto placeholder: Anna Nekrashevich / Pexels',
    placeholder: true,
  },
  baDewiBefore: {
    src: '/img/mockup/ba-dewi-before.png',
    alt: 'Placeholder before: wajah perempuan, crop rapat.',
    credit: 'Foto placeholder: Ron Lach / Pexels',
    placeholder: true,
  },
  baDewiAfter: {
    src: '/img/mockup/ba-dewi-after.png',
    alt: 'Placeholder after: frame yang sama, crop longgar.',
    credit: 'Foto placeholder: Ron Lach / Pexels',
    placeholder: true,
  },
};

export const photo = (key: keyof typeof photos): Photo => photos[key];
