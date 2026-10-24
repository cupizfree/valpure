# VALPURE — Spesifikasi Website Profil Klinik

Versi: 1.0 (draft siap eksekusi)
Pemilik: PM (CUP-4)
Tanggal: 22 Oktober 2026
Konsumen spec: CTO (pemecahan issue teknis), Designer, Coder, QA
Sumber kebenaran data brand: `docs/brand-research.md` (CUP-3) — **belum tersedia saat spec ini ditulis**

---

## 0. Status verifikasi & batas kejujuran dokumen ini

Spec ini **tidak mengarang data brand**. Semua fakta brand di bawah diberi tanda sumber.

| Klaim | Status | Sumber |
|---|---|---|
| Handle TikTok `@valbeautyslimming` aktif | terverifikasi | https://www.tiktok.com/@valbeautyslimming, diakses 22-10-2026 |
| Bio: "📍Purwokerto 📍Banyumas 📍Karawang 📍Solo by dr. @vincensiavalentine" | terverifikasi (verbatim) | idem |
| 3.531 follower, 10,9K likes | terverifikasi | idem |
| Nama brand "VALPURE" / "VAL BEAUTY & SLIMMING" | terverifikasi (judul halaman TikTok + brief CUP-3) | idem |
| Instagram `@valbeautyslimming` | **belum terverifikasi** — IG memblokir fetch (HTTP 403 AbuseAlleviation) | percobaan 22-10-2026 |
| Katalog Shopee `shopee.co.id/valpure` | **belum terverifikasi** — butuh login/CAPTCHA | percobaan 22-10-2026 |
| Nama treatment, harga, produk, kredensial dokter, alamat cabang | **belum ada** | menunggu `docs/brand-research.md` |

Konsekuensi yang harus dipahami semua pihak:

- Struktur, IA, navigasi, design direction, token, komponen, dan acceptance criteria di dokumen ini **final dan bisa dieksekusi sekarang**.
- Teks yang butuh fakta brand memakai slot `{{nama_slot}}`. Build produksi **gagal acceptance** kalau slot masih tersisa (lihat AC-CONTENT-01).
- Tidak ada angka harga, jumlah pasien, tahun berdiri, atau sertifikasi yang boleh dikarang untuk mengisi slot.

---

## 1. Tujuan

1. Menjadikan VALPURE punya rumah digital yang menaikkan kepercayaan, bukan cuma etalase promo.
2. Mengubah pengunjung jadi **satu aksi**: booking konsultasi (WhatsApp terformat).
3. Menjelaskan layanan slimming & contouring secara medis, bukan klaim ajaib.
4. Menjadi rujukan yang bisa ditautkan dari bio TikTok/IG tanpa rasa malu.

### Metrik keberhasilan (diukur setelah rilis, bukan syarat build)

- Klik CTA reservasi / sesi ≥ 8% pada halaman layanan.
- Rasio pantul halaman `/layanan/*` < 60%.
- Minimal 40% sesi menyentuh ≥ 2 halaman (bukti navigasi dipakai, bukan one-page scroll).

---

## 2. Di luar ruang lingkup (eksplisit)

Hal-hal berikut **tidak** dikerjakan di rilis ini. Kalau muncul permintaan, itu issue baru, bukan tambahan diam-diam.

- CMS berbayar / headless CMS. Konten = file data statis di repo.
- E-commerce, cart, checkout, pembayaran online. Produk hanya ditampilkan + tautan keluar ke Shopee.
- Login member, riwayat treatment, loyalty point.
- Chatbot, live chat, CRM, atau integrasi WhatsApp Business API. Reservasi = deep link `wa.me`.
- Multi-bahasa (EN). Rilis ini Bahasa Indonesia saja.
- Dashboard admin.
- Blog dengan komentar, tag, pencarian, atau paginasi lanjutan. Artikel = daftar statis + halaman detail.
- Foto/video produksi sendiri (shooting). Lihat §10 soal aset.
- Kalender ketersediaan dokter real-time.

---

## 3. Fakta brand & kontrak data

### 3.1 Yang sudah pasti

- **Nama tampil di web:** VALPURE.
- **Kategori:** klinik kecantikan — penekanan slimming & body contouring, plus perawatan kulit.
- **Wilayah:** Purwokerto, Banyumas, Karawang, Solo (4 titik, dari bio resmi).
- **Dokter penanggung jawab yang dipublikasikan:** dr. Vincensia Valentine (dari bio; gelar lengkap & STR = slot).

### 3.2 Kontrak data — wajib diisi dari `docs/brand-research.md`

Semua nilai berikut hidup di satu file data (`src/data/brand.*`), bukan tersebar di komponen. Nama slot dipakai apa adanya di copy.

| Slot | Tipe | Wajib | Dipakai di | Kalau kosong |
|---|---|---|---|---|
| `{{brand_tagline}}` | string | ya | Home hero, footer | pakai fallback §3.3 |
| `{{positioning}}` | string | ya | Home, Tentang | fallback §3.3 |
| `{{kota}}` | list | ya | Cabang, Home | 4 kota dari bio |
| `{{alamat_cabang}}` | list objek {kota, alamat, telepon, maps_url, jam} | ya | Cabang, footer | tampilkan kota + "Alamat lengkap menyusul" + CTA WhatsApp |
| `{{wa_number}}` | E.164 | ya | semua CTA | **blocker rilis** — tidak boleh dikarang |
| `{{kategori_layanan}}` | list {slug, nama, ringkas, penjelasan} | ya | Layanan, nav | usulan §5.4, wajib konfirmasi |
| `{{treatment}}` | list {nama, kategori, alat_bahan, target, durasi, downtime, harga, promo} | ya | halaman kategori | sembunyikan baris harga |
| `{{treatment_meta}}` | objek {n_sesi, jeda, durasi_konsultasi, durasi_tindakan} | ya | §6.4 alur sesi | tulis "ditentukan saat konsultasi" |
| `{{dokter}}` | list {nama, gelar, spesialisasi, kredensial, foto} | ya | Tim | kartu tanpa gelar = dilarang; pakai inisial |
| `{{produk}}` | list {nama, kategori, klaim, harga, url_shopee} | ya | Produk | sembunyikan grid, tampil CTA Shopee |
| `{{testimoni}}` | list {kutipan, nama, kota, treatment} | tidak | Home, kategori | sembunyikan section, jangan isi karangan |
| `{{before_after}}` | list {path, treatment, izin_publikasi} | tidak | kategori | sembunyikan galeri |
| `{{jam_operasional}}` | string | ya | footer, Cabang | "Konfirmasi via WhatsApp" |

Aturan mutlak: **tidak ada angka harga, klaim hasil, atau kredensial yang tampil tanpa baris sumber di `brand-research.md`.** Kalau data tidak ada, komponen menyembunyikan diri — bukan diisi tebakan.

### 3.3 Fallback copy yang sudah disetujui (boleh dipakai tanpa data brand)

- `{{brand_tagline}}` → "Perawatan tubuh dan kulit, ditangani dokter."
- `{{positioning}}` → "Klinik kecantikan dengan fokus slimming dan body contouring."
- Kalimat aman yang **tidak** butuh verifikasi: penjelasan proses konsultasi, alur reservasi, disclaimer medis, kebijakan privasi.

---

## 4. Sitemap (multi-halaman, routing nyata)

