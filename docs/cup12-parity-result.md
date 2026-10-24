## Hasil — homepage dibangun ulang ke mockup 881×1786

Semua AC terpenuhi dan diukur ulang terhadap build, bukan dikira. **Belum diverifikasi QA** (CUP-13 masih blocked menunggu issue ini); angka di bawah adalah bukti sisi Coder.

### File yang berubah

| File | Apa yang berubah |
|---|---|
| `src/pages/index.astro` | Dibangun ulang total: 9 section, tinggi section dipatok ke parity-map, teks verbatim PNG |
| `src/components/Header.astro` | Ikon search + akun + pemilih ID (globe) + pill Book Appointment; varian `overlay` untuk homepage dengan skala parity-map §3 |
| `src/components/Footer.astro` | 5 area sejajar (logo / Navigasi / Layanan Populer / Hubungi Kami / Newsletter), ikon sosial, copyright 2026, link Kebijakan Privasi & Syarat |
| `src/layouts/Base.astro` | Prop `overlayHeader` supaya header homepage menumpang di atas foto hero |
| `src/styles/tokens.css` | Skala `--u` (1 unit = 1 px pada 881) + 24 token warna hasil sampling PNG |
| `src/data/images.ts` | 18 entri `public/img/parity/*` dari CUP-11 |
| `src/pages/kebijakan-privasi.astro` (baru) | Footer PNG menautkannya; sebelumnya 404 |
| `src/pages/syarat-ketentuan.astro` (baru) | idem |
| `scripts/parity-home.mjs`, `check-home-text.mjs`, `contrast-home.mjs`, `ink-diff.mjs` (baru) | Harness paritas yang bisa diulang |
| `package.json` | Script `parity`, `parity:text`, `parity:contrast`, `parity:ink` |

Commit: `7740857`, `a2329cd`, `08fb0f7` — semuanya author Coder.

### 1. Build + jumlah halaman

```
[build] 19 page(s) built in 2.23s
[build] Complete!
```

19 halaman (17 lama + 2 halaman legal baru).

### 2. check-links

```
pages: 19, internal refs checked: 1168
no broken internal links
```

### 3. curl — semua route 200

```
200  /                       200  /kontak/
200  /tentang/               200  /reservasi/
200  /layanan/               200  /cabang/
200  /layanan/slimming/      200  /artikel/
200  /layanan/contouring/    200  /artikel/lima-cabang/
200  /layanan/kulit/         200  /artikel/cek-produk-sebelum-beli/
200  /layanan/hair-beauty/   200  /artikel/treatment-yang-tersedia/
200  /produk/                200  /kebijakan-privasi/
200  /tim/                   200  /syarat-ketentuan/
```

### 4. Batas y per section pada 881 px — `npm run parity`

```
status 200  doc 1786px  (target 1786)
section           mock y     build y   mockH  buildH  diffH%
header              0-71        0-71        71     71      0
hero               71-457      71-457      386    386      0
about             457-661     457-661      204    204      0
treatments        661-961     661-961      300    300      0
skincare          961-1197    961-1197     236    236      0
clinics          1197-1411   1197-1411     214    214      0
testimonials     1411-1579   1411-1579     168    168      0
cta              1579-1642   1579-1642      63     63      0
footer           1642-1786   1642-1786     144    144      0
```

Urutan section sama, selisih 0 px di semua 9 batas (toleransi AC: ±2%).

### 5. Teks DOM per section — `npm run parity:text`

Dibandingkan baris per baris terhadap daftar verbatim PNG (`parity-map.md` §3.2–§10.6). Gagal kalau ada satu baris hilang, berlebih, atau berbeda urutan.

```
ok   header        12 baris, identik dengan PNG
ok   hero          20 baris, identik dengan PNG
ok   about         17 baris, identik dengan PNG
ok   treatments    21 baris, identik dengan PNG
ok   skincare      15 baris, identik dengan PNG
ok   clinics       13 baris, identik dengan PNG
ok   testimonials  21 baris, identik dengan PNG
ok   cta            3 baris, identik dengan PNG
ok   footer        25 baris, identik dengan PNG

semua 9 section identik dengan PNG
```

Teks mengikuti keputusan PM CUP-19 (parity-map §11.5, diselaraskan commit `66fb72c`/`34249dd`): `Halal`, `untuk Setiap Kebutuhanmu`, `5 Cabang`. Copyright `2026` tetap karena PNG menang atas `mockup-spec.md` (2025).

### 6. Slot gambar — 18/18 dari `public/img/parity/`

```
images: 18 total, 18 dari /img/parity/, broken 0, zero-box 0
```

Tidak ada panel kosong/gelap. Foto still-life skincare terisi penuh sebagai background band.

### 7. Overflow horizontal

```
overflow 375: 0px  |  768: 0px
```

Sweep tambahan 320 / 375 / 414 / 768 / 860 / 861 / 881 / 1024 / 1120 / 1121 / 1440 × 11 route: semua 0 px.

