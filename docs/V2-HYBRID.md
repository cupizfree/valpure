# Valpure v2 — hybrid CSS + aset v1

Tanggal: 25 Oktober 2026.
Branch: `css-surfaces`.
Tujuan: **desain dan format tubuh v2, fondasi aset/fungsi v1**.
Bukan lagi pengejaran piksel identik terhadap mockup.

## Keputusan

- Format body homepage mengikuti v2: header, hero, about, treatments, skincare band,
  clinics, testimonials, CTA, footer.
- Permukaan section dibuat CSS: latar, kartu, border, bayangan, gradasi.
- Tidak ada plate gambar dan tidak ada aset hasil ekstraksi 881 px.
- Foto homepage memakai aset high-res v1 di `public/img/parity/` (placeholder
  berlisensi). Hero dan enam gambar konten memakai ilustrasi AI di `public/img/ai/`.
- Ilustrasi AI diberi caption "Ilustrasi AI" di halaman; bukan foto brand, staf,
  pasien, atau bukti before/after. Provenance di `docs/AI-IMAGES.md`.
- Header homepage fixed: transparan di atas hero di desktop, solid setelah scroll > 8px.
  Tinggi di-cap 84 px di >=1100 px dan 64 px di mobile; halaman lain memakai
  tinggi yang sama (64/71/84) dengan latar solid.
- Di <=860px header selalu solid dan hero dimulai tepat di bawahnya; tidak ada foto
  yang menembus header.
- Footer memakai 4 kolom di desktop dan 2 kolom di mobile; newsletter email dihapus.
  Ikon sosial memakai kotak 24 px agar sejajar.
- Menu mobile berupa drawer full-width yang menempel di bawah header, dengan scrim,
  tombol X, Esc, klik area header, fokus kembali, dan body scroll lock.
- Submenu mobile memakai accordion: hanya judul grup yang terlihat; submenu dibuka
  per grup dan punya tautan "Lihat semua".
- Copy Rina diselaraskan dengan foto before/after yang tersedia.

## Kenapa hybrid

Aset hasil ekstraksi 881 px dipaksa membesar di mobile: treatment 2,27x, klinik 1,83x,
before/after 1,96x. Hasilnya blur dan terlihat seperti potongan gambar. Aset v1
berukuran 1000–1600 px sehingga selalu downscale di mobile dan tetap tajam.

Foto band yang soft-focus dihapus dari mobile. Mobile memakai panel CSS gelap dengan
gradasi radial; desktop tetap memakai foto. Ini menghilangkan blur yang tidak perlu.

## Verifikasi

| Pemeriksaan | Hasil |
|---|---:|
| `npm run build` | 19 halaman |
| `npm run check` | 1.295 referensi internal, 0 broken link |
| `parity:text` | 9/9 section sesuai fixture |
| Tinggi dokumen 881 | 1.786 px |
| Batas 9 section | 0 px selisih |
| Gambar homepage | 18, 0 broken, 0 zero-box (17 parity + 1 AI hero) |
| Gambar konten | 6 ilustrasi di 8 halaman, 0 broken |
| Overflow 390 | 0 px di 13 route |
| Overflow 768 / 1024 | 0 px |
| Console error | 0 |
| Header saat scroll | tetap di y=0, class `hdr--scrolled`, latar solid |
| Header mobile | solid 64px, hero mulai y=64, tanpa bleed |
| Header desktop | 84px di >=1100px, halaman lain 85px |
| Footer mobile | 511px, 2 kolom, tanpa newsletter |
| Kontras teks | 0 gagal AA di 881px dan 375px |
| Submenu mobile | accordion tertutup; tinggi menu 475px |
| Menu mobile | drawer penuh, X, Esc, klik header, fokus kembali, link navigasi |
| Logo header/footer | mark baru, tidak overflow di 320–1440 |
| Favicon | ico + 32/180/192/512 + manifest, semua HTTP 200 |
| Rasio gambar mobile | semua <= 0,29 (downscale, bukan upscale) |

Enam kontras teks lama sudah diperbaiki. `contrast-home.mjs` sekarang melaporkan
0 gagal AA di 881px dan 375px.

## Struktur

- `src/pages/index.astro` — homepage, seluruh aturan visual.
- `src/components/Header.astro` — nav desktop, menu mobile, perilaku keyboard.
- `src/components/Footer.astro` — footer lima kolom.
- `src/components/PageMedia.astro` — gambar konten dengan caption dan rasio.
- `src/data/site.ts` — konten, cabang, layanan, produk, artikel.
- `src/data/images.ts` — manifest gambar; hanya path gambar di sini.
- `src/styles/tokens.css` — warna, spacing, radius, tipografi.
- `public/img/parity/` — 17 foto high-res berlisensi.
- `public/img/ai/` — 7 ilustrasi AI, caption wajib.
- `public/img/brand/` — mark dan lockup transparan.
- `docs/brand-source/` — empat file logo sumber, tidak disajikan.
- `public/favicon*` + `site.webmanifest` — favicon monogram V.

## Menjalankan

```bash
npm ci
npm run build
cd dist
python -m http.server 4420 --bind 127.0.0.1
```

Buka `http://127.0.0.1:4420/`.

Verifikasi:

```bash
npm run check
BASE_URL=http://127.0.0.1:4420 node scripts/check-home-text.mjs
BASE_URL=http://127.0.0.1:4420 node scripts/parity-home.mjs
```

## Catatan data

Semua foto berlisensi adalah placeholder, bukan fotografi VALPURE. Provenance ada di
`docs/placeholder-assets.md`. Tujuh ilustrasi AI dan captionnya dijelaskan di
`docs/AI-IMAGES.md`; gambar itu bukan staf, pasien, atau hasil treatment asli.
Alamat, nomor, dan testimoni adalah data demo; jangan dianggap sebagai data resmi.

## Perbandingan branch

- `main` — versi plate/extract mockup, paling dekat piksel, tetapi latar section
  berasal dari potongan PNG.
- `css-surfaces` — versi hybrid ini: CSS surface, aset v1 high-res, mobile dan menu
  berfungsi. Trade-off: tidak lagi identik dengan mockup.