Total 9 halaman wajib + 2 halaman opsional. Setiap entri menu menghasilkan URL berbeda. Tidak ada menu yang hanya `#anchor`.

| # | Route | Halaman | Prioritas | Tujuan tunggal |
|---|---|---|---|---|
| 1 | `/` | Home | P0 | Mengarahkan ke layanan atau reservasi dalam < 15 detik |
| 2 | `/tentang` | Tentang Kami | P0 | Membuktikan ini klinik medis, bukan salon |
| 3 | `/layanan` | Layanan (index) | P0 | Memilih kategori treatment |
| 4 | `/layanan/{slug}` | Detail kategori (5 halaman) | P0 | Memutuskan treatment + booking |
| 5 | `/produk` | Produk / Skincare | P1 | Menjual kredibilitas produk, mengalihkan ke Shopee |
| 6 | `/tim` | Dokter & Tim | P0 | Menghilangkan keraguan "siapa yang menusuk jarum?" |
| 7 | `/cabang` | Cabang & Kontak | P0 | Menemukan klinik terdekat + kontak |
| 8 | `/reservasi` | Reservasi | P0 | Menghasilkan pesan WhatsApp terformat |
| 9 | `/artikel` | Blog/Artikel (index) | P2 | Edukasi + SEO jangka panjang |
| 10 | `/artikel/{slug}` | Detail artikel | P2 | Sama, per topik |
| 11 | `/404` | Tidak ditemukan | P0 | Mengembalikan ke navigasi |

Halaman hukum minimum (boleh jadi halaman pendek, wajib ada di footer):
`/kebijakan-privasi`, `/disclaimer-medis`. Ini bukan halaman marketing — cukup teks.

### 4.1 Aturan URL

- Bahasa Indonesia, huruf kecil, tanda hubung. Contoh: `/layanan/body-contouring`.
- Tanpa ekstensi, tanpa query string wajib, tanpa trailing slash ganda.
- Slug kategori = slug yang sama dipakai di data, tidak diduplikasi manual.

---

## 5. Navigasi

### 5.1 Header (persisten, semua halaman)

Urutan item, kiri ke kanan:

1. Logo VALPURE → `/`
2. Layanan → `/layanan` (dropdown: 5 kategori, masing-masing link nyata)
3. Tentang → `/tentang`
4. Dokter & Tim → `/tim`
5. Produk → `/produk`
6. Cabang → `/cabang`
7. Artikel → `/artikel` (tampil hanya kalau halaman artikel ada di rilis)
8. **CTA kanan: "Buat Janji"** → `/reservasi` (gaya tombol solid, selalu terlihat)

Perilaku:

- Sticky setelah scroll 80px, latar ivory + garis bawah 1px `--sand-200`, tinggi 72px desktop / 64px mobile.
- Item aktif ditandai garis bawah 2px `--green-700` + `aria-current="page"`.
- Mobile: tombol menu → panel full-height, item 56px tinggi, CTA reservasi di dalam panel, tutup dengan Esc dan klik luar.
- Tanpa animasi masuk yang memperlambat; transisi ≤ 150ms.
- Keyboard: Tab urut kiri-ke-kanan, dropdown bisa dibuka dengan Enter/Space dan panah, Esc menutup.

### 5.2 Footer (semua halaman)

Empat kolom desktop, satu kolom bertumpuk di mobile:

1. **Brand** — logo, `{{brand_tagline}}`, 3 ikon sosial (TikTok, Instagram, Shopee) dengan `aria-label`.
2. **Layanan** — 5 link kategori.
3. **Klinik** — Tentang, Dokter & Tim, Cabang, Reservasi, Artikel.
4. **Kontak** — `{{wa_number}}` sebagai link `wa.me`, `{{jam_operasional}}`, daftar 4 kota.

Baris bawah: `© 2026 VALPURE` + link Kebijakan Privasi + Disclaimer Medis.
Disclaimer medis singkat (wajib verbatim, tidak boleh dipendekkan tanpa persetujuan PM):
"Informasi di situs ini bersifat umum dan bukan pengganti konsultasi medis. Hasil perawatan berbeda pada setiap orang. Konsultasikan kondisi Anda dengan dokter kami."

### 5.3 Breadcrumb

Wajib di `/layanan/{slug}` dan `/artikel/{slug}`. Pola:

`Beranda / Layanan / Body Contouring` — tiap segmen link nyata, segmen terakhir teks biasa dengan `aria-current="page"`.
Di mobile dipotong jadi `‹ Layanan` (link kembali satu level), bukan disembunyikan total.

### 5.4 Kategori layanan (usulan default — wajib dikonfirmasi ke brand-research)

Kalau `brand-research.md` belum tersedia, pakai set ini sebagai kerangka, dan tandai di komentar issue bahwa nama final menunggu riset:

| Slug | Nama tampil | Inti |
|---|---|---|
| `body-contouring` | Body Contouring | Mesolipo, body shaping, alat contouring |
| `slimming-program` | Program Slimming | Paket penurunan lingkar tubuh, evaluasi berkala |
| `facial-rejuvenation` | Facial & Rejuvenation | Facial treatment, skin booster |
| `acne-pigmentation` | Jerawat & Pigmentasi | Penanganan acne, flek, melasma |
| `laser-hair-removal` | Laser Hair Removal | Perawatan bulu badan permanen |

Nama treatment contoh yang disebut board di brief CUP-3: "Mesolipo Spanyol". Ini **contoh dari brief**, bukan konfirmasi katalog — tetap butuh verifikasi.

---

## 6. Information architecture + copy per halaman

Konvensi yang berlaku di semua halaman:

- Satu `h1` per halaman. Heading berurutan tanpa lompat level.
- Setiap halaman punya minimal **satu** CTA reservasi di body, selain yang ada di header.
- Label CTA konsisten: `Buat Janji Konsultasi` (primer), `Lihat Layanan` (sekunder), `Chat WhatsApp` (tersier), `Konsultasi Treatment Ini` (khusus halaman kategori).
- Copy memakai "Anda" di halaman medis/kebijakan, "kamu" hanya di blok yang sengaja akrab (hero, caption). Tidak dicampur dalam satu paragraf.
- Angka tidak dibulatkan dramatis. Tidak ada "100%", "permanen", "tanpa efek samping", "termurah".

### 6.1 Home — `/`

Tujuan: pengunjung paham ini klinik apa dan ke mana harus klik, dalam satu layar.

| Urutan | Section | Isi |
|---|---|---|
| 1 | Hero | h1 + subcopy + 2 CTA + 1 foto utama (rasio 4:5 di mobile, 3:2 di desktop) |
| 2 | Trust strip | 4 item sebaris: dokter penanggung jawab, 4 kota, alat berizin, jam layanan |
| 3 | Layanan pilihan | 4 kartu kategori (bukan 5 — yang paling dicari) + link "Lihat semua layanan" |
| 4 | Kenapa VALPURE | 3 poin, masing-masing 1 judul + 2 baris |
| 5 | Alur konsultasi | 3 langkah bernomor: konsultasi → rencana → tindakan & evaluasi |
| 6 | Tim | 2–4 kartu dokter + link ke `/tim` |
| 7 | Testimoni | 3 kutipan; sembunyikan seluruh section kalau `{{testimoni}}` kosong |
| 8 | Cabang | 4 kota sebagai chip + link `/cabang` |
| 9 | CTA penutup | Blok gelap, satu tombol besar |

