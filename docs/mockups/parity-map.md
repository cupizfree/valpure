# Peta paritas homepage — mockup board 881 × 1786

Sumber tunggal: `docs/mockups/mockup-homepage.png` (881 × 1786 px, PNG, 2.027.238 byte,
blob `513c0a0e` di HEAD `68294bb`). Semua angka di file ini hasil pengukuran piksel
langsung dari PNG itu, bukan pembacaan mata dan bukan salinan `mockup-spec.md`.
Kalau file ini berbeda dengan `mockup-spec.md`, file ini yang berlaku — `mockup-spec.md`
memang salah di peta section (lihat §11).

Dibuat: 23 Oktober 2026 · Designer (CUP-11) · acuan induk CUP-10.

---

## 0. Cara membaca angka di file ini

- Semua koordinat `y` dan `x` dalam **piksel PNG pada lebar 881**. Origin (0,0) = kiri-atas.
- Section ditulis sebagai interval setengah-terbuka `[y0, y1)`, jadi `[71, 457)` berarti
  baris 71 sampai 456, tinggi 386.
- `px` pada dokumen ini = **CSS px saat viewport 881**. Coder membangun di 881 dan
  angkanya dipakai apa adanya. Untuk desain 1440 px, kalikan dengan 1440/881 = **1,634**
  (contoh: H1 50,5 px → 82,5 px di 1440). Rasio ini turunan, bukan ukuran baru.
- Toleransi klaim: **±1 px** untuk tepi (antialias PNG mencampur dua warna di satu baris),
  **±0,5 px** untuk font-size hasil penyelesaian numerik.
- Yang **tidak terbaca** ditandai eksplisit dengan alasan dan pembacaan terdekat.
  Tidak ada placeholder kosong di file ini: setiap sel terisi angka atau penjelasan.

---

## 1. Metode ukur (bisa diulang persis)

### 1.1 Alat

| Alat | Berkas | Fungsi |
|---|---|---|
| Python 3.14 + PIL 12.3 + numpy | `scripts/measure-all.py` | ukur boks teks per baris, satu perintah untuk 44 region |
| Python 3.14 + PIL | `scripts/measure-parity.py` | alat satuan: `lines`, `glyphs`, `cols`, `rows`, `box`, `inkcolor`, `edges` |
| Chromium (Playwright 1.64) | `scripts/fit-text.mjs` | balik dari boks tinta → font-size + letter-spacing memakai font asli |
| Chromium (Playwright 1.64) | `scripts/font-metrics.mjs` + `scripts/font-ink.py` | kalibrasi rasio cap/x-height tiap keluarga |
| PIL | `scripts/build-parity-assets.py` | crop + kompres aset sesuai slot |

### 1.2 Kenapa bukan threshold biasa

Mockup ini punya foto di belakang teks (hero, band gelap, kartu). Threshold luminansi
polos akan ikut menangkap rambut, tanaman, dan bayangan sebagai "huruf". Karena itu
masker dihitung terhadap **estimasi latar lokal**, bukan terhadap satu warna global:

```
bg   = median filter 9×9 dari PNG (menghapus goresan tipis, menyisakan latar)
mask = (bg - lum) > k        # teks gelap di latar terang
mask = (lum - bg) > k        # teks terang di latar gelap (band skincare)
```

`k` per region ada di `REGIONS` (`scripts/measure-all.py`), berkisar 10–45. Nilai `k`
dipilih per region supaya hanya goresan huruf yang lolos; semua nilai tercatat di kode.

### 1.3 Langkah mengulang

```bash
# 1. ukur semua region teks (44 region, satu perintah)
python scripts/measure-all.py

# 2. ukur satu region saja
python scripts/measure-all.py hero_h1_l1

# 3. ukur boks tinta sembarang jendela
python scripts/measure-parity.py lines 250 300 80 375 --k 14
python scripts/measure-parity.py glyphs 100 150 80 350 --k 18
python scripts/measure-parity.py inkcolor 107 238 87 340 --k 26

# 4. kalibrasi font (sekali; hasil disimpan di docs/mockups/measure/)
node scripts/font-metrics.mjs
python scripts/font-ink.py

# 5. selesaikan font-size dari boks tinta
node scripts/fit-text.mjs '[{"text":"Confidence","family":"fraunces","weight":400,"cap":34}]'
```

### 1.4 Dari boks tinta ke font-size

Dua besaran dipakai, dan urutannya penting:

1. **cap height** (tinggi huruf kapital) → menentukan `font-size`. Huruf "C" pada
   `Confidence` tingginya 34 px. Dengan Fraunces, cap ratio = 0,700 (hasil kalibrasi
   `scripts/font-ink.py`), jadi `font-size = 34 / 0,700 = 48,6` — lalu diselesaikan
   numerik oleh `fit-text.mjs` dengan font yang benar-benar dimuat: **50,5 px**.
   Selisih muncul karena Fraunces Variable punya sumbu `opsz` yang mengubah tinggi
   kapital per ukuran; solver memakai glyph asli, bukan rasio linear.
2. **lebar tinta** → menentukan `letter-spacing`. Lebar baris utuh diukur, lalu
   `letter-spacing = (lebar_ukur - lebar_render) / (jumlah_huruf - 1)`. Kalau hasilnya
   di dalam ±0,15 px, dianggap 0 dan dilaporkan 0.

`line-height` diukur dari **selisih tepi-atas tinta antar baris** di paragraf yang sama.
Untuk teks satu baris, `line-height` tidak bisa diukur dan ditulis "satu baris".

### 1.5 Kalibrasi font (hasil, dipakai di seluruh dokumen)

`docs/mockups/measure/font-ratios.json`, diukur dari render 100 px:

| Keluarga | cap | x-height | digit | ascender | descender |
|---|---|---|---|---|---|
| Fraunces Variable | 0,700 | 0,470 | 0,720 | 0,750 | 0,710 |
| Inter Variable | 0,730 | 0,550 | 0,730 | 0,740 | 0,760 |
| Caveat Variable | 0,780 | 0,330 | 0,570 | 0,470 | 0,590 |

Ketiga keluarga sudah terpasang di repo (`@fontsource-variable/*`), jadi tidak ada
font baru yang perlu diunduh.

### 1.6 Batas ketelitian — dinyatakan terbuka

- Teks di bawah 8 px (eyebrow, label kartu, legal) hanya 6–8 px tingginya di PNG.
  Satu baris antialias menggeser hasil ±0,5 px, artinya font-size ±0,7 px. Untuk
  elemen ini angka ditulis dalam 0,5 px dan **warna diambil dari median 25 piksel
  tergelap**, bukan dari satu piksel.
- Di section band gelap, latar foto (daun, batu) bertabrakan dengan teks terang.
  Region `band_*` memakai `k` 30–45 dan jendela `x` dipersempit ke 30–470 supaya
  produk tidak ikut terhitung. Baris 3 paragraf band menyentuh area produk di
  x>380 sehingga lebar terukurnya **tidak dipakai**; yang dipakai baris 1–2.
- Lebar kartu treatment di mockup **tidak seragam** (154–160 px) dan kartu klinik
  190–200 px. Itu artefak mockup, bukan niat desain — lihat §11.2.
- Rasio kontras dihitung dengan rumus WCAG 2.1 dari hex hasil sampling.

---

## 2. Grid global

| Properti | Nilai terukur | Bukti |
|---|---|---|
| Lebar halaman | 881 px | IHDR PNG |
| Padding kiri/kanan section teks | **41 px** | tepi kiri teks treatments/clinics/testi/footer/band = x 41 |
| Lebar konten | **799 px** (41 → 840) | 881 − 2×41 |
| Padding hero | **86 px** kiri (teks), foto full-bleed | eyebrow & H1 mulai x 86–87 |
| Padding about | teks mulai **x 432**; foto mulai x 0 | `about_h2` x0 = 432 |
| Tinggi total | 1786 px | IHDR |

Section (interval setengah-terbuka, tinggi, warna latar hasil sampling):

| # | Section | y | Tinggi | Latar |
|---|---|---|---|---|
| 1 | Header | [0, 71) | 71 | transparan di atas foto hero (`#E9E0DA` di x=200) |
| 2 | Hero | [71, 457) | 386 | foto full-bleed |
| 3 | About | [457, 661) | 204 | foto kiri + `#FBF8F6` |
| 4 | Treatments | [661, 961) | 300 | `#FBF8F6` |
| 5 | Skincare band | [961, 1197) | 236 | `#1B130B` (foto gelap) |
| 6 | Clinics | [1197, 1411) | 214 | `#FBF8F6` |
| 7 | Testimonials | [1411, 1579) | 168 | `#F5F1EE` |
| 8 | CTA | [1579, 1642) | 63 | `#ECDFD8` |
| 9 | Footer | [1642, 1786) | 144 | `#F5F1EE` |

Jumlah tinggi: 71 + 386 + 204 + 300 + 236 + 214 + 168 + 63 + 144 = **1786** ✓

### 2.1 Warna (disampel, bukan dikira)