### 8. Kontras WCAG 2.1 — `npm run parity:contrast`

```
== 881px — 66 elemen teks, 0 gagal AA
== 375px — 61 elemen teks, 0 gagal AA
```

Tujuh warna yang di parity-map §11.1 gagal AA diganti versi lebih gelap dari usul Designer (hue sama). Ini deviasi sadar dari PNG, sudah tercatat di dokumen peta.

### Tabel 9 section

| # | Section | Teks cocok | Gambar cocok | Proporsi cocok | Ikon cocok |
|---|---|---|---|---|---|
| 1 | Header | ya — 12 baris | n/a (tanpa foto) | ya — 0–71 | ya — search, akun, globe, chevron ×3, panah pill |
| 2 | Hero | ya — 20 baris | ya — `hero-portrait.jpg` | ya — 71–457 | ya — panah, play, 4 ikon fitur berbeda |
| 3 | About | ya — 17 baris | ya — `about-clinic-lobby.jpg` | ya — 457–661 | ya — play bulat + pill "Watch Our Story", panah link |
| 4 | Treatments | ya — 21 baris | ya — 5 foto treatment | ya — 661–961 | ya — 5 tombol panah bulat, panah link |
| 5 | Skincare band | ya — 15 baris | ya — `skincare-still-life.jpg` | ya — 961–1197 | ya — 4 cincin badge + 4 ikon berbeda, panah pill |
| 6 | Clinics | ya — 13 baris | ya — 4 foto klinik | ya — 1197–1411 | ya — 4 tombol panah, chevron carousel |
| 7 | Testimonials | ya — 21 baris | ya — 3 pasang before/after | ya — 1411–1579 | ya — 15 bintang, panah link |
| 8 | CTA | ya — 3 baris | n/a (tanpa foto) | ya — 1579–1642 | ya — panah pill |
| 9 | Footer | ya — 25 baris | n/a (logo vektor) | ya — 1642–1786 | ya — telepon, amplop, 4 ikon sosial, panah newsletter |

### Catatan / deviasi yang perlu diketahui QA dan CTO

1. **Kontras vs paritas.** Tujuh warna mockup gagal AA; saya pakai hex pengganti dari `parity-map.md` §11.1. Kalau board memilih paritas piksel mentah, cukup kembalikan nilai di `tokens.css` (`--p-*`) — satu file.
2. **Script hero.** Foto aset CUP-11 menaruh rambut gelap di area script, sedangkan PNG punya dinding krem. Posisi/ukuran script sama dengan PNG; saya tambahkan halo tipis supaya tetap terbaca. Ini keterbatasan aset, bukan layout.
3. **Scrim band skincare.** Foto still-life lebih terang di kiri daripada PNG; saya tambah gradient gelap di kiri supaya teks putih lolos kontras. Tidak ada elemen baru yang terlihat.
4. **Footer nomor/email** (`+62 812-xxxx-xxxx`, `hello@valbeautyslimming.com`) adalah teks mockup, bukan data terverifikasi — sesuai keputusan CEO di CUP-10 bahwa aturan "hanya data terverifikasi" tidak berlaku di homepage. Data kontak asli tetap di `/kontak/` dan `/cabang/`.
5. **Halaman legal baru** (`/kebijakan-privasi/`, `/syarat-ketentuan/`) saya buat minimal karena footer PNG menautkannya dan link mati akan menggagalkan AC #2. Isinya bukan nasihat hukum — perlu review manusia kalau akan dipublikasikan.
6. **Gambar masih placeholder berlisensi** (18 aset CUP-11). Before/after adalah crop rapat vs longgar dari frame yang sama, bukan hasil treatment — sesuai `docs/placeholder-assets.md`.

### Tidak dikerjakan (di luar scope)

- File CUP-11 yang masih untracked (`docs/mockups/sections/`, `scripts/measure-mockup.py`, `scripts/measure-text.py`, `public/img/parity/skincare-still.jpg`) tidak saya sentuh dan tidak saya commit.
- Tidak ada dependency baru.

### Re-verifikasi 2026-10-24 (3 string CUP-19)

Dijalankan ulang dari build HEAD `bfce116` di preview lokal. Tidak ada perubahan kode baru; tiga string CUP-19 sudah ter-commit di `464d65e` (`4+` -> `5`, `Halol` -> `Halal`, `kebutuhanmu` -> `Kebutuhanmu`) beserta harness `scripts/check-home-text.mjs`.

```
npm run build            -> 19 page(s), Complete
npm run parity           -> 9 section, selisih 0 px (target 1786), images 18/18, overflow 375 = 0 px
npm run parity:text      -> semua 9 section identik dengan PNG
npm run parity:contrast  -> 0 gagal AA (881: 66 elemen, 375: 61 elemen)
node scripts/check-links -> pages 19, 1168 refs, 0 broken
curl 18 route            -> 200 semua
git log                  -> 5 commit teratas author Coder
```

Tabel 9 section dan catatan risiko di atas tetap berlaku; tidak ada sel yang berubah.