**Copy**

- h1: "Perawatan tubuh dan kulit, ditangani dokter."
- Sub: "VALPURE adalah klinik kecantikan dengan fokus slimming dan body contouring di {{kota_list}}. Setiap tindakan dimulai dari konsultasi medis, bukan dari paket promo."
- CTA primer: "Buat Janji Konsultasi" → `/reservasi`
- CTA sekunder: "Lihat Layanan" → `/layanan`
- Trust strip: `Dokter penanggung jawab: {{dokter_utama}}` · `{{n_cabang}} cabang` · `Alat & bahan berizin edar` · `{{jam_operasional}}`
- Kenapa VALPURE:
  1. "Ditangani dokter, bukan terapis lepas" — "Setiap rencana perawatan disusun dan diawasi dokter yang bertanggung jawab di klinik."
  2. "Rencana yang dibuat per orang" — "Dosis, alat, dan jumlah sesi ditentukan setelah pemeriksaan, bukan dari daftar menu."
  3. "Bisa dievaluasi" — "Kami ukur perkembangan di tiap kunjungan supaya Anda tahu apa yang bekerja."
- Alur konsultasi:
  1. "Konsultasi" — "Ceritakan keluhan dan target Anda. Dokter memeriksa dan menjelaskan pilihan yang masuk akal."
  2. "Rencana perawatan" — "Anda menerima susunan tindakan, jumlah sesi, dan perkiraan biaya sebelum memutuskan."
  3. "Tindakan & evaluasi" — "Tindakan dilakukan sesuai rencana, lalu dievaluasi pada kunjungan berikutnya."
- CTA penutup: "Belum tahu harus mulai dari mana?" / "Konsultasi dulu. Dokter kami akan menjelaskan pilihan yang sesuai kondisi Anda." / tombol "Buat Janji Konsultasi"

Catatan build: hero memakai foto, bukan ilustrasi vektor atau gradient. Kalau belum ada foto, pakai placeholder bertanda (lihat §10), **bukan** stok foto orang asing yang berpura-pura jadi klinik VALPURE.

### 6.2 Tentang Kami — `/tentang`

Tujuan: memindahkan persepsi dari "salon kecantikan" ke "klinik dengan dokter".

| Urutan | Section | Isi |
|---|---|---|
| 1 | Hero ringkas | h1 + 1 paragraf + tanpa CTA besar (CTA ada di bawah) |
| 2 | Siapa kami | 2 paragraf + foto ruang perawatan |
| 3 | Prinsip | 3 poin: medis dulu, transparan soal biaya, hasil yang bisa dievaluasi |
| 4 | Kredensial | daftar izin/kredensial yang benar-benar dipublikasikan; kalau tidak ada data, section disembunyikan |
| 5 | Jangkauan | 4 kota + peta ringkas menuju `/cabang` |
| 6 | CTA | "Kenali tim kami" → `/tim`, dan "Buat Janji Konsultasi" |

**Copy**

- h1: "Klinik kecantikan yang dimulai dari pemeriksaan."
- Sub: "VALPURE menangani perawatan tubuh dan kulit dengan pendekatan medis: diagnosis lebih dulu, tindakan kemudian."
- Siapa kami (paragraf 1): "VALPURE melayani perawatan slimming, body contouring, dan perawatan kulit di {{kota_list}}. Klinik kami dipimpin oleh {{dokter_utama}}."
- Siapa kami (paragraf 2): "Kami tidak menjual paket sebelum dokter tahu kondisi Anda. Konsultasi adalah langkah pertama, bukan formalitas."
- Prinsip:
  1. "Medis dulu" — "Tindakan hanya dilakukan setelah ada indikasi dan persetujuan Anda."
  2. "Biaya jelas di depan" — "Rencana dan perkiraan biaya disampaikan sebelum tindakan, tanpa tambahan yang tidak dibicarakan."
  3. "Hasil diukur" — "Perkembangan dinilai dari pengukuran dan foto, bukan dari perasaan."
- CTA: "Kenali tim kami" → `/tim`

### 6.3 Layanan (index) — `/layanan`

Tujuan: satu keputusan saja — kategori mana yang relevan.

| Urutan | Section | Isi |
|---|---|---|
| 1 | Hero | h1 + subcopy, tanpa gambar besar (biar cepat) |
| 2 | Grid kategori | 5 kartu: nama, 1 baris penjelasan, 3 treatment contoh, link "Selengkapnya" |
| 3 | Bingung memilih | blok bantuan: 2 pilihan (chat WhatsApp / booking konsultasi) |
| 4 | Cara kami menentukan treatment | 3 poin singkat |
| 5 | FAQ | 4 pertanyaan umum lintas layanan |

**Copy**

- h1: "Layanan"
- Sub: "Pilih kategori yang paling dekat dengan keluhan Anda. Kalau ragu, konsultasi dulu — dokter yang menentukan."
- Kartu kategori: judul = `{{kategori_layanan.nama}}`, isi = `{{kategori_layanan.ringkas}}` (maks 120 karakter), lalu 3 nama treatment, lalu "Selengkapnya →" ke `/layanan/{slug}`.
- Blok bingung: "Tidak yakin harus mulai dari mana?" / "Ceritakan keluhan Anda lewat WhatsApp. Kami bantu arahkan ke kategori yang tepat — tanpa kewajiban booking."
- Cara menentukan:
  1. "Pemeriksaan kondisi" — "Dokter melihat area yang dikeluhkan dan menanyakan riwayat."
  2. "Penjelasan pilihan" — "Anda diberi tahu opsi, alat/bahan yang dipakai, dan risikonya."
  3. "Keputusan bersama" — "Tidak ada tindakan tanpa persetujuan Anda."
- FAQ (jawaban harus disetujui dokter sebelum rilis):
  1. "Apakah harus konsultasi sebelum treatment?" → "Ya. Semua tindakan diawali konsultasi agar rencana sesuai kondisi Anda."
  2. "Berapa lama satu sesi?" → "Bergantung jenis tindakan; perkiraan durasi tertera di halaman masing-masing treatment."
  3. "Apakah bisa langsung treatment di hari yang sama?" → "Bisa, jika hasil konsultasi memungkinkan dan jadwal tersedia."
  4. "Apakah ada paket?" → "Ada. Susunan dan harganya dijelaskan saat konsultasi." (jangan cantumkan angka kalau belum ada data)

### 6.4 Detail kategori layanan — `/layanan/{slug}` (template, 5 halaman)

Tujuan: pengunjung paham apa yang akan terjadi pada tubuhnya, lalu booking.

Template ini dipakai untuk kelima kategori. Isi treatment diambil dari `{{treatment}}` yang terfilter `kategori == slug`.