| Token | Hex | Diukur dari | Kontras pada latarnya |
|---|---|---|---|
| `paper` | `#FBF8F6` | latar treatments/clinics | — |
| `paper-2` | `#F5F1EE` | latar testimonials/footer | — |
| `band` | `#1B130B` | band skincare (modal warna 79% baris) | — |
| `cta` | `#ECDFD8` | band CTA | — |
| `ink` (heading) | `#0B0B0C` | H1, semua H2 (core 0–4) | 18,9:1 di `paper` |
| `ink-body` | `#716A65` | paragraf hero/about | 5,03:1 di `paper` |
| `ink-body-dark-band` | `#C4BFB8` | paragraf band | 10,04:1 di `#1B130B` |
| `ink-muted` | `#ADAAAA` | deskripsi kartu treatment | **2,25:1** ⚠ §11.1 |
| `ink-legal` | `#989492` | bar legal footer | **2,89:1** ⚠ §11.1 |
| `tan-ink` | `#674D33` | eyebrow treatments | 7,39:1 |
| `tan-ink-2` | `#6B4E33` | eyebrow clinics | 7,19:1 |
| `tan-ink-3` | `#906C4B` | eyebrow hero | 4,48:1 |
| `tan-soft` | `#D6BCA6` | eyebrow about | **1,71:1** ⚠ §11.1 |
| `tan-soft-2` | `#CCB198` | eyebrow testimonials | **1,81:1** ⚠ §11.1 |
| `tan-band` | `#B69A75` | eyebrow band | 7,0:1 di `#1B130B` |
| `espresso` (pill) | `#7B5732` | isi pill Book Appointment | — |
| `on-espresso` | `#EEE4D4` | label di dalam pill gelap | 5,13:1 |
| `sand-pill` | `#D5AE87` | isi pill "Lihat Semua Produk" | — |
| `on-sand` | `#4F3A2B` | label di dalam pill pasir | 5,19:1 |
| `star` | `#F0B85B` | 5 bintang testimoni | dekoratif |
| `card` | `#FDFCFB` | badan kartu (lebih netral dari `paper`) | — |
| `line` | `#E5DBD4` | garis pemisah footer y 1760 | — |

Catatan penting: heading di mockup **hitam netral** (`#000000`–`#0B0B0C`), bukan
cokelat `#392A1E` seperti token `--ink` sekarang. Ini penyimpangan nyata, lihat §11.3.

### 2.2 Skala tipografi (semua angka pada 881 px)

| Peran | Keluarga | Size | Line-height | Weight | Letter-spacing | Warna |
|---|---|---|---|---|---|---|
| H1 hero | Fraunces | 50,5 | 48 | 400 | 0 | `#0B0B0C` |
| H2 about | Fraunces | 24,5 | 29 | 400 | 0 | `#010101` |
| H2 treatments | Fraunces | 26,5 | 24 | 400 | 0 | `#0B0B0C` |
| H2 band | Fraunces | 27,5 | 29 | 400 | 0 | `#FFFFFF` |
| H2 clinics | Fraunces | 23,5 | 25 | 400 | 0 | `#0B0B0C` |
| H2 testimonials | Fraunces | 28,5 | 29 | 400 | 0 | `#0B0B0C` |
| H2 CTA | Fraunces | 26,5 | satu baris | 400 | 0 | `#0D0909` |
| Eyebrow (semua) | Inter | 7,5–8,5 | satu baris | 500 | +1,0 … +3,4 | lihat §2.1 |
| Body paragraf | Inter | 9,5–10,8 | 13–14 | 400 | 0 | `#716A65` |
| Nav | Inter | 8,5 | satu baris | 400 | 0 | `#464340` |
| Label pill | Inter | 8,8–9,0 | satu baris | 500 | 0 | lihat §2.1 |
| Judul kartu | Inter | 10,5 | 13 | 600 | 0 | `#19171A` |
| Deskripsi kartu | Inter | 7,5 | 9,5 | 400 | 0 | `#ADAAAA` ⚠ |
| Nama cabang | Inter | 13,5 | satu baris | 600 | 0 | `#151413` |
| Alamat cabang | Inter | 7,5 | 9,5 | 400 | 0 | `#928F8E` ⚠ |
| Nama testimoni | Inter | 8,5 | satu baris | 400 | 0 | `#8C847B` ⚠ |
| Legal footer | Inter | 7,5 | satu baris | 400 | 0 | `#989492` ⚠ |

Angka 7,5 px memang kecil — di 1440 setara 12,3 px, wajar. Jangan "dibulatkan ke atas"
saat implementasi; itu yang membuat proporsi melenceng.

---

## 3. Section 1 — Header `[0, 71)` · tinggi 71

### 3.1 Kotak layout
- Satu baris, tanpa border bawah. Latar transparan di atas foto hero (foto mulai y 71,
  jadi header benar-benar menumpang di atas foto yang mulai di bawahnya — tidak ada
  blok warna solid; pixel x=200 y=0..70 bernilai `#E9E0DA` karena itu bagian foto).
- Logo kiri x **50–135** (86 px), vertikal y 3–52. Logo terdiri dari mahkota (y 3–13),
  wordmark "VAL" (y 15–36), "BEAUTY & SLIMMING" (y 41–46), "YOUR LUXURIOUS BEAUTY" (y 50–52).
- Nav mulai x **168**, item terakhir "Contact" berakhir x **588**.
- Grup ikon kanan x **622–708**, pill x **736–849**.
- Jarak antar item nav (tepi kiri): 168, 213, 258, 335, 428, 504, 555 → pitch tidak
  seragam karena lebar teks berbeda; gap antar item **≈ 9–11 px**.

### 3.2 Teks verbatim (urut kiri→kanan, huruf persis)
```
VAL
BEAUTY & SLIMMING
YOUR LUXURIOUS BEAUTY
Home
About
Treatments ⌄
VALPURE Skincare
Our Clinics ⌄
Articles
Contact
ID ⌄
Book Appointment →
```
- `⌄` = chevron ke bawah, 13 × 4–5 px, ada setelah "Treatments" dan "Our Clinics",
  serta setelah "ID".
- "ID" = pemilih bahasa (globe 10×11 px di x 675–685, teks "ID" x 692–708).

### 3.3 Kotak layout detail
| Elemen | x0 | x1 | lebar | y0 | y1 | tinggi |
|---|---|---|---|---|---|---|
| Mahkota logo | 85 | 96 | 12 | 3 | 13 | 11 |
| Wordmark VAL | 66 | 123 | 58 | 15 | 36 | 22 |
| "BEAUTY & SLIMMING" | 50 | 135 | 86 | 41 | 46 | 6 |
| "YOUR LUXURIOUS BEAUTY" | 62 | 122 | 61 | 50 | 52 | 3 |
| Nav (semua item) | 168 | 588 | 421 | 25 | 31 | 7 |
| Ikon search | 623 | 632 | 9 | 23 | 31 | 9 |
| Ikon akun | 649 | 653 | 4 | 25 | 31 | 7 |
| Globe + ID | 675 | 708 | 34 | 23 | 34 | 11 |
| Pill | 736 | 849 | 114 | 15 | 39 | 25 |

Pill: radius penuh (25/2 = 12,5 px), isi `#7B5732`, teks label `#EEE4D4` x 748–820
(73 px), baseline tengah y 27. Panah kanan di dalam pill: x 831–838 (bentuk 13 × 8).

### 3.4 Tipografi
| Elemen | Keluarga | Size | Line-height | Weight | LS | Warna |
|---|---|---|---|---|---|---|
| Nav item | Inter | 8,5 | satu baris | 400 | 0 | `#464340` |
| "ID" | Inter | 8,5 | satu baris | 400 | 0 | `#464340` |
| Label pill | Inter | 8,8 | satu baris | 500 | 0 | `#EEE4D4` |
| Wordmark VAL | Fraunces | 22 (cap 22 → 31,4; lihat catatan) | satu baris | 400 | +1,2 | `#2B1D12` |
| "BEAUTY & SLIMMING" | Inter | 6 | satu baris | 500 | +1,9 | `#2B1D12` |
| "YOUR LUXURIOUS BEAUTY" | Inter | 3 | satu baris | 400 | +1,0 | `#2B1D12` |

Catatan wordmark: "VAL" adalah **logotype**, bukan teks biasa — tinggi 22 px pada
x 66–123 (58 px lebar) tidak konsisten dengan Fraunces pada ukuran apa pun
(58 px lebar → 26 px cap, bukan 22). Pakai gambar/SVG logo; angka di atas hanya
untuk cadangan teks. Ukuran "YOUR LUXURIOUS BEAUTY" 3 px **di bawah batas baca**;
di build cukup 5 px atau sembunyikan dari pembaca layar (`aria-hidden`) karena itu
bagian dari logo.

### 3.5 Slot gambar
Tidak ada slot foto. Logo = aset vektor (`crop-logo.png` sudah ada sebagai rujukan
potongan). Tidak ada file baru di `public/img/parity/`.

### 3.6 Ikon
| Ikon | Bentuk/gaya | Ukuran | Posisi |
|---|---|---|---|
| Search | magnifier garis 1,5 px, bulat | 9 × 9 | x 623–632, y 23–31 |
| Akun | kepala + bahu, garis | 4 × 7 (terbaca sebagian) | x 649–653 |
| Globe | lingkaran + 2 meridian | 10 × 11 | x 675–685 |
| Chevron bawah ×3 | garis 1,5 px, sudut 45° | 13 × 4–5 | setelah Treatments, Our Clinics, ID |
| Panah kanan (pill) | garis 1,5 px + kepala | 13 × 8 | x 831–838 |

---

## 4. Section 2 — Hero `[71, 457)` · tinggi 386

