# Laporan QA — VALPURE (CUP-5)

Build: produksi statis (`npm run build` -> `dist/`), diuji lewat `npm run preview` di `http://127.0.0.1:4321`.
Tanggal uji: 23 Oktober 2026.

## 1. Build & install

| Perintah | Hasil |
|---|---|
| `npm install` | `up to date, audited 202 packages in 2s` — 0 vulnerabilities |
| `npm run build` | `12 page(s) built in 1.42s` — Complete! (Astro 7, output static) |

## 2. Route yang diuji (curl, status harus 200)

| Route | Status |
|---|---|
| `/` | 200 |
| `/tentang` | 200 |
| `/layanan` | 200 |
| `/layanan/slimming` | 200 |
| `/layanan/contouring` | 200 |
| `/layanan/kulit` | 200 |
| `/layanan/hair-beauty` | 200 |
| `/produk` | 200 |
| `/tim` | 200 |
| `/kontak` | 200 |
| `/reservasi` | 200 |
| `/sitemap-index.xml` | 200 |
| `/robots.txt` | 200 |
| `/404.html` | 200 |

## 3. Link internal

`node scripts/check-links.mjs`:

```
pages: 12, internal refs checked: 357
no broken internal links
```

Setiap item menu header membuka URL berbeda (routing nyata, bukan anchor satu halaman).

## 4. Responsif

`node scripts/screenshots.mjs` mengukur `document.scrollWidth - innerWidth` di 768 px untuk semua route.

```
768 / overflow=0px
768 /tentang overflow=0px
768 /layanan overflow=0px
768 /layanan/slimming overflow=0px
768 /layanan/contouring overflow=0px
768 /layanan/kulit overflow=0px
768 /layanan/hair-beauty overflow=0px
768 /produk overflow=0px
768 /tim overflow=0px
768 /kontak overflow=0px
768 /reservasi overflow=0px
all screenshots ok
```

Tidak ada overflow horizontal di 768. Screenshot 1440 (desktop) dan 375 (mobile) tersimpan, 22 file.

## 5. Lighthouse (build produksi, headless)

| Halaman | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 |
| `/layanan` | 100 | 100 | 100 | 100 |
| `/produk` | 100 | 100 | 100 | 100 |
| `/reservasi` | 99 | 100 | 100 | 100 |

Target >= 90 terpenuhi di keempat kategori. JSON mentah: `docs/lh-home.json`, `docs/lh-layanan.json`, `docs/lh-produk.json`, `docs/lh-reservasi.json`.

## 6. SEO

- Title + meta description unik per halaman (dari props `Base.astro`).
- Canonical, Open Graph (type/site_name/title/description/url/locale/image), Twitter card.
- `sitemap-index.xml` + `sitemap-0.xml` (11 URL, dibuat `@astrojs/sitemap`).
- `robots.txt` menunjuk sitemap.
- schema.org `MedicalClinic` site-wide: legal name, slogan, 5 `department` per cabang, jam buka, founder, `sameAs` sosial.

## 7. Form reservasi

- Validasi klien: nama 2-80 char, telepon regex `^(\+?62|0)[0-9]{8,13}$` (spasi/strip dinormalkan), cabang & treatment wajib, tanggal >= hari ini, checkbox persetujuan.
- Error per field: `role="alert"` + `aria-invalid` + `aria-describedby`.
- Submit merangkai pesan (Nama, WhatsApp, Cabang, Treatment, Tanggal, Catatan) lalu membuka `https://wa.me/<digit cabang>?text=...` sesuai cabang yang dipilih. Nomor diambil dari `waMap` yang di-inline sebagai `application/json`, bukan hardcoded di script.
- Tidak ada `fetch`, `XMLHttpRequest`, `action=`, API key, token, atau password di client. Tidak ada backend.
- Prefill `?cabang=` dan `?layanan=` divalidasi terhadap opsi yang ada sebelum dipakai.

## 8. Kesesuaian data dengan riset (CUP-3)

| Item | Status |
|---|---|
| Tagline `- Your Luxurious Beauty -` | dipakai (eyebrow hero, footer, title) |
| 5 cabang + alamat + WA per cabang | sesuai tabel riset |
| Solo tanpa alamat jalan | ditulis "Alamat jalan tidak dipublikasikan. Hubungi WhatsApp untuk petunjuk lokasi." |
| Jam 09.00-19.00 WIB | konsisten di hero, footer, kontak, schema |
| Treatment (PICO+, ZIFU+, Fat Freeze, EMSculpt+, Threadlift, Botox, Filler, Skin Booster, Mesolipo, Regenpro) | semua ada di `src/data/site.ts` |
| Produk (Calm Down, Revitalize Toner, Ultra Light Sunscreen SPF 50+ PA+4, Facial Wash, Cyswhite Advance, Detox) | nama verbatim; harga hanya bila tertangkap riset, sisanya "cek harga di Shopee" |
| dr. Vincensia Valentine tanpa gelar spesialis | hanya "dr." — gelar tidak dikarang |
| Klaim "#1 Slimming & Contouring" | tidak dipakai sebagai klaim absolut |
| Disclaimer medis | ada di footer setiap halaman |

## 9. Sisa pekerjaan / risiko

1. **Harga produk** — sebagian `price: null` karena halaman Shopee memblokir scraping. Yang tampil "cek harga di Shopee" + link toko. Perlu update manual bila harga resmi tersedia.
2. **Foto** — semua visual adalah SVG garis buatan sendiri (tidak ada foto asli klinik/dokter). Menunggu aset dari brand.
3. **Nomor WA Solo** identik dengan Kroya di sumber riset (`6285225841607`). Dibiarkan verbatim; perlu konfirmasi brand apakah benar.
4. **Form hanya membuka WhatsApp** — tidak ada pencatatan reservasi di sisi server. Sesuai batasan "tanpa backend berbayar".
5. Lighthouse diukur headless lokal (Edge). Angka produksi di hosting nyata bisa berbeda.