| Urutan | Section | Isi |
|---|---|---|
| 1 | Breadcrumb | Beranda / Layanan / {nama kategori} |
| 2 | Hero kategori | h1, subcopy 2 baris, CTA "Konsultasi Treatment Ini", foto pendukung |
| 3 | Apa itu | 1 paragraf definisi tanpa klaim hasil |
| 4 | Cocok untuk | 4–6 bullet kondisi/keluhan |
| 5 | Cara kerja | penjelasan alat/bahan + tahapan sesi (bukan janji hasil) |
| 6 | Alur satu sesi | 4 langkah bernomor dengan estimasi durasi |
| 7 | Ekspektasi hasil | teks realistis + catatan "hasil berbeda tiap orang" |
| 8 | Daftar treatment | tabel: nama, alat/bahan, durasi, downtime, harga (kolom harga disembunyikan bila data kosong) |
| 9 | Sebelum & sesudah | galeri; sembunyikan section kalau `{{before_after}}` kosong atau izin publikasi tidak ada |
| 10 | FAQ kategori | 4–6 pertanyaan spesifik |
| 11 | CTA penutup | "Konsultasi Treatment Ini" + link ke kategori lain |

**Copy (kerangka, dipakai ulang dengan nama kategori disuntik)**

- h1: "{{kategori_layanan.nama}}"
- Sub: "{{kategori_layanan.ringkas}} Konsultasi diperlukan sebelum tindakan pertama."
- Apa itu: "{{kategori_layanan.penjelasan}}"
- Cocok untuk: bullet dari `{{treatment.target}}` — tanpa kata "wajib", "pasti berhasil", atau janji angka sentimeter.
- Cara kerja: "Tindakan dilakukan dengan {{alat_bahan}} oleh dokter. Jumlah sesi ditentukan setelah pemeriksaan, umumnya {{n_sesi}} dengan jeda {{jeda}}."
- Alur satu sesi:
  1. "Konsultasi & pemeriksaan" — "{{durasi_konsultasi}} menit."
  2. "Persiapan area" — "Area dibersihkan dan ditandai."
  3. "Tindakan" — "{{durasi_tindakan}} menit, dilakukan dokter."
  4. "Instruksi pasca-tindakan" — "Anda menerima arahan perawatan dan jadwal kontrol."
- Ekspektasi hasil (verbatim, wajib ada): "Hasil perawatan berbeda pada setiap orang dan dipengaruhi kondisi awal, kepatuhan pada instruksi, serta jumlah sesi. Kami tidak menjanjikan hasil yang sama untuk semua pasien."
- Tabel treatment: kolom `Treatment | Alat/Bahan | Durasi | Downtime | Harga`. Kalau harga tidak ada di riset, sel harga berisi "Tanyakan saat konsultasi" — **jangan** dikosongkan atau dikarang.
- CTA: "Konsultasi Treatment Ini" → `/reservasi?layanan={slug}`

### 6.5 Produk / Skincare — `/produk`

Tujuan: menunjukkan VALPURE juga punya lini produk, lalu mengalihkan ke Shopee. **Tidak ada transaksi di situs ini.**

| Urutan | Section | Isi |
|---|---|---|
| 1 | Hero | h1 + subcopy + catatan bahwa pembelian di Shopee |
| 2 | Peran produk | 2 paragraf: produk rumah vs tindakan klinik |
| 3 | Grid produk | kartu: foto, nama, kategori, 1 baris klaim, harga, tombol "Lihat di Shopee" |
| 4 | Cara pakai | 3 poin: sesuai anjuran, hentikan bila iritasi, konsultasi bila ragu |
| 5 | CTA | tombol besar ke toko Shopee + "Tanya dokter" |

**Copy**

- h1: "Produk"
- Sub: "Lini perawatan rumah dari VALPURE. Pembelian dilakukan melalui toko resmi kami di Shopee."
- Peran produk: "Tindakan di klinik dan perawatan di rumah saling melengkapi. Dokter kami menentukan mana yang Anda butuhkan; produk yang kami sediakan dipilih untuk mendukung rencana tersebut."
- Grid: `{{produk.nama}}`, `{{produk.kategori}}`, `{{produk.klaim}}`, `{{produk.harga}}`, tombol "Lihat di Shopee" → `{{produk.url_shopee}}` (`target="_blank"` + `rel="noopener"`).
- Cara pakai: "Ikuti anjuran pemakaian." / "Hentikan pemakaian bila terjadi iritasi dan hubungi kami." / "Konsultasikan kombinasi produk dengan dokter, terutama bila Anda sedang menjalani tindakan."
- CTA: "Buka Toko Shopee" → `{{shopee_url}}`; sekunder "Tanya dokter" → `wa.me`

Catatan: kalau `{{produk}}` kosong, halaman tetap ada dengan copy + satu tombol ke Shopee. Grid tidak diisi produk karangan.

### 6.6 Dokter & Tim — `/tim`

Tujuan: menjawab "siapa yang menusuk jarum di tubuh saya?".

| Urutan | Section | Isi |
|---|---|---|
| 1 | Hero | h1 + subcopy, tanpa foto grup kalau belum ada |
| 2 | Kartu dokter | foto, nama + gelar, spesialisasi, kredensial, area fokus, link booking |
| 3 | Standar tim | 3 poin: kompetensi, pembagian peran, supervisi |
| 4 | Peran non-dokter | 1 paragraf: terapis bekerja di bawah supervisi dokter |
| 5 | CTA | "Buat Janji Konsultasi" |

**Copy**

- h1: "Dokter & Tim"
- Sub: "Perawatan Anda ditangani oleh tenaga yang kompetensinya bisa Anda periksa."
- Kartu: `{{dokter.nama}}`, `{{dokter.gelar}}`, `{{dokter.spesialisasi}}`, `{{dokter.kredensial}}`. Tanpa gelar dan kredensial, kartu **tidak boleh** ditampilkan sebagai dokter.
- Standar tim:
  1. "Kompetensi terverifikasi" — "Setiap dokter dan terapis memiliki latar pendidikan dan pelatihan yang dapat ditunjukkan."
  2. "Peran yang jelas" — "Tindakan medis dilakukan dokter; terapis menangani pendampingan dan perawatan non-invasif."
  3. "Ada yang bertanggung jawab" — "Setiap cabang memiliki dokter penanggung jawab."
- Peran non-dokter: "Terapis kami bekerja berdasarkan protokol yang disusun dokter dan tidak melakukan tindakan medis di luar kewenangannya."

### 6.7 Cabang & Kontak — `/cabang`

Tujuan: menemukan klinik terdekat dan menghubunginya.

| Urutan | Section | Isi |
|---|---|---|
| 1 | Hero | h1 + subcopy |
| 2 | Kartu cabang | 4 kartu: kota, alamat, telepon/WA, jam, tombol "Petunjuk arah" + "Chat cabang ini" |
| 3 | Peta | embed peta per cabang; kalau tidak memungkinkan, tautan keluar ke Google Maps |
| 4 | Kontak umum | WA pusat, email (kalau ada), sosial media |
| 5 | CTA | "Buat Janji Konsultasi" |

**Copy**

- h1: "Cabang & Kontak"
- Sub: "Empat lokasi di Jawa Tengah dan Jawa Barat. Pilih yang paling dekat, atau hubungi kami untuk diarahkan."
- Kartu: `{{alamat_cabang.kota}}` sebagai judul, alamat, `Telp/WA: {{telepon}}`, `Jam: {{jam}}`, tombol "Petunjuk arah" (`maps_url`) dan "Chat cabang ini" (`wa.me` dengan pesan berisi nama kota).
- Kalau alamat belum ada: judul kota + teks "Alamat lengkap menyusul" + tombol WhatsApp. Jangan isi alamat karangan.