### 4.1 Kotak layout
- Foto **full-bleed** 881 × 386 (y 71–456). Tidak ada sudut membulat.
- Kolom teks kiri mulai x **86**, lebar maksimum paragraf **289 px** (x 86–375).
- H1 tiga baris, lebar maksimum baris 252 px (x 88–340).
- Blok script "Healthy Confident More You" di kanan, x 722–837, y 190–312.
- Strip 4 fitur di dasar hero: ikon y 374–396, label y 407–428.

### 4.2 Teks verbatim
```
YOUR LUXURIOUS BEAUTY
Confidence
Looks Good
On You
Wujudkan versi terbaik dirimu bersama VAL Beauty & Slimming
dengan perawatan profesional, teknologi modern, dan solusi
kecantikan yang dipersonalisasi.
Book Appointment →
Explore Treatments
Healthy
Confident
More You
Profesional
& Berpengalaman
Teknologi
Modern
Treatment Aman
& Terpercaya
Hasil Nyata
dan Personal
```
Baris H1 dipisah manual (bukan hasil wrap otomatis): "Confidence" / "Looks Good" / "On You".
Paragraf dipisah manual juga; jangan biarkan browser memutus sendiri kalau ingin paritas.

### 4.3 Kotak layout detail
| Elemen | x0 | x1 | y0 | y1 | catatan |
|---|---|---|---|---|---|
| Eyebrow | 86 | 266 | 87 | 93 | 181 px lebar, 19 huruf |
| H1 baris 1 | 87 | 319 | 108 | 143 | lebar 233 |
| H1 baris 2 | 88 | 339 | 154 | 190 | lebar 252 |
| H1 baris 3 | 87 | 238 | 205 | 237 | lebar 152 |
| Paragraf baris 1 | 86 | 374 | 257 | 267 | 289 |
| Paragraf baris 2 | 86 | 370 | 271 | 281 | 285 |
| Paragraf baris 3 | 86 | 239 | 286 | 296 | 154 |
| Pill primer | 88 | 220 | 317 | 346 | 133 × 30, radius 15 |
| "Explore Treatments" | 244 | 328 | 328 | 336 | 85 px |
| Lingkaran play | 336 | 356 | 321 | 341 | 21 × 21, border 1 px |
| Script blok | 722 | 837 | 190 | 312 | 3 baris |
| Ikon strip 1 | 91 | 111 | 374 | 396 | 21 × 22 |
| Ikon strip 2 | 188 | 207 | 374 | 396 | 19 × 22 |
| Ikon strip 3 | 282 | 303 | 374 | 396 | 21 × 22 |
| Ikon strip 4 | 382 | 402 | 374 | 396 | 20 × 22 |
| Label strip baris 1 | 64 | 418 | 407 | 416 | per kolom, rata tengah |
| Label strip baris 2 | 64 | 418 | 419 | 428 | per kolom, rata tengah |

Jarak vertikal: eyebrow → H1 = 15 px (93 → 108); H1 → paragraf = 20 px (237 → 257);
paragraf → tombol = 21 px (296 → 317); tombol → ikon strip = 28 px (346 → 374).
Ikon strip berjarak **97 px** antar pusat (100,5 / 197,5 / 292,5 / 391,5); label
rata tengah di bawah tiap ikon, lebar kolom ±78 px, 2 baris.

### 4.4 Tipografi
| Elemen | Keluarga | Size | Line-height | Weight | LS | Warna |
|---|---|---|---|---|---|---|
| Eyebrow | Inter | 8,5 | satu baris | 500 | +3,36 | `#906C4B` |
| H1 | Fraunces | 50,5 | 48 | 400 | 0 | `#0B0B0C` |
| Paragraf | Inter | 10,5 | 14 | 400 | +0,27 | `#716A65` |
| Label pill | Inter | 9,0 | satu baris | 500 | 0 | `#EEE4D4` |
| "Explore Treatments" | Inter | 10,5 | satu baris | 500 | 0 | `#2B1D12` |
| Script | Caveat | 34 | 30 | 400 | 0 | `#825E3C` |
| Label strip | Inter | 8,0 | 12 | 400 | 0 | `#504C49` |

H1 line-height 48 px untuk font 50,5 px = **0,95**. Itu rapat dan disengaja; kalau
dinaikkan ke 1,1 seluruh hero bergeser 17 px dan section berikutnya meleset.

### 4.5 Slot gambar
| Berkas | Slot di mockup | Subjek | Komposisi | Rasio | Titik fokus |
|---|---|---|---|---|---|
| `public/img/parity/hero-portrait.jpg` | 881 × 386, y 71–456, full-bleed | perempuan Asia, rambut panjang dua warna (hitam→blonde), kemeja putih, tangan menyentuh dagu, menoleh ke kiri bawah | setengah badan, ruang kosong besar di kiri untuk teks | **2,283** (881/386) | wajah di **x 0,70**, **y 0,42** dari slot |

Arah hadap: menghadap ke **kiri-bawah** (ke arah teks) — ini yang membuat komposisi
mockup seimbang; foto dengan model menghadap kanan akan terasa "keluar halaman".
Latar: dinding krem polos `#E8D3C1` dengan gradasi lembut, tanpa properti.
Penting: 72% area slot kiri harus **kosong** (tidak ada wajah/objek) karena H1 dan
paragraf menempati x 86–375. Berkas yang dipakai sudah di-crop dengan jangkar wajah
di 0,70/0,42 (lihat `scripts/build-parity-assets.py`, entri `hero-portrait`).

### 4.6 Ikon
| Ikon | Bentuk/gaya | Ukuran | Posisi |
|---|---|---|---|
| Panah kanan (pill) | garis 1,5 px | 13 × 8 | dalam pill, x 199–206 |
| Play (lingkaran) | segitiga isi + cincin 1 px | 21 × 21 (segitiga 7 × 9) | x 336–356, y 321–341 |
| Fitur 1 — orang | kepala + bahu, garis 1,3 px, sudut bulat | 21 × 22 | x 91–111 |
| Fitur 2 — bunga/kelopak | 6 kelopak simetris, garis | 19 × 22 | x 188–207 |
| Fitur 3 — perisai + centang | outline shield + check | 21 × 22 | x 282–303 |
| Fitur 4 — hexagon + centang | outline heksagon + check | 20 × 22 | x 382–402 |

Keempat ikon **berbeda satu sama lain** (bukan satu path dipakai 4×). Warna garis
`#5A4334`, stroke 1,3 px, `stroke-linecap: round`.

---

## 5. Section 3 — About `[457, 661)` · tinggi 204

### 5.1 Kotak layout
- Dua kolom: foto **x 0–397** (397 × 204, full-bleed ke tepi kiri), teks **x 432–863**.
- Grid statistik 2×2 di kanan teks, x **721–863**, dua baris (y 504–536, y 571–606).
- Jarak foto → teks = 35 px (397 → 432).
- Overlay tombol play + "Watch Our Story" di dalam foto, kiri-bawah.

