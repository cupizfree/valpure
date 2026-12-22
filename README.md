# VALPURE — website profil klinik kecantikan & slimming

Situs multi-halaman untuk VALPURE (VAL BEAUTY & SLIMMING), 3 cabang: Purwokerto,
Banyumas, Karawang. Dibangun dengan Astro 7, output `static` — halaman publik
prerender; hanya `/valadmin` (CMS) yang dirender on-demand.
Semua data brand berasal dari `docs/brand-research.md` dan kini tinggal di `content/cms.json`.

> **Valpure-v2:** cabang exact-mockup dari v1 `9056a17`, kini hybrid CSS + aset v1.
> Baca `docs/V2-HYBRID.md` untuk arsitektur aset dan batasan; `docs/ADMIN-CMS.md`
> untuk CMS admin dan deploy Vercel + Supabase.

## Prasyarat

| Kebutuhan | Versi teruji | Catatan |
|---|---|---|
| Node.js | v25.9.0 (npm 11.12.1) | Repo tidak mengunci `engines`; versi lebih baru belum diuji |
| Microsoft Edge | terpasang | Dipakai script screenshot via Playwright `channel: 'msedge'` |

Python 3 + Pillow hanya dibutuhkan untuk script pengukuran mockup (`scripts/measure-*.py`), bukan untuk build.
Supabase (opsional) untuk CMS mode produksi — lihat `docs/ADMIN-CMS.md`.

## Mulai cepat

```bash
npm install          # pasang dependensi (lockfile: package-lock.json)
npm run dev          # server dev, default http://localhost:4321
# Admin CMS lokal: http://localhost:4321/valadmin  (password default: valpure-admin)
npm run build        # pull CMS dari Supabase (bila ada) lalu build (46 halaman)
npm run preview      # menyajikan hasil build di http://localhost:4321
npm run check        # cek tautan internal di dist/ — jalankan setelah build
npm run shots        # screenshot semua route ke docs/screenshots/ — butuh preview jalan
npm run cms:pull     # tarik content dari Supabase ke content/cms.json
npm run cms:push     # dorong content/cms.json ke Supabase (butuh service role key)
```

Catatan hasil eksekusi v2 (25 Oktober 2026):

- `npm run build` → `46 page(s) built`, `Complete!` (termasuk `/katalog` + 26 halaman detail treatment)
- `npm run check` → `pages: 19, internal refs checked: 1168` / `no broken internal links`
- `parity:text` → 9/9 section identik dengan PNG
- `parity` → dokumen 1786 px, seluruh batas section 0 px, overflow 375/768 = 0 px
- Rincian hybrid dan verifikasi: `docs/V2-HYBRID.md`
- `npm run preview` menyajikan `http://localhost:4321`; kalau `127.0.0.1` menolak koneksi, pakai `localhost`.

Tidak ada test suite unit. Verifikasi perubahan = `build` + `check` + `shots`;
untuk homepage tambahkan `parity`, `parity:text`, dan `scripts/pixel-diff.py`.

## Struktur repo

```
content/cms.json    data konten yang dikelola lewat /valadmin (dibaca halaman publik)
src/
  pages/            route publik + /valadmin/* (CMS) + /api/valadmin/*
  components/       Header.astro, Footer.astro, Photo.astro + admin/FormFields.astro
  layouts/          Base.astro — <head>, font, skrip global; Admin.astro — layout CMS
  lib/cms/          config koleksi+field, store lokal/Supabase, auth, serialize
  middleware.ts     guard sesi untuk /valadmin dan /api/valadmin
  styles/           tokens.css (warna/tipe), global.css
  data/             site.ts & articles.ts (memuat content/cms.json, termasuk katalog),
                    images.ts (manifest gambar + resolvePhoto)
public/             favicon, og.svg, robots.txt, img/, uploads/ (hasil admin lokal)
supabase/schema.sql tabel cms_content + bucket media + policy RLS
docs/katalog-sumber/  17 halaman katalog resmi VAL (sumber /katalog, tidak dipublikasikan)
docs/               riset, spec, mockup, laporan — indeks di docs/README.md
scripts/            alat bantu: cek tautan, screenshot, ukur mockup, paritas, pull/push CMS
dist/               hasil build (git-ignored)
```

Aturan konten yang perlu dijaga:

- Konten (teks, cabang, layanan, produk, tim, testimoni, artikel, gambar) diubah lewat `/valadmin` — jangan edit `content/cms.json` manual kecuali darurat, dan jangan ubah `src/data/*.ts` untuk konten.
- Path gambar: key manifest di `src/data/images.ts` atau URL (upload lokal / Supabase Storage). `Photo.astro` menerima keduanya.
- Sebagian besar foto masih placeholder berlisensi; foto dokter `/tim` (`/img/team/dokter.webp`) berasal dari brand. Provenance placeholder di `docs/placeholder-assets.md`.
- Teks dan angka brand harus bisa ditelusuri ke `docs/brand-research.md` — jangan mengarang klaim/kutipan baru lewat admin.

## Dokumentasi

Mulai dari `docs/README.md`. Acuan desain aktif: `docs/mockups/mockup-homepage.png`
(881x1786 px) — PNG menang atas dokumen mana pun bila keduanya berbeda.

## Konvensi kerja

- Bahasa copy situs: Indonesia. Nama merek: `VALPURE`, legal `VAL BEAUTY & SLIMMING`.
- Workspace ini dipakai bersama beberapa agen. Jalankan `git status` dulu; commit kecil; jangan revert file yang bukan milikmu.
- `dist/`, `node_modules/`, `.astro/` tidak masuk git.
- Jangan menambah disclaimer di UI tanpa keputusan board.

## Status

Admin CMS (`/valadmin`) aktif: mode lokal untuk dev, mode Supabase untuk produksi —
lihat `docs/ADMIN-CMS.md`. Laporan dan screenshot di `docs/` bisa tertinggal dari HEAD —
cek `git log` dan board sebelum memakai angkanya.