### 6.8 Reservasi — `/reservasi`

Tujuan: satu keluaran — pesan WhatsApp terformat yang siap dikirim.

| Urutan | Section | Isi |
|---|---|---|
| 1 | Hero | h1 + subcopy + 3 langkah singkat |
| 2 | Form | nama, nomor WhatsApp, cabang, kategori layanan, tanggal preferensi, catatan |
| 3 | Tombol kirim | menghasilkan `wa.me` berisi pesan terformat |
| 4 | Alternatif | nomor WhatsApp yang bisa diklik langsung + jam layanan |
| 5 | FAQ reservasi | 3 pertanyaan |

**Copy**

- h1: "Buat Janji Konsultasi"
- Sub: "Isi formulir singkat ini. Kami akan membalas lewat WhatsApp untuk mengonfirmasi jadwal."
- Langkah: "Isi data" → "Kirim lewat WhatsApp" → "Kami konfirmasi jadwal"
- Label field: `Nama`, `Nomor WhatsApp`, `Cabang`, `Layanan yang diminati`, `Tanggal yang diinginkan`, `Catatan (opsional)`
- Tombol: "Kirim via WhatsApp"
- Catatan di bawah tombol: "Tombol ini membuka WhatsApp dengan pesan yang sudah terisi. Anda masih bisa mengubahnya sebelum mengirim."
- Format pesan WhatsApp (wajib persis, urutan tetap):

```
Halo VALPURE, saya ingin membuat janji konsultasi.
Nama: {nama}
Cabang: {cabang}
Layanan: {layanan}
Tanggal yang diinginkan: {tanggal}
Catatan: {catatan}
```

Kalau `catatan` kosong, baris catatan dihilangkan (jangan kirim "Catatan: -").

Perilaku form:

- Validasi di klien: nama minimal 2 karakter, nomor WhatsApp hanya digit/`+` dengan panjang 9–15, cabang dan layanan wajib dipilih.
- Pesan error per field, teks Indonesia, di bawah field, dengan `aria-describedby`.
- Tanpa backend. Tidak ada data yang dikirim ke server mana pun. Ini harus dinyatakan di bawah form: "Data yang Anda isi hanya dipakai untuk menyusun pesan WhatsApp. Kami tidak menyimpannya di situs ini."
- Tanggal: input `date` dengan `min` = hari ini. Tidak perlu validasi ketersediaan.

### 6.9 Artikel — `/artikel` dan `/artikel/{slug}` (P2)

Tujuan: SEO jangka panjang dan edukasi. Kalau waktu rilis mepet, halaman ini boleh ditunda — tapi item menu tidak boleh menunjuk halaman kosong.

Index: h1 "Artikel", subcopy 1 baris, grid kartu (judul, ringkasan 1 baris, tanggal, tautan). Tanpa paginasi di rilis pertama.
Detail: h1 judul, tanggal terbit, isi, blok "Butuh konsultasi?" dengan CTA, daftar 2 artikel lain.

Copy index: h1 "Artikel" / sub "Penjelasan singkat soal perawatan tubuh dan kulit, ditulis untuk membantu Anda memutuskan."
Kalau `/artikel` belum punya isi, **hapus item menu** — jangan tampilkan halaman kosong.

### 6.10 Halaman 404 — `/404`

- h1: "Halaman tidak ditemukan"
- Sub: "Tautan yang Anda buka mungkin sudah berubah."
- CTA: "Kembali ke Beranda" + 4 link cepat (Layanan, Dokter, Cabang, Reservasi).

---

## 7. Design direction

### 7.1 Posisi visual

VALPURE harus terlihat seperti **klinik medis-estetik**, bukan seperti toko online kecantikan. Konsekuensinya: ruang kosong banyak, tipografi tenang, foto nyata, dan warna yang menahan diri. Kontras dengan akun TikTok-nya yang berteriak promo — dan itu disengaja: TikTok mengakuisisi, website meyakinkan.

Tiga kata pegangan: **bersih, tenang, terukur.**

Yang dilarang (ini pembeda antara klinik dan "AI slop"):

- Gradient ungu-biru, glassmorphism acak, blob, glow neon.
- Emoji sebagai ikon, ikon outline generik dari set default tanpa penyesuaian.
- Hero berisi ilustrasi vektor orang berkulit sempurna.
- Stok foto model asing yang dipakai seolah pasien klinik.
- Badge "TERLARIS", "PROMO HARI INI", hitung mundur, popup diskon.
- Animasi parallax, scroll-jacking, teks muncul huruf per huruf.

### 7.2 Acuan dan apa yang diambil

| Acuan | Yang ditiru | Kenapa cocok untuk VALPURE |
|---|---|---|
| Clinique La Prairie (Swiss) | Foto arsitektur/alam sebagai hero, serif editorial, white space besar, bahasa "presisi" bukan "diskon" | Mengangkat VALPURE dari klinik promo jadi klinik dengan otoritas; klaimnya soal proses, bukan harga |
| BimC (Indonesia) | Kredibilitas dokter ditonjolkan (foto, nama, gelar), layanan terstruktur per kategori, CTA "Buat Janji" persisten | Pasar Indonesia menilai klinik dari siapa dokternya. Ini yang paling cepat membangun kepercayaan |
| Glow Clinic (Indonesia) | Copy benefit-first per treatment, harga/promo transparan, testimoni & before-after sebagai bukti | Audiens datang dari TikTok yang sudah melihat hasil; website harus menyediakan buktinya dalam bentuk yang rapi |
| Immoderma (Indonesia) | Penjelasan berbasis alat/bahan (mesotherapy, RF, laser), durasi & downtime disebut, FAQ medis | Positioning slimming berdiri di atas alat dan bahan — itu justru pembeda dari salon |
| Mount Sinai Dermatology (akademik) | Hierarki informasi ketat, bahasa tanpa hiperbola, disclaimer medis jelas, aksesibilitas tinggi | Menjaga kredibilitas medis dan memenuhi standar E-E-A-T untuk SEO |

Catatan jujur: acuan di atas diambil sebagai **pola**, bukan ditiru visualnya. Verifikasi visual (tangkap layar, perbandingan) adalah tugas Designer di CUP-5 — saat spec ini ditulis, situs-situs tersebut tidak bisa diambil otomatis (diblokir/DNS), jadi jangan mengklaim sudah dicocokkan.

### 7.3 Palet warna — arah

Basis ivory hangat + hijau tua + aksen emas. Hijau tua dipilih karena (a) kontras tinggi di atas ivory sehingga teks medis tetap terbaca, (b) tidak dipakai mayoritas klinik Indonesia yang condong putih-biru atau pink, (c) memberi kesan tenang dan mahal tanpa harus memakai hitam-emas yang berlebihan.

Emas **hanya dekoratif** (garis, aksen kecil, ikon). Emas tidak boleh jadi warna teks di atas ivory — rasio kontrasnya 2,33:1, gagal total.

### 7.4 Tipografi — arah

- Judul: **Fraunces** (serif, variable, optical size besar). Memberi nada editorial dan medis-sejarah, bukan sans-serif startup.
- Teks & UI: **Plus Jakarta Sans** (buatan Tokotype, tersedia gratis di Google Fonts). Netral, tinggi x-height bagus untuk Bahasa Indonesia, angka tabular untuk tabel harga.
- Keduanya gratis dan bisa di-self-host. Tidak ada font berbayar di jalur kritis.