### 5.2 Teks verbatim
```
Watch Our Story
ABOUT US
More Than a Beauty Clinic
A Trusted Beauty Partner
VAL Beauty & Slimming hadir untuk memberikan pengalaman
kecantikan yang aman, nyaman, dan hasil yang nyata dengan
didukung oleh tenaga ahli profesional, teknologi terkini, dan
standar pelayanan terbaik.
Tentang Kami →
5
Cabang di Indonesia
10K+
Pelanggan Puas
50+
Jenis Treatment
4.9/5
Rating Pelanggan
```
Perhatikan: baris kedua H2 adalah "**A** Trusted Beauty Partner" (bukan "Trusted
Beauty Partner" saja) — huruf "A" ikut di baris kedua.

Nilai statistik `5` mengikuti keputusan PM CUP-19 (PNG memuat angka berbeda); lihat §11.5.

### 5.3 Kotak layout detail
| Elemen | x0 | x1 | y0 | y1 | catatan |
|---|---|---|---|---|---|
| Eyebrow | 432 | 483 | 481 | 486 | 52 px |
| H2 baris 1 | 433 | 687 | 503 | 525 | 255 px |
| H2 baris 2 | 433 | 676 | 532 | 553 | 244 px |
| Paragraf baris 1 | 432 | 678 | 567 | 574 | 247 px |
| Paragraf baris 2 | 432 | 683 | 580 | 587 | 252 px |
| Paragraf baris 3 | 432 | 670 | 593 | 599 | 239 px |
| Paragraf baris 4 | 433 | 539 | 605 | 610 | 107 px |
| Link "Tentang Kami →" | 432 | 505 | 628 | 637 | 74 px teks + panah |
| Stat 1 angka "5" | 745 | 763 | 504 | 514 | cap 11 |
| Stat 1 label | 749 | 841 | 520 | 526 | 92 px |
| Stat 2 angka "10K+" | 819 | 851 | 504 | 514 | 32 px |
| Stat 2 label | 827 | 841 | 521 | 526 | — |
| Stat 3 angka "50+" | 750 | 773 | 550 | 562 | — |
| Stat 3 label | 721 | 799 | 566 | 572 | — |
| Stat 4 angka "4.9/5" | 817 | 853 | 571 | 585 | — |
| Stat 4 label | 808 | 860 | 590 | 600 | — |
| Overlay play | 30 | 64 | 625 | 645 | lihat §5.6 |

Jarak: eyebrow → H2 = 17 px; H2 → paragraf = 14 px; paragraf → link = 18 px.
Statistik: kolom kiri pusat x ≈ 780, kolom kanan pusat x ≈ 836; baris 1 dasar y 526,
baris 2 dasar y 606; pemisah vertikal tipis 1 px di x ≈ 700 dan garis horizontal
tipis di y ≈ 560 (keduanya `#E7DCD2`, terlihat samar — **di bawah ambang ukur**,
nilainya perkiraan visual dan ditandai demikian).

### 5.4 Tipografi
| Elemen | Keluarga | Size | Line-height | Weight | LS | Warna |
|---|---|---|---|---|---|---|
| Eyebrow | Inter | 7,5 | satu baris | 500 | +1,84 | `#D6BCA6` ⚠ |
| H2 | Fraunces | 24,5 | 29 | 400 | −0,47 | `#010101` |
| Paragraf | Inter | 10,2 | 13 | 400 | 0 | `#6F6D6A` |
| Link | Inter | 12,97 → **13** | satu baris | 500 | 0 | `#2B1D12` |
| Angka statistik | Inter | 15,5 | satu baris | 600 | +1,25 | `#1B181B` |
| Label statistik | Inter | 7,5 | satu baris | 400 | +1,65 | `#7A736D` |

Catatan: angka statistik tidak seragam ukurannya di mockup — "5" cap 11 px (size 15,5),
"10K+" cap 11 px (size 15,5), "50+" cap 9 px (size 12,6), "4.9/5" cap 15 px (size 20,5).
Itu artefak, bukan hierarki. **Pakai satu ukuran 15,5 px untuk keempatnya** (§11.2).

### 5.5 Slot gambar
| Berkas | Slot | Subjek | Komposisi | Rasio | Fokus |
|---|---|---|---|---|---|
| `public/img/parity/about-clinic-lobby.jpg` | 397 × 204, x 0–397 | lobi klinik: meja resepsionis kayu, kursi rotan, tanaman, lampu gantung hangat | interior luas, simetris, garis horizontal meja di sepertiga bawah | **1,946** | tengah, sedikit ke atas (y 0,50) |

Tidak ada wajah manusia. Nada hangat krem–cokelat harus mendekati `#C9A77F` supaya
menyatu dengan foto hero di atasnya (kedua section bersebelahan).

### 5.6 Ikon
| Ikon | Bentuk/gaya | Ukuran | Posisi |
|---|---|---|---|
| Play overlay | lingkaran putih penuh 24 px + segitiga gelap | 24 × 24 | x 30–54, y 625–649 |
| Label "Watch Our Story" | pill putih semi-transparan, radius penuh, teks 8 px | 84 × 20 | x 58–142, y 625–645 |
| Panah link | garis + kepala | 13 × 8 | setelah "Tentang Kami", x 492–505 |

---

## 6. Section 4 — Treatments `[661, 961)` · tinggi 300

### 6.1 Kotak layout
- Kepala section dua kolom: kiri H2 (x 41–303), kanan paragraf + link (x 565–846).
- Grid 5 kartu sejajar, satu baris, **tidak** wrap. Kartu y 758–936 (178 px).
- Kartu: gambar 107 px di atas, badan teks 70 px di bawah.

### 6.2 Teks verbatim
```
OUR TREATMENTS
Solusi Kecantikan Lengkap
untuk Setiap Kebutuhanmu
Mulai dari perawatan wajah, tubuh, hingga prosedur estetika modern,
semua dirancang secara personal sesuai kondisi dan tujuan kecantikanmu.
Lihat Semua Treatment →
Facial &
Skin Treatment
Kulit lebih bersih, sehat, dan glowing.
Body Slimming
& Contouring
Bentuk tubuh ideal dengan teknologi modern.
Laser Hair
Removal
Kulit lebih halus dan bebas bulu.
Eyelash &
Beauty Enhancement
Tampilan lebih percaya diri setiap hari.
Permanent
Make Up
Kecantikan natural yang tahan lama.
```
PNG memakai huruf k kecil di tengah judul ("Setiap kebutuhanmu"). Dikoreksi menjadi
"Setiap Kebutuhanmu" (K besar) sesuai keputusan PM CUP-19 (§11.5).

### 6.3 Kotak layout detail
| Elemen | x0 | x1 | y0 | y1 | catatan |
|---|---|---|---|---|---|
| Eyebrow | 41 | 129 | 680 | 686 | 89 px |
| H2 baris 1 | 42 | 302 | 697 | 719 | 261 px |
| H2 baris 2 | 42 | 302 | 721 | 743 | 261 px |
| Paragraf kanan baris 1 | 560 | 826 | 697 | 705 | 267 px |
| Paragraf kanan baris 2 | 560 | 841 | 710 | 718 | 282 px |
| Link kanan | 565 | 777 | 758 | 769 | 213 px termasuk panah |
| Kartu 1 gambar | 30 | 183 | 758 | 865 | 154 × 107 |
| Kartu 1 badan | 30 | 183 | 866 | 936 | 154 × 70 |
| Kartu 1 judul baris 1 | 41 | 77 | 878 | 885 | 37 px |
| Kartu 1 judul baris 2 | 41 | 111 | 891 | 898 | 71 px |
| Kartu 1 deskripsi | 41 | 149 | 908 | 915 | 109 px |
| Kartu 1 tombol panah | 151 | 172 | 879 | 900 | 22 × 22 |

Posisi 5 kartu (tepi kiri gambar): **30, 194, 361, 530, 695**; lebar 154–158;
gap 10–13. Pakai **5 kolom sama lebar 154 px, gap 12 px** (total 5×154 + 4×12 = 818,
mulai x 30 → berakhir 848; mockup berakhir 854, selisih 6 px dari pembulatan tepi).
Kartu: radius 10 px, latar `#FDFCFB`, tanpa border, tanpa shadow keras (ada shadow
sangat lembut 8 px di bawah — cukup `box-shadow: 0 2px 8px rgba(57,42,30,.06)`).
Gambar menempel ke tepi atas dan samping kartu (radius atas 10 px), tanpa padding.

Jarak: eyebrow → H2 = 11 px; H2 → kartu = 15 px (743 → 758);
judul → deskripsi = 10 px (898 → 908).

### 6.4 Tipografi
| Elemen | Keluarga | Size | Line-height | Weight | LS | Warna |
|---|---|---|---|---|---|---|
| Eyebrow | Inter | 7,5 | satu baris | 500 | +1,67 | `#674D33` |
| H2 | Fraunces | 26,5 | 24 | 400 | 0 | `#0B0B0C` |
| Paragraf kanan | Inter | 9,6 | 13 | 400 | 0 | `#7C7A79` |
| Link | Inter | 12,93 → **13** | satu baris | 500 | 0 | `#2B1D12` |
| Judul kartu | Inter | 10,5 | 13 | 600 | 0 | `#19171A` |
| Deskripsi kartu | Inter | 7,5 | 9,5 | 400 | 0 | `#ADAAAA` ⚠ |

H2 line-height 24 px untuk 26,5 px = **0,91**. Dua baris nyaris menempel (jarak tinta
antar baris 2 px). Ini yang paling rawan "diperbaiki" tanpa sengaja oleh Coder —
kalau diubah ke 1,2, kepala section jadi 8 px lebih tinggi dan seluruh kartu turun.

### 6.5 Slot gambar
Semua 157 × 107 (rasio **1,467**), objek mengisi penuh, tanpa padding, radius atas 10 px.

| Berkas | Subjek | Komposisi | Fokus |
|---|---|---|---|
| `treatment-facial.jpg` | wajah perempuan berbaring, mata tertutup, tangan ber-sarung tangan putih memegang alat di dagu | close-up wajah mengisi 70% frame, miring 15° | wajah tengah (0,50 / 0,42) |
| `treatment-slimming.jpg` | punggung perempuan berbaring, dua tangan memijat, handuk putih | dari atas, punggung memenuhi frame | tengah (0,50 / 0,45) |
| `treatment-laser.jpg` | tangan memegang alat laser ke kulit berkrim, handuk putih | diagonal alat dari kanan-atas | alat + kulit (0,55 / 0,45) |
| `treatment-eyelash.jpg` | close-up mata tertutup, pinset di bulu mata, sarung tangan hitam | mata memenuhi 60% frame, diagonal | mata (0,50 / 0,42) |
| `treatment-pmu.jpg` | close-up bibir pink dengan alat PMU menyentuh sudut bibir | bibir memenuhi 55% frame | bibir (0,50 / 0,50) |

Arah hadap: kartu 1 menghadap kanan, kartu 2 netral (atas), kartu 3 diagonal, kartu 4
menghadap kiri, kartu 5 frontal. Variasi ini disengaja di mockup supaya baris tidak monoton.

### 6.6 Ikon
| Ikon | Bentuk/gaya | Ukuran | Posisi |
|---|---|---|---|
| Tombol panah kartu ×5 | lingkaran isi `#E0CCB9`, panah garis 1,5 px `#6B4E33` | 22 × 22, radius 11 | x 151–172 (kartu 1), y 879–900 |
| Panah link | garis + kepala | 13 × 8 | di ujung "Lihat Semua Treatment" |

---

## 7. Section 5 — Skincare band `[961, 1197)` · tinggi 236

### 7.1 Kotak layout
- Band gelap full-bleed 881 × 236, latar `#1B130B` dengan foto dedaunan/produk.
- Teks kiri x **41–470**; produk mengisi x **380–740**; rail badge kanan x **740–846**.
- Empat badge vertikal, tiap badge = cincin 32 px + 2 baris teks.

### 7.2 Teks verbatim
```
VALPURE SKINCARE
Science-Backed Skincare
for Healthier, Glowing Skin
VALPURE menghadirkan rangkaian skincare dengan formula
aman, lembut, dan efektif untuk berbagai jenis kulit. Dirancang
untuk merawat kulitmu setiap hari, di setiap langkah.
Lihat Semua Produk →
BPOM
Tersertifikasi
Halal
Terjamin
Dermatologically
Tested
Aman untuk
Semua Jenis Kulit
```
⚠ **Halal** — PNG memuat salah eja pada kata sertifikasi ini. Keputusan PM (CUP-19):
tulis "Halal". Aturan "PNG menang" berlaku untuk paritas visual, bukan mempertahankan
salah eja. Lihat §11.5.

### 7.3 Kotak layout detail
| Elemen | x0 | x1 | y0 | y1 | catatan |
|---|---|---|---|---|---|
| Eyebrow | 41 | 170 | 993 | 1000 | 129 px |
| H2 baris 1 | 42 | 469 | 1015 | 1033 | 428 px (sampai x 469 = lebar penuh kolom) |
| H2 baris 2 | 42 | 458 | 1045 | 1066 | 414 px |
| Paragraf baris 1 | 41 | 434 | 1082 | 1091 | 394 px |
| Paragraf baris 2 | 41 | 314 | 1095 | 1105 | 274 px |
| Paragraf baris 3 | 41 | 384 | 1108 | 1119 | 344 px (lebar tidak dipakai, lihat §1.6) |
| Pill | 43 | 183 | 1139 | 1166 | 141 × 29, radius 14,5 |
| Label pill | 61 | 169 | 1149 | 1156 | 109 px |
| Cincin badge 1 | 740 | 772 | 993 | 1021 | 32 × 32 (terbaca 28, tepi atas terpotong) |
| Cincin badge 2 | 740 | 772 | 1037 | 1069 | 33 × 33 |
| Cincin badge 3 | 740 | 772 | 1081 | 1113 | 33 × 33 |
| Cincin badge 4 | 740 | 772 | 1127 | 1159 | 33 × 33 |
| Teks badge | 785 | 846 | 995–1152 | — | 2 baris per badge |

Pitch badge vertikal **44 px** (993 → 1037 → 1081 → 1127). Cincin: border 1 px
`#B69A75`, isi transparan, ikon di tengah 16 px. Teks badge mulai x 785 (jarak 13 px
dari cincin).

Jarak: eyebrow → H2 = 15 px; H2 → paragraf = 16 px; paragraf → pill = 20 px.

### 7.4 Tipografi
| Elemen | Keluarga | Size | Line-height | Weight | LS | Warna |
|---|---|---|---|---|---|---|
| Eyebrow | Inter | 7,5 | satu baris | 500 | +3,31 | `#B69A75` |
| H2 | Fraunces | 27,5 | 29 | 400 | −0,86 | `#FFFFFF` |
| Paragraf | Inter | 10,7 | 14 | 400 | 0 | `#C4BFB8` |
| Label pill | Inter | 9,0 | satu baris | 500 | 0 | `#4F3A2B` |
| Baris 1 badge | Inter | 7,5 | 10 | 500 | 0 | `#EDE6DC` |
| Baris 2 badge | Inter | 7,5 | 10 | 400 | 0 | `#D8CFC4` |

### 7.5 Slot gambar
| Berkas | Slot | Subjek | Komposisi | Rasio | Fokus |
|---|---|---|---|---|---|
| `public/img/parity/skincare-still-life.jpg` | 881 × 236 full-bleed | still life: 4 botol skincare di atas alas batu dengan dedaunan, latar gelap cokelat | produk di tengah-kanan (x 0,45–0,85), dedaunan mengisi kiri-bawah, cahaya dari kiri-atas | **3,733** | produk di (0,55 / 0,45) |

Penting: **sisi kiri harus gelap dan lapang** (x 0–0,42) karena teks putih menempati
area itu; foto terang di kiri akan menghapus kontras teks. Foto yang dipakai sudah
di-crop dengan fokus 0,55/0,45.

### 7.6 Ikon
| Ikon | Bentuk/gaya | Ukuran | Posisi |
|---|---|---|---|
| Badge 1 — BPOM | siluet gedung/kapsul di dalam lingkaran, garis 1 px | 16 × 16 di cincin 32 | x 748–764, y 1001–1017 |
| Badge 2 — Halal | siluet masjid/kubah, garis | 16 × 16 | y 1045–1061 |
| Badge 3 — Dermatologically Tested | kepala + centang, garis | 16 × 16 | y 1089–1105 |
| Badge 4 — Aman untuk Semua Kulit | wajah + centang, garis | 16 × 16 | y 1135–1151 |
| Panah kanan (pill) | garis + kepala | 13 × 8 | x 168–181, y 1150–1158 |

Warna semua ikon & cincin: `#B69A75` (stroke 1 px).

---

## 8. Section 6 — Clinics `[1197, 1411)` · tinggi 214

### 8.1 Kotak layout
- Kepala: eyebrow + H2 dua baris di kiri (x 41–332), tombol kanan (x 722–842).
- Grid 4 kartu sejajar, y 1283–1387. Chevron carousel di luar kartu terakhir.
- Kartu: gambar 64 px di atas, badan 40 px di bawah.

### 8.2 Teks verbatim
```
OUR CLINICS
Temukan Klinik VAL Terdekat
di Kotamu
Lihat Semua Cabang →
Purwokerto
Jl. Di Panjaitan No. 167,
Purwokerto, Jawa Tengah
Banyumas
Banyumas, Jawa Tengah
Karawang
Karawang, Jawa Barat
Solo
Surakarta, Jawa Tengah
```

### 8.3 Kotak layout detail
| Elemen | x0 | x1 | y0 | y1 | catatan |
|---|---|---|---|---|---|
| Eyebrow | 41 | 107 | 1215 | 1222 | 66 px |
| H2 baris 1 | 42 | 330 | 1233 | 1249 | 289 px |
| H2 baris 2 | 42 | 140 | 1257 | 1274 | 99 px |
| Tombol | 722 | 842 | 1224 | 1249 | 121 × 26, radius 13 |
| Kartu 1 gambar | 41 | 231 | 1283 | 1347 | 191 × 64 |
| Kartu 1 badan | 41 | 231 | 1348 | 1387 | 191 × 40 |
| Kartu 1 nama | 53 | 106 | 1352 | 1362 | 54 px |
| Kartu 1 alamat baris 1 | 53 | 133 | 1364 | 1372 | 79 px |
| Kartu 1 alamat baris 2 | 53 | 150 | 1377 | 1385 | 97 px |
| Tombol panah kartu 1 | 189 | 230 | 1315 | 1364 | lingkaran 40 px |
| Chevron kanan | 858 | 870 | 1333 | 1350 | 12 × 17 |

Posisi 4 kartu (tepi kiri): **41, 244, 448, 651**; lebar 190–200; gap 13–14.
Pakai **4 kolom sama lebar 191 px, gap 14 px** → 41 + 4×191 + 3×14 = 41 + 764 + 42 = 847
(berakhir 847; mockup 844, selisih 3 px dari tepi bayangan).
Radius kartu 10 px; gambar menempel atas; badan `#FDFCFB`.

Jarak: eyebrow → H2 = 11 px; H2 → kartu = 9 px (1274 → 1283).

### 8.4 Tipografi
| Elemen | Keluarga | Size | Line-height | Weight | LS | Warna |
|---|---|---|---|---|---|---|
| Eyebrow | Inter | 7,5 | satu baris | 500 | +1,26 | `#6B4E33` |
| H2 | Fraunces | 23,5 | 25 | 400 | 0 | `#0B0B0C` |
| Label tombol | Inter | 8,8 | satu baris | 500 | 0 | `#EEE4D4` |
| Nama cabang | Inter | 13,5 | satu baris | 600 | 0 | `#151413` |
| Alamat | Inter | 7,5 | 9,5 | 400 | 0 | `#928F8E` ⚠ |

### 8.5 Slot gambar
Semua 191 × 64 (rasio **2,984**), interior klinik, terang, tanpa orang.

| Berkas | Subjek | Komposisi | Fokus |
|---|---|---|---|
| `clinic-purwokerto.jpg` | interior klinik: koridor, cermin, kursi | simetris, garis lurus ke tengah | tengah (0,50 / 0,55) |
| `clinic-banyumas.jpg` | dinding kayu, bangku putih, cermin | frontal | (0,50 / 0,55) |
| `clinic-karawang.jpg` | sudut ruang dengan batu hias & tanaman, cermin | diagonal | (0,50 / 0,55) |
| `clinic-solo.jpg` | cermin besar, batu, tanaman, kursi | diagonal | (0,50 / 0,55) |

Keempatnya harus terlihat seperti **satu klinik yang sama** (palet krem–putih–kayu).
Kalau berbeda jauh, baris ini terbaca seperti empat bisnis berbeda.

### 8.6 Ikon
| Ikon | Bentuk/gaya | Ukuran | Posisi |
|---|---|---|---|
| Tombol panah kartu ×4 | lingkaran isi `#BD9573`, panah putih garis 1,5 px | 40 × 40, radius 20 | kartu 1: x 189–229, y 1319–1359 |
| Chevron carousel | garis 1,5 px `#6B4E33`, sudut 45° | 12 × 17 | x 858–870, y 1333–1350 |
| Panah tombol header | garis + kepala | 13 × 8 | x 825–831, di dalam tombol "Lihat Semua Cabang" |

---

## 9. Section 7 — Testimonials `[1411, 1579)` · tinggi 168

### 9.1 Kotak layout
- Dua kolom: teks kiri x **41–234** (193 px), tiga kartu kanan x **275–846**.
- Kartu: pasangan foto before/after 69 px di atas, teks 71 px di bawah.
- Latar section `#F5F1EE` (lebih gelap dari section sebelumnya).

### 9.2 Teks verbatim
```
REAL STORIES, REAL BEAUTY
Kata Mereka
tentang VAL
Ribuan pelanggan telah merasakan perubahan
nyata bersama VAL Beauty & Slimming.
Lihat Semua Testimoni →
before
after
"Kulit jauh lebih bersih dan glowing.
Pelayanan sangat ramah."
Salsa, Purwokerto
before
after
"Lingkar tubuh berkurang, hasilnya
terlihat dan bikin makin percaya diri."
Rina, Karawang
before
after
"Jerawat berkurang dan kulit lebih
halus setelah treatment rutin."
Dewi, Solo
```
Tanda kutip: **kutip pembuka dan penutup** (`"` … `"`) — di PNG terlihat sebagai
kutip lurus/keriting kecil, tidak terbaca pasti bentuknya (§11.6).

### 9.3 Kotak layout detail
| Elemen | x0 | x1 | y0 | y1 | catatan |
|---|---|---|---|---|---|
| Eyebrow | 41 | 174 | 1429 | 1436 | 134 px |
| H2 baris 1 | 43 | 177 | 1449 | 1468 | 135 px |
| H2 baris 2 | 42 | 176 | 1478 | 1502 | 135 px |
| Paragraf baris 1 | 41 | 234 | 1511 | 1520 | 194 px |
| Paragraf baris 2 | 41 | 199 | 1523 | 1532 | 159 px |
| Link | 41 | 150 | 1547 | 1555 | 110 px + panah |
| Kartu 1 | 275 | 455 | 1425 | 1565 | 181 × 140 |
| Kartu 1 foto | 275 | 455 | 1425 | 1493 | 181 × 69 |
| Kartu 1 kutipan baris 1 | 283 | 416 | 1504 | 1512 | 133 px |
| Kartu 1 kutipan baris 2 | 284 | 385 | 1517 | 1524 | 102 px |
| Kartu 1 bintang | 283 | 386 | 1516 | 1535 | 103 × 19 |
| Kartu 1 nama | 284 | 346 | 1546 | 1553 | 63 px |
| Chip "before" | 280 | 320 | 1465 | 1480 | 40 × 15 |
| Chip "after" | 368 | 400 | 1465 | 1480 | 32 × 15 |

Posisi 3 kartu (tepi kiri): **275, 472, 668**; lebar 179–181; gap 17.
Pakai **3 kolom sama lebar 180 px, gap 17 px** → 275 + 3×180 + 2×17 = 275+540+34 = 849.
Radius kartu 10 px; badan `#FAF4EF` (sedikit lebih krem dari latar section).

Di dalam foto: dua panel setengah lebar (≈ 89 px masing-masing) dengan **garis putih
2 px** di antaranya di x ≈ 364. Tiap panel punya chip label di kiri-bawah:
chip = rounded 8 px, isi `rgba(43,29,18,0.45)`, teks putih 7 px.

Jarak: eyebrow → H2 = 13 px; H2 → paragraf = 9 px; paragraf → link = 15 px;
kutipan → bintang = 5 px; bintang → nama = 10 px.

### 9.4 Tipografi
| Elemen | Keluarga | Size | Line-height | Weight | LS | Warna |
|---|---|---|---|---|---|---|
| Eyebrow | Inter | 7,5 | satu baris | 500 | +1,04 | `#CCB198` ⚠ |
| H2 | Fraunces | 28,5 | 29 | 400 | +0,87 | `#0B0B0C` |
| Paragraf kiri | Inter | 10,5 | 12,5 | 400 | 0 | `#6F6D6A` |
| Link | Inter | 11,6 | satu baris | 500 | 0 | `#2B1D12` |
| Kutipan | Inter | 9,2 | 12,5 | 400 | 0 | `#777574` |
| Nama | Inter | 8,5 | satu baris | 400 | 0 | `#8C847B` ⚠ |
| Chip label | Inter | 7,0 | satu baris | 400 | 0 | `#FFFFFF` |

### 9.5 Slot gambar
Tiap kartu = **satu foto, dua crop**. Aturan repo (`docs/placeholder-assets.md`)
melarang menampilkan dua wajah berbeda seolah satu pasien, jadi pasangan before/after
di sini adalah **crop rapat vs crop longgar dari frame yang sama**, bukan hasil treatment.
Label "before"/"after" tetap dirender UI (Coder), dan tetap dicatat sebagai placeholder.

| Berkas | Slot | Subjek | Rasio | Fokus |
|---|---|---|---|---|
| `ba-salsa-before.jpg` | 89 × 69 (panel kiri) | wajah perempuan, pipi kanan, jerawat ringan | 1,290 | 0,50 / 0,40 (crop rapat) |
| `ba-salsa-after.jpg` | 89 × 69 (panel kanan) | frame sama, lebih longgar | 1,290 | 0,50 / 0,46 |
| `ba-rina-before.jpg` | 89 × 69 | wajah perempuan, pipi, tekstur kulit | 1,290 | 0,50 / 0,40 |
| `ba-rina-after.jpg` | 89 × 69 | frame sama, lebih longgar | 1,290 | 0,50 / 0,46 |
| `ba-dewi-before.jpg` | 89 × 69 | wajah perempuan, area pipi/dahi | 1,290 | 0,50 / 0,40 |
| `ba-dewi-after.jpg` | 89 × 69 | frame sama, lebih longgar | 1,290 | 0,50 / 0,46 |

Ketiga subjek berbeda orang (Salsa/Rina/Dewi) — itu wajar karena mereka tiga
testimoni berbeda. Yang dilarang adalah satu kartu memuat dua orang berbeda.

### 9.6 Ikon
| Ikon | Bentuk/gaya | Ukuran | Posisi |
|---|---|---|---|
| Bintang ×15 | bintang 5 sudut, isi penuh `#F0B85B` | 19 × 19, gap 2 | 5 per kartu, x 283–386 (kartu 1) |
| Panah link | garis + kepala | 13 × 8 | setelah "Lihat Semua Testimoni" |

---

## 10. Section 8 — CTA `[1579, 1642)` · tinggi 63 dan Section 9 — Footer `[1642, 1786)` · tinggi 144

### 10.1 Kotak layout CTA
- Band pasir full-bleed `#ECDFD8` dengan ornamen botanical samar di kiri & kanan.
- Teks kiri x **79–553**, tombol kanan x **662–805**.
- Satu baris vertikal: H2 di atas, subteks di bawah.

| Elemen | x0 | x1 | y0 | y1 | catatan |
|---|---|---|---|---|---|
| H2 | 80 | 405 | 1592 | 1609 | 326 px, satu baris |
| Subteks | 79 | 553 | 1615 | 1624 | 474 px, satu baris |
| Tombol | 662 | 805 | 1592 | 1623 | 144 × 32, radius 16 |
| Teks tombol | 682 | 764 | 1604 | 1612 | 83 px |
| Panah tombol | 780 | 788 | 1604 | 1612 | 8 px terukur (bentuk 13 × 8) |

### 10.2 Teks verbatim CTA
```
Mulai Perjalanan Kecantikanmu Sekarang
Dapatkan konsultasi dengan tim kami dan temukan treatment yang sesuai dengan kebutuhanmu.
Book Appointment →
```

### 10.3 Tipografi CTA
| Elemen | Keluarga | Size | Line-height | Weight | LS | Warna |
|---|---|---|---|---|---|---|
| H2 | Fraunces | 26,5 | satu baris | 400 | 0 | `#0D0909` |
| Subteks | Inter | 9,6 | satu baris | 400 | 0 | `#766E6A` |
| Label tombol | Inter | 9,0 | satu baris | 500 | 0 | `#EEE4D4` |

### 10.4 Slot gambar CTA
Tidak ada foto. Ornamen botanical (daun/ranting) di x 0–70 dan x 810–881, opasitas
rendah (`#D9C3B4` di atas `#ECDFD8`). Bisa CSS `background-image` SVG; tidak masuk
hitungan aset wajib.

### 10.5 Kotak layout footer
- 5 area sejajar: logo (x 52–147), Navigasi (214–277), Layanan Populer (354–426),
  Hubungi Kami (497–633), newsletter (660–843).
- Bar legal di bawah garis `#E5DBD4` y 1760, teks y 1769–1777.

| Elemen | x0 | x1 | y0 | y1 | catatan |
|---|---|---|---|---|---|
| Logo VAL | 69 | 130 | 1673 | 1700 | 61 × 27 |
| "BEAUTY & SLIMMING" | 52 | 147 | 1708 | 1714 | 95 px |
| "YOUR LUXURIOUS BEAUTY" | 64 | 134 | 1720 | 1725 | 70 px |
| Judul kolom (3) | 214 / 354 / 497 | 277 / 426 / 633 | 1656 | 1665 | 1 baris |
| Link Navigasi (8 baris) | 214 | 277 | 1673 | 1750 | pitch 10,5 |
| Link Layanan (5 baris) | 354 | 426 | 1673 | 1720 | pitch 10,5 |
| Kontak: telepon | 519 | 633 | 1673 | 1682 | ikon + teks |
| Kontak: email | 519 | 633 | 1690 | 1699 | ikon + teks |
| Sosial (4 ikon) | 498 | 616 | 1700 | 1725 | 25 × 25, gap 24 |
| Kotak newsletter | 660 | 843 | 1666 | 1742 | 183 × 76, radius 8, isi `#FBF8F6` |
| Label newsletter | 673 | 787 | 1673 | 1680 | 115 px |
| Placeholder input | 673 | 787 | 1697 | 1706 | 115 px, `#B3AEAA` |
| Tombol panah newsletter | 818 | 842 | 1685 | 1708 | lingkaran 25 px, isi `#7B5732` |
| Garis pemisah | 41 | 843 | 1760 | 1760 | 1 px `#E5DBD4` |
| Legal kiri | 45 | 205 | 1769 | 1777 | 161 px |
| Legal kanan | 695 | 841 | 1769 | 1777 | 147 px |

### 10.6 Teks verbatim footer
```
VAL
BEAUTY & SLIMMING
YOUR LUXURIOUS BEAUTY
Navigasi
Beranda
Tentang Kami
Layanan
VALPURE Skincare
Cabang
Promo
Artikel
Kontak
Layanan Populer
Facial Treatment
Body Slimming
Laser Hair Removal
Eyelash Extension
Permanent Make Up
Hubungi Kami
+62 812-xxxx-xxxx
hello@valbeautyslimming.com
Dapatkan update promo terbaru
Masukkan email kamu
© 2026 VAL Beauty & Slimming. All Rights Reserved.
Kebijakan Privasi
Syarat & Ketentuan
```
⚠ Tahun copyright di PNG = **2026**, sedangkan `mockup-spec.md` menulis 2025. PNG menang.

### 10.7 Tipografi footer
| Elemen | Keluarga | Size | Line-height | Weight | LS | Warna |
|---|---|---|---|---|---|---|
| Judul kolom | Inter | 10,0 | satu baris | 600 | 0 | `#2E2F30` |
| Link | Inter | 8,7 | 10,5 | 400 | 0 | `#928E8D` ⚠ |
| Kontak | Inter | 8,5 | 11 | 400 | 0 | `#3A3532` |
| Label newsletter | Inter | 8,6 | satu baris | 400 | 0 | `#4A4441` |
| Placeholder | Inter | 8,6 | satu baris | 400 | 0 | `#B3AEAA` |
| Legal | Inter | 7,5 | satu baris | 400 | 0 | `#989492` ⚠ |

### 10.8 Ikon CTA & footer
| Ikon | Bentuk/gaya | Ukuran |
|---|---|---|
| Telepon | handset dalam lingkaran garis | 13 × 13 |
| Email | amplop garis | 13 × 11 |
| Instagram | kotak rounded + lingkaran | 25 × 25 |
| TikTok | not musik | 25 × 25 |
| YouTube | rounded rect + segitiga | 25 × 25 |
| Facebook | huruf f dalam lingkaran | 25 × 25 |
| Panah newsletter | garis + kepala putih | 11 × 11 |
| Panah tombol CTA | garis + kepala, `#EEE4D4` | 13 × 8 (x 780–788, y 1604–1612) |

### 10.9 Slot gambar footer
Footer tidak punya slot foto. Satu-satunya elemen grafis adalah logo VAL (wordmark +
"BEAUTY & SLIMMING" + "YOUR LUXURIOUS BEAUTY") di x 52–147, y 1673–1725 — pakai aset
logo yang sama dengan header, jangan render ulang sebagai teks. Tidak ada berkas baru
di `public/img/parity/` untuk section ini.

---

## 11. Temuan & keputusan yang perlu dibaca Coder/CTO

### 11.1 Kontras: mockup sendiri gagal WCAG AA di 7 tempat
Ini bukan opini — rasio dihitung dari hex hasil sampling pada latar sesungguhnya.

| Elemen | Warna mockup | Rasio | Ambang | Usul pengganti (lolos 4,5:1) |
|---|---|---|---|---|
| Eyebrow about | `#D6BCA6` | 1,71:1 | 4,5 | `#7E6E61` (4,63:1) |
| Eyebrow testimonials | `#CCB198` | 1,81:1 | 4,5 | `#7C6B5C` (4,54:1) |
| Deskripsi kartu treatment | `#ADAAAA` | 2,25:1 | 4,5 | `#757373` (4,60:1) |
| Alamat cabang | `#928F8E` | 3,13:1 | 4,5 | `#767373` (4,58:1) |
| Link footer | `#928E8D` | 2,89:1 | 4,5 | `#716E6D` (4,50:1) |
| Nama testimoni | `#8C847B` | 3,59:1 | 4,5 | `#79726B` (4,62:1) |
| Eyebrow hero | `#906C4B` | 4,48:1 | 4,5 | `#8E6A4A` (4,61:1) |

**Rekomendasi Designer:** pakai hex pengganti di atas. Perubahannya tidak terlihat
sebagai "beda desain" (hue sama, hanya lebih gelap 10–25%), tapi ini **menyimpang
dari PNG**. Karena perintah board adalah "sama persis kayak di foto", keputusan ini
saya serahkan ke CTO/board: paritas piksel atau lolos AA. Kalau board memilih
paritas, catat sebagai deviasi aksesibilitas yang disengaja, jangan diam-diam.

### 11.2 Angka yang tidak konsisten di mockup (jangan ditiru)
- Lebar kartu treatment 154–160 px, kartu klinik 190–200 px → pakai satu lebar.
- Ukuran angka statistik about 12,6–20,5 px untuk empat angka yang setara → pakai 15,5 px.
- Eyebrow punya tiga tone berbeda (lihat §2.1) tanpa alasan hierarkis → pilih satu.

### 11.3 Heading hitam netral, bukan cokelat
Semua H1/H2 sampling `#000000`–`#0D0909`. Token `--ink: #392a1e` sekarang **tidak**
cocok untuk heading. Kalau Coder memakai token itu, heading akan terlihat cokelat
dan paritas warna gagal. Pakai `#0B0B0C` untuk heading.

### 11.4 `mockup-spec.md` salah peta section
`mockup-spec.md` menulis header 0-90, hero 90-660, about 660-960, band skincare
960-1195, treatments 1196-1420. Pengukuran ulang: header 0-71, hero 71-457,
about 457-661, treatments 661-961, band 961-1197. Selisih sampai **200 px**.
QA (CUP-13) sudah mencatat hal yang sama. Pakai peta di file ini.

### 11.5 Teks yang sudah diputuskan board (CUP-19)
Tiga temuan sudah ditutup oleh keputusan PM di CUP-19 (dokumen `pm-decision`). String final
berlaku; blok teks verbatim §5.2, §6.2, dan §7.2 sudah diselaraskan.

- **Badge skincare** — PNG memuat salah eja pada kata sertifikasi. **Final: `Halal` / `Terjamin`.**
  Alasan: aturan "PNG menang" berlaku untuk paritas visual, bukan mempertahankan salah eja.
  ⚠ Klaim halal belum punya bukti sertifikat — butuh sign-off CEO sebelum publish (risiko di CUP-19).
- **H2 Treatments** — PNG memakai huruf k kecil di tengah judul. **Final: `untuk Setiap Kebutuhanmu`**
  (K besar). Alasan: huruf kecil di tengah judul adalah artefak, bukan hierarki.
- **Statistik About** — PNG memuat angka yang salah. **Final: nilai `5`, label `Cabang di Indonesia`.**
  Alasan: `docs/brand-research.md` §8 mencatat 5 cabang terverifikasi (Purwokerto, Banyumas,
  Kroya, Karawang, Solo); angka PNG menyatakan hal yang tidak benar. `5+` ditolak karena tidak
  ada bukti rencana ekspansi.
- Tahun copyright **2026** (bukan 2025 seperti di `mockup-spec.md`) — sudah benar, tidak perlu keputusan.

Di luar keputusan ini (dicatat sebagai risiko, bukan diubah): statistik `10K+` dan `50+` tidak
punya baris sumber di `docs/brand-research.md` — ditandai ke CEO satu paket dengan risiko klaim halal.

### 11.6 Yang tidak terbaca di PNG (dinyatakan, bukan dikarang)
- Bentuk tanda kutip testimoni: kutip lurus vs keriting tidak bisa dipastikan pada
  9 px. Pakai kutip keriting `"` `"` (konvensi Indonesia) dan catat sebagai pilihan.
- Garis pemisah grid statistik about: hanya 2–4 px lebih gelap dari latar, di bawah
  ambang ukur yang dapat dipertanggungjawabkan. Nilai x ≈ 700 / y ≈ 560 adalah
  **perkiraan visual**, ditandai di §5.3.
- Ikon akun di header hanya 4 × 7 px — bentuk detail tidak terbaca; dipastikan
  "kepala + bahu" dari konteks, bukan dari piksel.
- Ornamen botanical di CTA: bentuk pasti tidak terbaca (opasitas rendah); hanya
  posisi dan warna yang terukur.

---

## 12. Aset gambar (Deliverable 2)

Semua di `public/img/parity/`, dibuat oleh `scripts/build-parity-assets.py` dari
sumber di `.tmp/src/` (diunduh `scripts/parity-assets.sh`). Total **1.848 KB**
(batas issue: < 4 MB). Setiap berkas sudah dipotong ke rasio slotnya, jadi Coder
cukup `object-fit: cover` tanpa penyesuaian.

| # | Berkas | Ukuran | Slot | Rasio | Lisensi | Pemilik | Sumber |
|---|---|---|---|---|---|---|---|
| 1 | `hero-portrait.jpg` | 1600×701 | hero 881×386 | 2,283 | Pexels License | Arina Krasnikova | https://www.pexels.com/photo/7752623/ |
| 2 | `about-clinic-lobby.jpg` | 1600×833 | about 397×204 | 1,946 | CC BY-SA 4.0 | Basile Morin | https://commons.wikimedia.org/wiki/File:Reception_lounge_of_the_spa_at_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg |
| 3 | `skincare-still-life.jpg` | 1600×429 | band 881×236 | 3,733 | Pexels License | Polina Kovaleva | https://www.pexels.com/photo/8102290/ |
| 4 | `treatment-facial.jpg` | 1200×818 | kartu 157×107 | 1,467 | Pexels License | Gustavo Fring | https://www.pexels.com/photo/3985354/ |
| 5 | `treatment-slimming.jpg` | 1200×818 | kartu 157×107 | 1,467 | Pexels License | KoolShooters | https://www.pexels.com/photo/6628701/ |
| 6 | `treatment-laser.jpg` | 1200×818 | kartu 157×107 | 1,467 | Pexels License | Kerim Eveyik | https://www.pexels.com/photo/16032305/ |
| 7 | `treatment-eyelash.jpg` | 1200×818 | kartu 157×107 | 1,467 | Pexels License | N. Voitkevich | https://www.pexels.com/photo/5128234/ |
| 8 | `treatment-pmu.jpg` | 1200×818 | kartu 157×107 | 1,467 | Pexels License | Shiny Diamond | https://www.pexels.com/photo/3762434/ |
| 9 | `clinic-purwokerto.jpg` | 1600×547 | kartu 191×64 | 2,984 | CC BY 4.0 | ELIZABETH XIONG | https://commons.wikimedia.org/wiki/File:Interior_of_Snow_Clinic_Ansan_branch_in_March_2026.jpg |
| 10 | `clinic-banyumas.jpg` | 1600×547 | kartu 191×64 | 2,984 | CC BY 4.0 | ELIZABETH XIONG | …March_2026.jpg_01.jpg |
| 11 | `clinic-karawang.jpg` | 1600×547 | kartu 191×64 | 2,984 | CC BY 4.0 | ELIZABETH XIONG | …March_2026.jpg_03.jpg |
| 12 | `clinic-solo.jpg` | 1600×547 | kartu 191×64 | 2,984 | CC BY 4.0 | ELIZABETH XIONG | …March_2026.jpg_04.jpg |
| 13 | `ba-salsa-before.jpg` | 1000×784 | panel 89×69 | 1,290 | Pexels License | Shiny Diamond | https://www.pexels.com/photo/3762405/ |
| 14 | `ba-salsa-after.jpg` | 1000×784 | panel 89×69 | 1,290 | Pexels License | Shiny Diamond | idem (crop lain) |
| 15 | `ba-rina-before.jpg` | 1000×784 | panel 89×69 | 1,290 | Pexels License | Anna Nekrashevich | https://www.pexels.com/photo/6475978/ |
| 16 | `ba-rina-after.jpg` | 1000×784 | panel 89×69 | 1,290 | Pexels License | Anna Nekrashevich | idem (crop lain) |
| 17 | `ba-dewi-before.jpg` | 1000×784 | panel 89×69 | 1,290 | Pexels License | Ron Lach | https://www.pexels.com/photo/9253774/ |
| 18 | `ba-dewi-after.jpg` | 1000×784 | panel 89×69 | 1,290 | Pexels License | Ron Lach | idem (crop lain) |

**18 berkas baru**, semuanya berlisensi bebas komersial, tanpa wajah hasil AI.
Tidak ada foto before/after yang mengklaim hasil treatment — pasangan dibuat dari
satu frame yang sama (lihat §9.5). Rincian panjang ada di `docs/parity-assets.json`
dan tabel manusia di `docs/placeholder-assets.md`.

### 12.1 Entri manifest `src/data/images.ts` (siap tempel, bukan diedit di sini)
Saya **tidak** mengubah `src/data/images.ts` karena berkas itu bagian dari jalur
render yang sedang dipegang Coder (CUP-12) — dua orang mengedit berkas yang sama
di workspace bersama berisiko konflik. Coder cukup menempel blok ini:

```ts
  // CUP-11 parity assets — rasio sudah dipotong ke slot mockup 881 px.
  heroPortrait:        { src: '/img/parity/hero-portrait.jpg',        alt: 'Placeholder: perempuan dengan kemeja putih, menoleh ke kiri.', credit: 'Foto placeholder: Arina Krasnikova / Pexels', placeholder: true },
  aboutLobby:          { src: '/img/parity/about-clinic-lobby.jpg',   alt: 'Placeholder: lobi klinik dengan meja resepsionis kayu dan kursi rotan.', credit: 'Foto placeholder: Basile Morin / Wikimedia Commons, CC BY-SA 4.0', placeholder: true },
  skincareStill:       { src: '/img/parity/skincare-still-life.jpg',  alt: 'Placeholder: empat botol skincare di atas alas batu dengan dedaunan.', credit: 'Foto placeholder: Polina Kovaleva / Pexels', placeholder: true },
  treatmentFacial2:    { src: '/img/parity/treatment-facial.jpg',     alt: 'Placeholder: perawatan facial pada wajah berbaring.', credit: 'Foto placeholder: Gustavo Fring / Pexels', placeholder: true },
  treatmentSlimming2:  { src: '/img/parity/treatment-slimming.jpg',   alt: 'Placeholder: pijat punggung untuk body slimming.', credit: 'Foto placeholder: KoolShooters / Pexels', placeholder: true },
  treatmentLaser2:     { src: '/img/parity/treatment-laser.jpg',      alt: 'Placeholder: alat laser diarahkan ke kulit.', credit: 'Foto placeholder: Kerim Eveyik / Pexels', placeholder: true },
  treatmentEyelash2:   { src: '/img/parity/treatment-eyelash.jpg',    alt: 'Placeholder: close-up mata dengan pinset bulu mata.', credit: 'Foto placeholder: N. Voitkevich / Pexels', placeholder: true },
  treatmentPmu2:       { src: '/img/parity/treatment-pmu.jpg',        alt: 'Placeholder: close-up bibir dengan alat permanent make up.', credit: 'Foto placeholder: Shiny Diamond / Pexels', placeholder: true },
  clinicPurwokerto2:   { src: '/img/parity/clinic-purwokerto.jpg',    alt: 'Placeholder: interior klinik, koridor dan cermin.', credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0', placeholder: true },
  clinicBanyumas2:     { src: '/img/parity/clinic-banyumas.jpg',      alt: 'Placeholder: interior klinik, dinding kayu dan bangku.', credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0', placeholder: true },
  clinicKarawang2:     { src: '/img/parity/clinic-karawang.jpg',      alt: 'Placeholder: interior klinik, batu hias dan tanaman.', credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0', placeholder: true },
  clinicSolo2:         { src: '/img/parity/clinic-solo.jpg',          alt: 'Placeholder: interior klinik, cermin besar dan kursi.', credit: 'Foto placeholder: Elizabeth Xiong / Wikimedia Commons, CC BY 4.0', placeholder: true },
  baSalsaBefore:       { src: '/img/parity/ba-salsa-before.jpg',      alt: 'Placeholder before: wajah perempuan, crop rapat.', credit: 'Foto placeholder: Shiny Diamond / Pexels', placeholder: true },
  baSalsaAfter:        { src: '/img/parity/ba-salsa-after.jpg',       alt: 'Placeholder after: frame yang sama, crop longgar.', credit: 'Foto placeholder: Shiny Diamond / Pexels', placeholder: true },
  baRinaBefore:        { src: '/img/parity/ba-rina-before.jpg',       alt: 'Placeholder before: wajah perempuan, crop rapat.', credit: 'Foto placeholder: Anna Nekrashevich / Pexels', placeholder: true },
  baRinaAfter:         { src: '/img/parity/ba-rina-after.jpg',        alt: 'Placeholder after: frame yang sama, crop longgar.', credit: 'Foto placeholder: Anna Nekrashevich / Pexels', placeholder: true },
  baDewiBefore:        { src: '/img/parity/ba-dewi-before.jpg',       alt: 'Placeholder before: wajah perempuan, crop rapat.', credit: 'Foto placeholder: Ron Lach / Pexels', placeholder: true },
  baDewiAfter:         { src: '/img/parity/ba-dewi-after.jpg',        alt: 'Placeholder after: frame yang sama, crop longgar.', credit: 'Foto placeholder: Ron Lach / Pexels', placeholder: true },
```

---

## 13. Cek cepat untuk Coder (bukan tambahan requirement)

Kalau di 881 px hasil build diukur ulang, empat angka ini yang paling cepat
mendeteksi melenceng:

1. Tinggi dokumen = **1786 px**.
2. Batas section: 71 / 457 / 661 / 961 / 1197 / 1411 / 1579 / 1642.
3. H1 "Confidence" lebar tinta = **233 px**, cap = 34 px.
4. Kartu treatment: 5 sejajar, tepi kiri kartu pertama x **30**, kartu terakhir
   berakhir ≤ 854.

Semua bisa diperiksa dengan perintah di §1.3 terhadap screenshot build, bukan
terhadap PNG.
