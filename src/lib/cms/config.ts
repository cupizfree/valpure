// Definisi koleksi + field untuk admin CMS dan validasi server.
// Menambah field/ koleksi di sini otomatis muncul di form admin dan di content/cms.json.

export type FieldType = 'text' | 'textarea' | 'lines' | 'rows' | 'image' | 'select';

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  placeholder?: string;
  options?: string[];
  /** untuk type 'rows' */
  subfields?: { name: string; label: string; type?: 'text' | 'textarea' }[];
};

export type CollectionDef = {
  key: string;
  label: string;
  singular: string;
  description: string;
  /** 'singleton' = hanya satu dokumen (mis. pengaturan situs) */
  singleton?: boolean;
  /** field yang dipakai sebagai id URL; null = id otomatis */
  idField: string | null;
  fields: FieldDef[];
  /** field yang ditampilkan di tabel daftar */
  listFields: string[];
};

export const collections: CollectionDef[] = [
  {
    key: 'site',
    label: 'Pengaturan Situs',
    singular: 'Pengaturan',
    description: 'Identitas, deskripsi, jam buka, dan akun sosial media.',
    singleton: true,
    idField: null,
    fields: [
      { name: 'name', label: 'Nama situs', type: 'text', required: true },
      { name: 'legalName', label: 'Nama legal', type: 'text', required: true },
      { name: 'tagline', label: 'Tagline', type: 'text' },
      { name: 'url', label: 'URL situs', type: 'text' },
      { name: 'positioning', label: 'Positioning', type: 'text' },
      { name: 'description', label: 'Deskripsi (meta/SEO)', type: 'textarea' },
      { name: 'hours', label: 'Jam buka', type: 'text' },
      {
        name: 'socials',
        label: 'Sosial media',
        type: 'rows',
        subfields: [
          { name: 'label', label: 'Label' },
          { name: 'handle', label: 'Handle' },
          { name: 'href', label: 'URL' },
        ],
      },
    ],
    listFields: ['name', 'hours'],
  },
  {
    key: 'branches',
    label: 'Cabang',
    singular: 'Cabang',
    description: 'Daftar klinik: alamat, patokan, WhatsApp, foto. Muncul di nav, footer, /cabang, /kontak, dan JSON-LD.',
    idField: 'slug',
    fields: [
      { name: 'slug', label: 'Slug', type: 'text', required: true, help: 'huruf kecil, angka, tanda hubung. Contoh: purwokerto' },
      { name: 'city', label: 'Kota', type: 'text', required: true },
      { name: 'region', label: 'Provinsi', type: 'text', required: true },
      { name: 'role', label: 'Peran', type: 'text', placeholder: 'Cabang / Klinik pusat' },
      { name: 'address', label: 'Alamat', type: 'textarea', required: true },
      { name: 'landmark', label: 'Patokan', type: 'text' },
      { name: 'wa', label: 'Nomor WhatsApp', type: 'text', required: true, help: 'digit saja, contoh 6281234567890' },
      { name: 'waDisplay', label: 'Nomor WhatsApp (tampilan)', type: 'text', placeholder: '0812-3456-7890' },
      { name: 'photo', label: 'Foto', type: 'image' },
    ],
    listFields: ['city', 'region', 'role'],
  },
  {
    key: 'services',
    label: 'Layanan',
    singular: 'Layanan',
    description: 'Pilar layanan. Muncul di nav Treatments dan halaman /layanan/[slug].',
    idField: 'slug',
    fields: [
      { name: 'slug', label: 'Slug', type: 'text', required: true, help: 'contoh: slimming' },
      { name: 'title', label: 'Judul', type: 'text', required: true },
      { name: 'kicker', label: 'Kicker', type: 'text', placeholder: 'Pilar 01' },
      { name: 'summary', label: 'Ringkasan', type: 'textarea', required: true },
      { name: 'intro', label: 'Intro', type: 'textarea' },
      { name: 'treatments', label: 'Daftar treatment', type: 'lines', help: 'satu per baris' },
      { name: 'points', label: 'Poin pendekatan', type: 'lines', help: 'satu per baris' },
      { name: 'note', label: 'Catatan', type: 'textarea' },
      { name: 'photo', label: 'Foto', type: 'image' },
    ],
    listFields: ['title', 'kicker'],
  },
  {
    key: 'catalog',
    label: 'Katalog Treatment',
    singular: 'Treatment',
    description: 'Daftar treatment dari katalog resmi VAL (tanpa harga). Tampil di halaman /katalog.',
    idField: 'slug',
    fields: [
      { name: 'slug', label: 'Slug', type: 'text', required: true, help: 'contoh: fat-freezing' },
      { name: 'nama', label: 'Nama treatment', type: 'text', required: true },
      {
        name: 'kategori',
        label: 'Kategori',
        type: 'select',
        required: true,
        options: ['Slimming', 'Contouring & Injeksi', 'Kulit & Wajah', 'Hair & Beauty', 'Body & Intimate', 'Infus & Program'],
      },
      { name: 'ringkasan', label: 'Ringkasan', type: 'textarea', required: true },
      { name: 'manfaat', label: 'Manfaat / poin', type: 'lines', help: 'satu per baris' },
      { name: 'detail', label: 'Detail (area, varian, catatan)', type: 'lines', help: 'satu per baris, opsional' },
      { name: 'foto', label: 'Foto', type: 'image' },
    ],
    listFields: ['nama', 'kategori'],
  },
  {
    key: 'products',
    label: 'Produk',
    singular: 'Produk',
    description: 'Katalog produk VALPURE SKINCARE di halaman /produk.',
    idField: null,
    fields: [
      { name: 'name', label: 'Nama produk', type: 'text', required: true },
      { name: 'size', label: 'Ukuran', type: 'text', placeholder: '10 g' },
      { name: 'category', label: 'Kategori', type: 'text', required: true },
      { name: 'price', label: 'Harga', type: 'text', placeholder: 'Rp53.000 (kosongkan bila belum ada sumber)' },
      { name: 'note', label: 'Catatan', type: 'textarea' },
    ],
    listFields: ['name', 'category', 'price'],
  },
  {
    key: 'team',
    label: 'Tim & Dokter',
    singular: 'Anggota tim',
    description: 'Dokter dan tim. Foto pertama juga tampil di halaman /tim.',
    idField: null,
    fields: [
      { name: 'name', label: 'Nama', type: 'text', required: true },
      { name: 'role', label: 'Peran', type: 'text', required: true },
      { name: 'note', label: 'Catatan', type: 'textarea' },
      { name: 'source', label: 'Sumber', type: 'text' },
      { name: 'photo', label: 'Foto', type: 'image' },
    ],
    listFields: ['name', 'role'],
  },
  {
    key: 'testimonials',
    label: 'Testimoni',
    singular: 'Testimoni',
    description: 'Kutipan ulasan asli pelanggan. Jangan mengarang kutipan baru.',
    idField: null,
    fields: [
      { name: 'quote', label: 'Kutipan', type: 'textarea', required: true },
      { name: 'author', label: 'Nama', type: 'text', required: true },
      { name: 'source', label: 'Sumber & tanggal', type: 'text' },
      { name: 'topic', label: 'Topik', type: 'text', placeholder: 'Beauty / Slimming' },
    ],
    listFields: ['author', 'topic'],
  },
  {
    key: 'articles',
    label: 'Artikel',
    singular: 'Artikel',
    description: 'Tulisan di /artikel. Artikel baru otomatis dapat halaman setelah build/tayang.',
    idField: 'slug',
    fields: [
      { name: 'slug', label: 'Slug', type: 'text', required: true, help: 'contoh: tips-perawatan-kulit' },
      { name: 'title', label: 'Judul', type: 'text', required: true },
      { name: 'dek', label: 'Ringkasan (dek)', type: 'textarea', required: true },
      { name: 'paragraphs', label: 'Paragraf', type: 'lines', help: 'satu paragraf per baris' },
      {
        name: 'bullets',
        label: 'Poin',
        type: 'rows',
        subfields: [
          { name: 'title', label: 'Judul poin' },
          { name: 'text', label: 'Isi', type: 'textarea' },
        ],
      },
      { name: 'closing', label: 'Penutup', type: 'textarea' },
      {
        name: 'sources',
        label: 'Sumber',
        type: 'rows',
        subfields: [
          { name: 'label', label: 'Label' },
          { name: 'href', label: 'URL' },
        ],
      },
      { name: 'photo', label: 'Foto', type: 'image' },
    ],
    listFields: ['title', 'slug'],
  },
  {
    key: 'promos',
    label: 'Promo',
    singular: 'Promo',
    description: 'Poster promo yang muncul sebagai pop-up di beranda. Matikan dengan mengubah Status ke "Tidak".',
    idField: 'slug',
    fields: [
      { name: 'slug', label: 'Slug', type: 'text', required: true, help: 'contoh: promo-desember' },
      { name: 'judul', label: 'Judul promo', type: 'text', required: true, help: 'dipakai untuk label aksesibilitas, tidak selalu tampil' },
      { name: 'gambar', label: 'Poster', type: 'image', required: true, help: 'gambar portrait, ideal 4:5' },
      { name: 'alt', label: 'Teks alternatif', type: 'text', help: 'deskripsi singkat poster untuk pembaca layar' },
      { name: 'tautan', label: 'Tautan', type: 'text', placeholder: '/kontak/ atau https://wa.me/...' },
      {
        name: 'status',
        label: 'Status',
        type: 'select',
        required: true,
        options: ['Aktif', 'Tidak'],
        help: 'hanya promo berstatus Aktif yang muncul',
      },
    ],
    listFields: ['judul', 'status', 'slug'],
  },
];

export const collectionByKey = (key: string): CollectionDef | undefined =>
  collections.find((c) => c.key === key);

export const isCollectionKey = (key: string): boolean => !!collectionByKey(key);