### 7.5 Foto

- Subjek utama: ruang perawatan, alat, tangan dokter bekerja, tekstur kulit close-up. Bukan wajah model tersenyum ke kamera.
- Cahaya alami, sedikit hangat. Hindari flash langsung dan latar putih studio.
- Rasio tetap: hero 3:2 desktop / 4:5 mobile; kartu dokter 3:4; kartu treatment 4:3.
- Foto dokter memakai latar seragam (satu warna dinding) supaya grid tidak berantakan.
- Semua foto wajib punya izin publikasi tertulis. Tanpa izin, pakai placeholder.

### 7.6 Spacing & grid

- Grid 12 kolom, maksimum konten 1200px, gutter 24px (mobile 20px).
- Ritme vertikal kelipatan 4px. Section padding: 64px mobile, 96px tablet, 128px desktop.
- Satu section = satu ide. Jarak antar section selalu lebih besar dari jarak di dalam section (prinsip kedekatan).

### 7.7 Motion

Minimal dan fungsional saja:

- Durasi 120–200ms, easing `cubic-bezier(.2,.6,.2,1)`.
- Boleh: transisi hover, buka/tutup accordion, fade+geser 12px saat section masuk viewport (sekali saja).
- Tidak boleh: parallax, animasi angka, autoplay video dengan suara, kursor kustom.
- Wajib menghormati `prefers-reduced-motion: reduce` → semua transisi jadi 0ms, tanpa kecuali.

---

## 8. Design tokens

Nilai di bawah adalah kontrak. Designer boleh menambah, tidak boleh mengganti nama atau nilai tanpa persetujuan PM.

### 8.1 Warna

```
--ink-900:    #14100D   /* teks utama, heading */
--ink-700:    #3A312B   /* teks sekunder */
--ink-500:    #6B5F56   /* meta, caption, placeholder */
--ivory-50:   #FAF7F2   /* latar halaman */
--ivory-100:  #F3EDE4   /* latar kartu alternatif */
--sand-200:   #E4D9C9   /* border, pemisah */
--sand-300:   #CFC0AC   /* border kuat, garis dekoratif */
--green-900:  #10312A   /* blok gelap, footer */
--green-700:  #1F4B3F   /* tombol primer, link, aksen utama */
--green-500:  #2E6B57   /* hover tombol primer */
--gold-500:   #C0A062   /* dekoratif SAJA: garis, ikon, aksen kecil */
--white:      #FFFFFF
--danger-600: #A33B2B   /* error form */
```

Kontras terukur (dihitung, bukan dikira-kira):

| Pasangan | Rasio | Status |
|---|---|---|
| `--ink-900` di `--ivory-50` | 17,71:1 | AAA |
| `--ink-700` di `--ivory-50` | 11,88:1 | AAA |
| `--ink-500` di `--ivory-50` | 5,79:1 | AA teks normal |
| `--green-700` di `--ivory-50` | 9,20:1 | AAA |
| `--ivory-50` di `--green-700` | 9,20:1 | AAA (tombol primer) |
| `--white` di `--green-500` | 6,26:1 | AA (hover) |
| `--ink-700` di `--ivory-100` | 10,91:1 | AAA |
| `--gold-500` di `--ivory-50` | 2,33:1 | **gagal — dekoratif saja** |
| `--gold-500` di `--green-900` | 5,65:1 | AA (boleh untuk teks di blok gelap) |
| `--ink-500` di `--sand-200` | 4,44:1 | **di bawah 4,5 — dilarang untuk teks isi** |

### 8.2 Tipografi

```
--font-display: "Fraunces", Georgia, "Times New Roman", serif;
--font-body:    "Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
```

Skala tipe (base 16px, rasio ~1,25; `clamp()` untuk responsif):

| Token | Ukuran | Line-height | Letter-spacing | Pemakaian |
|---|---|---|---|---|
| `--text-xs` | 12px | 1.5 | 0.02em | label, meta |
| `--text-sm` | 14px | 1.6 | 0 | caption, bantuan form |
| `--text-base` | 16px | 1.7 | 0 | body |
| `--text-lg` | 18px | 1.7 | 0 | lead paragraph |
| `--text-xl` | 20px | 1.5 | -0.01em | sub-judul |
| `--text-2xl` | clamp(24px, 2.5vw, 28px) | 1.3 | -0.01em | h3 |
| `--text-3xl` | clamp(28px, 3.5vw, 36px) | 1.2 | -0.015em | h2 |
| `--text-4xl` | clamp(34px, 5vw, 48px) | 1.1 | -0.02em | h1 dalam |
| `--text-5xl` | clamp(40px, 7vw, 64px) | 1.05 | -0.025em | h1 hero |

Bobot: display 500–600 (Fraunces terlihat tebal sendiri, jangan 700+); body 400, 500 untuk tombol, 600 untuk heading kecil.

### 8.3 Spacing, radius, shadow

```
--space-1: 4px;   --space-2: 8px;   --space-3: 12px;  --space-4: 16px;
--space-6: 24px;  --space-8: 32px;  --space-12: 48px; --space-16: 64px;
--space-24: 96px; --space-32: 128px;

--radius-sm: 6px;    /* input, badge */
--radius-md: 10px;   /* kartu */
--radius-lg: 16px;   /* panel, gambar hero */
--radius-pill: 999px;

--shadow-sm: 0 1px 2px rgba(20,16,13,.06);
--shadow-md: 0 8px 24px rgba(20,16,13,.08);
--shadow-lg: 0 20px 48px rgba(20,16,13,.10);
```

Shadow memakai tint cokelat (`20,16,13`) bukan hitam murni, supaya selaras dengan latar ivory. Shadow tebal = tanda template murah; maksimum yang dipakai `--shadow-md` untuk kartu.

### 8.4 Layout & breakpoint

```
--container: 1200px;
--container-narrow: 760px;   /* artikel, kebijakan */
--gutter: 24px;              /* 20px di < 640px */

Breakpoint: 640 / 768 / 1024 / 1280
```

### 8.5 Motion

```
--ease: cubic-bezier(.2,.6,.2,1);
--dur-fast: 120ms;
--dur-base: 180ms;
--dur-slow: 240ms;
```

---

## 9. Komponen berulang

Setiap komponen wajib punya semua state yang disebut. Komponen tanpa state error/empty dianggap belum selesai.

### 9.1 Card Treatment
- Isi: gambar 4:3 (opsional), nama treatment, 1 baris ringkas, chip kategori, tautan "Selengkapnya".
- State: default, hover (shadow-sm → md, gambar scale 1.02, 180ms), fokus keyboard (outline 2px `--green-700`, offset 2px), tanpa gambar (blok `--ivory-100` dengan inisial).
- Mobile: satu kolom, gambar 16:9.

### 9.2 Price Table
- Kolom: Treatment | Alat/Bahan | Durasi | Downtime | Harga.
- Angka rata kanan, `font-variant-numeric: tabular-nums`.
- Harga kosong → teks "Tanyakan saat konsultasi", bukan strip.
- Mobile: berubah jadi daftar kartu bertumpuk, bukan tabel yang di-scroll horizontal.
- Wajib ada catatan di bawah tabel: "Harga dapat berubah. Konfirmasi terbaru saat konsultasi."

