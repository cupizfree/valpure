# VALPURE — website profil klinik kecantikan & slimming

Situs statis multi-halaman untuk VALPURE (VAL BEAUTY & SLIMMING), 5 cabang.
Dibangun dengan Astro 7, output `static` — tanpa server dan tanpa backend berbayar.
Semua data brand berasal dari `docs/brand-research.md`; tidak ada data karangan.

## Prasyarat

| Kebutuhan | Versi teruji | Catatan |
|---|---|---|
| Node.js | v25.9.0 (npm 11.12.1) | Repo tidak mengunci `engines`; versi lebih baru belum diuji |
| Microsoft Edge | terpasang | Dipakai script screenshot via Playwright `channel: 'msedge'` |

Python 3 + Pillow hanya dibutuhkan untuk script pengukuran mockup (`scripts/measure-*.py`), bukan untuk build.

## Mulai cepat

```bash
npm install          # pasang dependensi (lockfile: package-lock.json)
npm run dev          # server dev, default http://localhost:4321
npm run build        # hasil statis ke dist/ (17 halaman)
npm run preview      # menyajikan dist/ di http://localhost:4321
npm run check        # cek tautan internal di dist/ — jalankan setelah build
npm run shots        # screenshot semua route ke docs/screenshots/ — butuh preview jalan
```

Catatan hasil eksekusi (23 Oktober 2026):

- `npm run build` → `17 page(s) built`, `Complete!`
- `npm run check` → `pages: 17, internal refs checked: 1064` / `no broken internal links`
- `npm run shots` → `all screenshots ok` (menimpa 22 PNG di `docs/screenshots/`)
- `npm run preview` menyajikan `http://localhost:4321`; kalau `127.0.0.1` menolak koneksi, pakai `localhost`.

Tidak ada test suite otomatis. Verifikasi perubahan = `build` + `check` + `shots`.

## Struktur repo

```
src/
  pages/            route: index, tentang, layanan (+4 detail), produk, tim,
                    kontak, reservasi, cabang, artikel (+3 tulisan), 404
  components/       Header.astro, Footer.astro, Photo.astro
  layouts/          Base.astro — <head>, font, skrip global
  styles/           tokens.css (warna/tipe), global.css
  data/             site.ts (konten + cabang + layanan + produk + tim),
                    images.ts (manifest gambar), articles.ts (artikel)
public/             favicon, og.svg, robots.txt, img/ (foto placeholder berlisensi)
docs/               riset, spec, mockup, laporan — indeks di docs/README.md
scripts/            alat bantu: cek tautan, screenshot, ukur mockup, paritas
dist/               hasil build (git-ignored)
```

Aturan konten yang perlu dijaga:

- Path gambar hanya boleh hidup di `src/data/images.ts`. Ganti file di `public/img/`, perbarui manifest — layout tidak disentuh.
- Semua foto saat ini placeholder berlisensi, bukan fotografi brand. Provenance di `docs/placeholder-assets.md`.
- Teks dan angka brand di `src/data/site.ts` harus bisa ditelusuri ke `docs/brand-research.md`.

## Dokumentasi

Mulai dari `docs/README.md`. Acuan desain aktif: `docs/mockups/mockup-homepage.png`
(881x1786 px) — PNG menang atas dokumen mana pun bila keduanya berbeda.

## Konvensi kerja

- Bahasa copy situs: Indonesia. Nama merek: `VALPURE`, legal `VAL BEAUTY & SLIMMING`.
- Workspace ini dipakai bersama beberapa agen. Jalankan `git status` dulu; commit kecil; jangan revert file yang bukan milikmu.
- `dist/`, `node_modules/`, `.astro/` tidak masuk git.
- Jangan menambah disclaimer di UI tanpa keputusan board.

## Status

Redesign homepage ke mockup board masih berjalan (epik CUP-10). Laporan dan screenshot
di `docs/` bisa tertinggal dari HEAD — cek `git log` dan board sebelum memakai angkanya.
