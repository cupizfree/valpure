# Laporan Redesign — VALPURE Homepage (CUP-13, QA)

Acuan: `docs/mockups/mockup-homepage.png` (881×1786 px). Build diuji: Astro statis, `astro preview` port 4501, viewport 881 px, full-page screenshot (Playwright + Chromium). Tanggal uji: 24 Oktober 2026. Semua angka di bawah hasil eksekusi sendiri, bukan perkiraan.

Peta y-band bersumber dari `docs/mockups/parity-map.md`. Header, hero, about, treatments, skincare, clinics, testimonials, CTA, footer semuanya jatuh tepat pada batas peta (0 px diff).

## Verdict

**TIDAK LULUS — status `blocked`, dikembalikan ke Coder.**

Dari 36 sel tabel paritas (9 section × 4 aspek), **34 bernilai "ya"** dan **2 bernilai "tidak"**, keduanya pada aspek **Gambar cocok**: section 3 (About) dan section 5 (Skincare band). Semua aspek Proporsi cocok (0 px diff di 9 section). Temuan dikembalikan ke Coder; QA tidak mengubah kode situs.

## 1. Sembilan pasangan screenshot paritas 881 px

Satu file per section, kiri crop mockup, kanan crop build, viewport 881 px, full-page. Semua di `D:\Project\Valpure\docs\screenshots\parity\`:

| File | Ukuran |
|---|---:|
| `01-header.png` | 115.774 B |
| `02-hero.png` | 1.109.456 B |
| `03-about.png` | 587.280 B |
| `04-treatments.png` | 672.429 B |
| `05-skincare-band.png` | 842.884 B |
| `06-clinics.png` | 434.028 B |
| `07-testimonials.png` | 379.762 B |
| `08-cta.png` | 101.016 B |
| `09-footer.png` | 161.568 B |

Bukti tambahan di folder yang sama: `focus-nav.png` (35.172 B), `focus-cta.png` (276.684 B), `overflow-375.png` (139.426 B), `home-881.png` (1.079.225 B), `qa-parity.json` (18.288 B).

## 2. Tabel paritas homepage 9×4 @881 px

| # | Section | Teks cocok | Gambar cocok | Proporsi cocok | Ikon cocok |
|---|---|---|---|---|---|
| 1 | Header | ya | ya | ya | ya |
| 2 | Hero | ya | ya | ya | ya |
| 3 | About | ya | **tidak** — mockup: interior lobi/resepsionis; build: area salon berkursi. Aset berbeda. | ya | ya |
| 4 | Treatments | ya | ya | ya | ya |
| 5 | Skincare band | ya | **tidak** — mockup: lineup 4 produk di atas batu; build: foto lifestyle wanita memegang jar. | ya | ya |
| 6 | Clinics | ya | ya | ya | ya |
| 7 | Testimonials | ya | ya | ya | ya |
| 8 | CTA | ya | ya | ya | ya |
| 9 | Footer | ya | ya | ya | ya |

Tidak ada tabel "deviasi disengaja". Dua sel "tidak" di atas adalah cacat, bukan keputusan desain.

Catatan kejujuran: crop `03-about` dan `05-skincare-band` diperiksa langsung pada run ini (komposit `docs/screenshots/parity/03-about.png` dan `docs/screenshots/parity/05-skincare-band.png`), demikian pula `09-footer` (tidak ada foto, selaras). Section 02, 04, 06, dan 07 juga diperiksa ulang pada run ini dari preview; section 01 dan 08 dinilai dari crop sesi sebelumnya.

## 3. y-band mockup vs build

| # | Section | Mockup y | Tinggi | Build y | Tinggi | Selisih |
|---|---|---|---|---|---|---|
| 1 | Header | 0–71 | 71 | 0–71 | 71 | 0 px (0,0%) |
| 2 | Hero | 71–457 | 386 | 71–457 | 386 | 0 px (0,0%) |
| 3 | About | 457–661 | 204 | 457–661 | 204 | 0 px (0,0%) |
| 4 | Treatments | 661–961 | 300 | 661–961 | 300 | 0 px (0,0%) |
| 5 | Skincare band | 961–1197 | 236 | 961–1197 | 236 | 0 px (0,0%) |
| 6 | Clinics | 1197–1411 | 214 | 1197–1411 | 214 | 0 px (0,0%) |
| 7 | Testimonials | 1411–1579 | 168 | 1411–1579 | 168 | 0 px (0,0%) |
| 8 | CTA | 1579–1642 | 63 | 1579–1642 | 63 | 0 px (0,0%) |
| 9 | Footer | 1642–1786 | 144 | 1642–1786 | 144 | 0 px (0,0%) |
| — | Total dokumen | 0–1786 | 1786 | 0–1786 | 1786 | 0 px (0,0%) |

Sumber: `docs/screenshots/parity/qa-parity.json`. Header tinggi 71 px, search icon ada, account icon ada (aria-label "Reservasi dan akun"), nav desktop dan right cluster visible di 881 px, mobile menu hidden.

## 4. Kontras teks

Diukur sendiri di viewport 881 px (81 elemen teks) dan 375 px (76 elemen):

- **Rasio terendah: 4,5022:1** — link footer (`<a>`), 8,7 px di 881 px (13 px di 375 px), warna `rgb(113,110,109)` di atas `rgb(245,241,238)`. Contoh teks: Beranda, Tentang Kami, Layanan, VALPURE Skincare, Cabang, Promo. Ambang 4,5:1 — lolos sangat tipis (margin 0,0022).
- Kedua terendah: `p` CTA 4,5024:1, 10,4 px, `rgb(107,99,96)` di `rgb(236,223,216)`.
- Kegagalan kontras (script kustom): **0 dari 81** elemen di 881 px, **0 dari 76** di 375 px.

Catatan: `scripts/contrast.mjs` hardcode port 4321 sehingga tidak dipakai (server uji di 4501). Script kustom melewati teks di atas foto; Lighthouse (bagian 6) melaporkan 5 kegagalan `color-contrast` yang justru menangkap teks di atas foto — lihat bagian 6.

## 5. Overflow & focus keyboard

- **Overflow horizontal 375 px: nol.** `document.documentElement.scrollWidth = 375`, `clientWidth = 375`, `innerWidth = 375`, `ok = true`, tidak ada elemen dengan `right > clientWidth`. Bukti: `docs/screenshots/parity/overflow-375.png`.
- **Focus keyboard terlihat.** Outline `solid 2px rgb(57,42,30)` tampak pada 6 tab pertama: skip-link, brand, Home, About, Treatments, Slimming. Tombol hero "Book Appointment" juga menerima outline yang sama (y=321, x=86, w=133, h=30). Bukti: `docs/screenshots/parity/focus-nav.png` (nav) dan `docs/screenshots/parity/focus-cta.png` (tombol hero).

## 6. Lighthouse `/` (render ulang sendiri)

| Mode | Performance | Accessibility | Best-practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| mobile | 95 | 87 | 100 | 100 | 2,9 s | 0 ms | 0,032 |
| desktop | 100 | 87 | 100 | 100 | 0,5 s | 0 ms | 0,003 |

JSON mentah: `docs/lh-home-mobile.json` (fetchTime 2026-10-24T06:52:27Z), `docs/lh-home-desktop.json` (fetchTime 2026-10-24T06:54:28Z).

Accessibility 87 pada kedua mode. Empat audit gagal (dilaporkan apa adanya):
- `aria-prohibited-attr` — 3× `<p class="titem__stars" aria-label="5 dari 5 bintang">`.
- `color-contrast` — 5× `<p>` (termasuk `p.hero__lede` dan teks CTA di atas latar berfoto).
- `target-size` — 8 tautan footer/nav (mis. `/cabang/`, `/kontak/`, `/artikel/`).
- `label-content-name-mismatch` — 1× `a.hdr__brand` (aria-label "VAL Beauty & Slimming — beranda" vs teks tampak).

Catatan: skor Lighthouse tidak stabil karena CPU workspace dipakai bersama run lain; angka di atas adalah hasil render ulang pada run ini, bukan angka produksi.

## 7. Bukti eksekusi build & links

```
npm run build
15:28:39 [build] 19 page(s) built in 18.89s
15:28:39 [build] Complete!
```

```
node scripts/check-links.mjs
pages: 19, internal refs checked: 1168
no broken internal links
```

Generator screenshot paritas: `scripts/qa-parity.mjs` (viewport 881, full-page, crop mockup/build per y-band, label MOCKUP/BUILD). Data probe header/focus/kontras/overflow: `docs/screenshots/parity/qa-parity.json`.

## 8. Daftar cacat untuk Coder (bisa diuji)

1. **About — Gambar cocok = tidak.** Mockup memakai foto interior lobi/resepsionis; build memakai foto area salon berkursi. Ganti aset `public/img/` untuk section About dengan foto lobi/resepsionis yang sesuai mockup. Uji: bandingkan `03-about.png` sisi kanan (build) dengan sisi kiri (mockup).
2. **Skincare band — Gambar cocok = tidak.** Mockup memakai lineup 4 produk di atas batu; build memakai foto lifestyle wanita memegang jar. Ganti aset section skincare dengan foto lineup produk yang sesuai. Uji: bandingkan `05-skincare-band.png` sisi kanan vs kiri.

Temuan aksesibilitas (Lighthouse a11y 87) yang perlu diperbaiki Coder:
3. `aria-prohibited-attr` pada `p.titem__stars` — `aria-label` tidak sah pada elemen `<p>`; pindahkan ke elemen ber-role yang tepat atau beri teks tersembunyi.
4. `color-contrast` 5× `<p>` — termasuk `p.hero__lede` dan teks CTA di atas foto; naikkan kontras atau beri overlay.
5. `target-size` 8 tautan footer/nav — perbesar target sentuh minimum.
6. `label-content-name-mismatch` pada `a.hdr__brand` — selaraskan `aria-label` dengan teks yang tampak.

## 9. Risiko

- Foto di `public/img/` adalah stok berlisensi (`docs/placeholder-assets.md`), bukan aset brand/pasien VALPURE. Section Testimonials tidak akan pernah paritas penuh tanpa aset asli; label before/after dipertahankan sebagai acuan visual, tidak diimplementasikan.
- Before/after memakai same-frame crop, bukan hasil treatment; tidak boleh diklaim sebagai hasil treatment.
- **Tidak ada disclaimer baru yang ditambahkan ke UI pada run ini.**
- Angka Lighthouse bervariasi karena beban CPU workspace bersama; laporkan apa adanya.
- Peta y-band bersumber dari `docs/mockups/parity-map.md`; bila Designer menerbitkan peta baru, band bisa bergeser ±5 px.