### 9.3 Doctor Card
- Isi: foto 3:4, nama + gelar, spesialisasi, 1–2 baris kredensial, tombol "Buat janji dengan dokter ini".
- Tanpa foto → monogram inisial di atas `--ivory-100`.
- Tanpa gelar → komponen tidak dirender (lihat §6.6).

### 9.4 Testimonial
- Kutipan (maks 3 baris), nama depan + inisial, kota, treatment.
- Tanpa bintang rating kecuali ada data rating nyata.
- Wajib: izin publikasi. Kalau tidak ada, section disembunyikan.

### 9.5 FAQ Accordion
- Satu item terbuka pada satu waktu (bukan multi-open) agar halaman tidak melompat.
- Tombol `<button aria-expanded>` + panel `hidden`; bukan `<div onclick>`.
- Ikon plus/minus SVG, transisi 180ms, tinggi panel dianimasikan dengan `grid-template-rows` atau `max-height` yang aman.
- Bisa dioperasikan penuh dengan keyboard.

### 9.6 Booking Form
- Field: Nama, Nomor WhatsApp, Cabang (select), Layanan (select, terisi otomatis dari query `?layanan=`), Tanggal (`date`, `min` = hari ini), Catatan (textarea, opsional).
- Semua field punya `<label>` nyata, bukan placeholder sebagai label.
- Validasi saat blur dan saat submit; error di bawah field + ringkasan error di atas form bila > 2 error.
- Tombol submit: "Kirim via WhatsApp". Setelah klik, tampilkan catatan "Membuka WhatsApp…" dan jangan reset form.
- Tidak ada request jaringan ke server sendiri. Ini harus bisa diverifikasi di tab Network.

### 9.7 Komponen pendukung
- `Button` (primer solid, sekunder outline, tersier teks) — tinggi 48px, padding 16/24, radius pill.
- `Breadcrumb` — lihat §5.3.
- `SectionHeading` — eyebrow kecil (uppercase, `--text-xs`, tracking 0.08em) + h2 + lead opsional.
- `Badge` — kategori treatment, radius-sm, latar `--ivory-100`.
- `BranchCard` — lihat §6.7.
- `Stat` — angka + label, hanya dipakai kalau angkanya benar.

---

## 10. Aset yang belum ada + fallback

| Aset | Status | Dipakai di | Fallback sampai aset ada |
|---|---|---|---|
| Logo vektor (SVG) | **belum ada** | header, footer, favicon | Wordmark teks "VALPURE" dengan `--font-display`, letter-spacing 0.08em. Jangan pakai logo raster dari screenshot |
| Foto hero (ruang perawatan) | **belum ada** | Home | Blok `--ivory-100` rasio 3:2 dengan label kecil "Foto klinik menyusul". Bukan stok foto |
| Foto dokter (4:3 / 3:4) | **belum ada** | Home, Tim | Monogram inisial di atas `--ivory-100` |
| Foto alat / tindakan | **belum ada** | halaman kategori | Ikon garis sederhana atau tanpa gambar; kartu tetap rapi tanpa gambar |
| Foto produk | **belum ada** | Produk | Kotak netral + nama produk + label "Foto produk menyusul" |
| Before/after | **belum ada** | kategori | Section disembunyikan total |
| Foto cabang | **belum ada** | Cabang | Tanpa foto; kartu teks + tombol peta |
| Ikon sosial (TikTok/IG/Shopee) | bisa pakai SVG resmi | header/footer | Wajib pakai path resmi brand, bukan gambar ulang |
| Favicon & OG image | **belum ada** | semua halaman | Favicon: huruf "V" di kotak `--green-700`. OG image: 1200×630, latar `--ivory-50`, wordmark + tagline |
| Font file | tersedia (Google Fonts) | semua | Self-host WOFF2, `font-display: swap` |

Aturan aset:

- Semua placeholder **harus terlihat seperti placeholder**, bukan menyamar jadi aset asli. Ini disengaja: lebih baik jujur daripada mengelabui.
- Tidak ada foto stok berbayar/gratis yang menampilkan orang sebagai "pasien VALPURE".
- Setiap gambar butuh `width`/`height` atau `aspect-ratio` agar tidak menyebabkan layout shift.
- Alt text deskriptif. Gambar dekoratif → `alt=""`.

---

## 11. Acceptance criteria

Semua butir harus bisa dijawab **lulus** atau **gagal**. Kalau ada butir yang tidak bisa diuji, itu bug pada spec — laporkan ke PM.

### 11.1 Struktur & navigasi

| ID | Kriteria | Cara uji |
|---|---|---|
| AC-NAV-01 | Setiap item menu header menghasilkan URL berbeda dan memuat halaman berbeda | Klik tiap item; URL berubah, bukan `#` |
| AC-NAV-02 | Tidak ada satu pun tautan menu/footer yang berupa anchor scroll (`href="#..."`) | Cari `href="#` di build; hasil 0 (kecuali skip-link) |
| AC-NAV-03 | Tombol back browser mengembalikan ke halaman sebelumnya dengan benar | Navigasi 3 halaman, tekan back 3× |
| AC-NAV-04 | Halaman aktif ditandai `aria-current="page"` | Inspeksi elemen |
| AC-NAV-05 | Breadcrumb muncul di setiap `/layanan/{slug}` dan `/artikel/{slug}`, tiap level bisa diklik | Buka 1 halaman kategori |
| AC-NAV-06 | Header sticky tetap bisa dipakai tanpa menutupi judul halaman | Scroll 200px |
| AC-NAV-07 | Menu mobile bisa dibuka, ditutup dengan Esc dan klik luar, fokus kembali ke tombol | Uji keyboard |

### 11.2 Konten

| ID | Kriteria | Cara uji |
|---|---|---|
| AC-CONTENT-01 | Tidak ada slot `{{...}}` tersisa di build produksi | `grep -r "{{" dist/` → 0 hasil |
| AC-CONTENT-02 | Tidak ada teks lorem ipsum atau "TODO" di build | `grep -ri "lorem\|todo"` → 0 hasil |
| AC-CONTENT-03 | Setiap halaman punya tepat satu `h1` | Inspeksi per halaman |
| AC-CONTENT-04 | Setiap halaman punya minimal satu CTA menuju `/reservasi` di body | Inspeksi per halaman |
| AC-CONTENT-05 | Tidak ada klaim "100%", "permanen", "tanpa efek samping", "termurah", "jaminan hasil" | `grep -ri` → 0 hasil |
| AC-CONTENT-06 | Disclaimer medis muncul di footer semua halaman, verbatim sesuai §5.2 | Inspeksi |
| AC-CONTENT-07 | Setiap harga yang tampil punya padanan di `docs/brand-research.md` | Cocokkan manual |
| AC-CONTENT-08 | Harga tanpa data ditampilkan sebagai "Tanyakan saat konsultasi", bukan kosong/0 | Inspeksi tabel |

### 11.3 Reservasi

| ID | Kriteria | Cara uji |
|---|---|---|
| AC-BOOK-01 | Submit form membuka `wa.me` dengan pesan sesuai format §6.8 | Isi form, submit, periksa URL |
| AC-BOOK-02 | Nomor WhatsApp diambil dari satu sumber data, tidak hard-code di komponen | Cari nomor di kode; hanya 1 lokasi |
| AC-BOOK-03 | Form menolak nama < 2 karakter dan nomor tidak valid, dengan pesan per field | Uji 4 kasus salah |
| AC-BOOK-04 | Query `?layanan={slug}` mengisi otomatis field Layanan | Buka `/reservasi?layanan=body-contouring` |
| AC-BOOK-05 | Tidak ada request jaringan ke server sendiri saat submit | Tab Network |
| AC-BOOK-06 | Baris "Catatan" hilang dari pesan bila catatan kosong | Submit tanpa catatan |

### 11.4 Aksesibilitas

| ID | Kriteria | Cara uji |
|---|---|---|
| AC-A11Y-01 | Kontras teks ≥ 4,5:1; teks besar ≥ 3:1 | Lighthouse + cek pasangan di §8.1 |
| AC-A11Y-02 | Semua kontrol bisa dicapai Tab, fokus terlihat (outline 2px) | Uji keyboard penuh 1 halaman |
| AC-A11Y-03 | Semua gambar punya `alt`; dekoratif `alt=""` | Inspeksi |
| AC-A11Y-04 | Accordion & menu memakai `<button>` dengan `aria-expanded` | Inspeksi DOM |
| AC-A11Y-05 | `prefers-reduced-motion: reduce` mematikan animasi | Emulasi di DevTools |
| AC-A11Y-06 | Form punya `<label>` nyata dan `aria-describedby` untuk pesan error | Inspeksi |

### 11.5 Responsif & performa

| ID | Kriteria | Cara uji |
|---|---|---|
| AC-RESP-01 | Tidak ada scroll horizontal di 375, 768, 1440 | Uji 3 lebar |
| AC-RESP-02 | Tabel harga berubah jadi kartu di < 640px | Uji 375px |
| AC-RESP-03 | Tidak ada teks terpotong/tumpang tindih di 3 lebar | Screenshot |
| AC-PERF-01 | Lighthouse Performance ≥ 90 (mobile, build produksi) | Jalankan Lighthouse |
| AC-PERF-02 | CLS < 0,1 | Lighthouse |
| AC-PERF-03 | Total JS yang dikirim < 150KB gzip | Tab Network |

### 11.6 SEO

| ID | Kriteria | Cara uji |
|---|---|---|
| AC-SEO-01 | `title` unik per halaman, 30–60 karakter | Inspeksi |
| AC-SEO-02 | `meta description` unik per halaman, 120–160 karakter | Inspeksi |
| AC-SEO-03 | `sitemap.xml` memuat semua route publik | Buka file |
| AC-SEO-04 | `robots.txt` ada dan tidak memblokir halaman publik | Buka file |
| AC-SEO-05 | Open Graph (`og:title`, `og:description`, `og:image`) di semua halaman | Inspeksi |
| AC-SEO-06 | Schema.org `MedicalClinic` valid (Rich Results Test) | Uji |
| AC-SEO-07 | Canonical URL di setiap halaman | Inspeksi |

### 11.7 Build & bukti

| ID | Kriteria | Cara uji |
|---|---|---|
| AC-BUILD-01 | `npm install` sukses dari repo bersih | Hapus `node_modules`, ulangi |
| AC-BUILD-02 | `npm run build` sukses, output ditempel ke komentar | Jalankan |
| AC-BUILD-03 | Setiap route mengembalikan HTTP 200 di preview | `curl -I` per route |
| AC-BUILD-04 | Screenshot desktop + mobile tiap halaman tersimpan di `docs/screenshots/` | Cek folder |
| AC-BUILD-05 | Tidak ada secret/API key di kode klien | Grep |

---

## 12. Urutan prioritas dan alasannya

Alasan singkat supaya CTO bisa memecah tanpa menebak:

1. **P0 — Home, Layanan index, detail kategori, Reservasi, Cabang, Tim.** Ini jalur konversi. Tanpa enam ini, situs tidak punya pekerjaan.
2. **P1 — Tentang, Produk.** Membangun kepercayaan dan memenuhi janji "ada lini produk", tapi tidak menghalangi booking.
3. **P2 — Artikel.** SEO jangka panjang. Boleh menyusul; asal item menunya tidak menunjuk halaman kosong.
4. **Selalu, di semua prioritas** — token, header/footer, disclaimer, aksesibilitas, responsif. Ini bukan fitur, ini syarat.

Kalau waktu terbatas: potong Artikel, jangan potong Reservasi atau Cabang.

---

## 13. Risiko & pertanyaan terbuka

| # | Risiko | Dampak | Mitigasi |
|---|---|---|---|
| R1 | `docs/brand-research.md` (CUP-3) belum ada | Copy butuh slot; harga/produk/treatment tidak bisa final | Build struktur sekarang dengan slot; isi copy setelah riset masuk. Jangan karang |
| R2 | IG & Shopee memblokir pengambilan otomatis | Data produk dan tone caption tidak lengkap | Riset manual/browser oleh CUP-3; catat sumber |
| R3 | Nomor WhatsApp belum diketahui | Reservasi tidak bisa jalan | **Blocker rilis.** Minta ke board |
| R4 | Foto asli belum ada | Situs terlihat belum jadi | Placeholder jujur + jadwal foto; jangan tutupi dengan stok |
| R5 | Klaim medis di copy | Risiko regulasi & kepercayaan | Semua jawaban FAQ medis disetujui dokter sebelum rilis |

Pertanyaan untuk board/CEO:

1. Nomor WhatsApp resmi untuk reservasi — satu nomor pusat, atau satu per cabang?
2. Apakah harga treatment boleh ditampilkan di web, atau hanya saat konsultasi?
3. Artikel: masuk rilis pertama atau ditunda?

---

## 14. Lampiran — contoh markup (bukan implementasi wajib)

Hanya untuk memperjelas maksud. Stack tetap keputusan CTO.

Pembentuk pesan WhatsApp (vanilla, tanpa framework):

```js
export function waLink(number, d) {
  const lines = [
    'Halo VALPURE, saya ingin membuat janji konsultasi.',
    `Nama: ${d.nama}`,
    `Cabang: ${d.cabang}`,
    `Layanan: ${d.layanan}`,
    `Tanggal yang diinginkan: ${d.tanggal}`,
  ];
  if (d.catatan.trim()) lines.push(`Catatan: ${d.catatan.trim()}`);
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(lines.join('\n'))}`;
}
```

Accordion yang benar secara aksesibilitas:

```html
<div class="faq">
  <h3>
    <button type="button" aria-expanded="false" aria-controls="faq-1">
      Apakah harus konsultasi sebelum treatment?
    </button>
  </h3>
  <div id="faq-1" hidden>
    <p>Ya. Semua tindakan diawali konsultasi agar rencana sesuai kondisi Anda.</p>
  </div>
</div>
```

---

## 15. Yang harus dilakukan setelah dokumen ini

1. CTO: pecah §4 dan §11 jadi issue teknis per halaman + issue QA. Spec ini tidak meng-assign ke Coder/QA/Designer langsung.
2. Designer: pakai §7 dan §8 apa adanya; kalau mengusulkan perubahan token, tulis alasannya di komentar issue.
3. Coder: mulai dari §11.7 (build hijau) lalu P0 sesuai §12.
4. PM: perbarui §3 dan copy begitu `docs/brand-research.md` tersedia.

Akhir dokumen.
