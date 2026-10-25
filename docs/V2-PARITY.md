# Valpure v2 — laporan paritas mockup

Tanggal pengukuran: 25 Oktober 2026.
Target: `docs/mockups/mockup-homepage.png` — 881×1786 px.
Branch ini: **css-surfaces** — permukaan website dibuat dengan CSS, bukan plate gambar.

## Ruang lingkup

- Repo: `D:\Project\Valpure-v2`.
- Repo v1 di `D:\Project\Valpure` tidak diubah.
- Baseline: snapshot v1 commit `9056a17`.
- Homepage mengikuti PNG, termasuk copy-nya. Halaman lain tetap dari baseline.

## Arsitektur

Homepage bukan satu gambar penuh dan tidak memakai plate latar.

- **18 slot foto** di `public/img/mockup/` diekstrak dari PNG berdasarkan rect `<img>`
  yang diukur dari Chromium pada viewport 881 px.
- **Permukaan section dibuat CSS**: warna latar, kartu, border, bayangan, dan gradasi
  memakai token di `src/styles/tokens.css` serta aturan di `src/pages/index.astro`.
- **Tidak ada `*-plate.png`** dan tidak ada script pembentuk plate.
- Hero memakai satu aset full-bleed 881×457 (386 px hero + 71 px di belakang header).
  `overflow: visible` diperlukan agar bagian header tidak terpotong.
- Scrim band lama dimatikan karena aset band sudah memuat tampilan akhir mockup.

Script aset:

1. `scripts/capture-mockup-layout.mjs` — mengukur slot foto dan overlay dari DOM.
2. `scripts/extract-mockup-assets.py` — memotong foto dan membersihkan overlay.
3. `scripts/build-mockup-assets.sh` — menjalankan capture, ekstraksi, build, dan paritas.
4. `scripts/pixel-diff.py` — diff piksel dan SSIM per section.

## Hasil verifikasi

| Pemeriksaan | Hasil |
|---|---:|
| `npm run build` | 19 halaman |
| `npm run check` | 1.168 referensi internal, 0 broken link |
| `parity:text` | 9/9 section identik dengan PNG |
| Tinggi dokumen | 1.786 px |
| Batas 9 section | 0 px selisih |
| Gambar homepage | 18 aktif, 0 broken, 0 zero-box |
| Overflow 375 px | 0 px |
| Overflow 768 px | 0 px |

### Diff piksel

Diukur oleh `scripts/pixel-diff.py`:

| Metrik | Plate version (`main`) | CSS-only (`css-surfaces`) |
|---|---:|---:|
| Piksel berbeda | 30,850% | **51,793%** |
| Rata-rata selisih kanal RGB | 9,540 | **10,303** |
| SSIM global | 0,81548 | **0,79457** |

Per-section CSS-only:

| Section | Piksel berbeda | Mean RGB | SSIM |
|---|---:|---:|---:|
| header | 33,08% | 8,83 | 0,7692 |
| hero | 27,98% | 8,03 | 0,8442 |
| about | 49,73% | 8,62 | 0,8204 |
| treatments | 59,91% | 8,70 | 0,8178 |
| skincare | 36,12% | 16,84 | 0,7283 |
| clinics | 62,13% | 8,77 | 0,8391 |
| testimonials | 69,47% | 12,93 | 0,7044 |
| cta | 97,52% | 15,36 | 0,6966 |
| footer | 80,56% | 9,13 | 0,7772 |

## Kenapa CSS-only tidak bisa 100% identik

Mockup mengandung noise raster dan variasi warna satu-dua tingkat pada latar yang
terlihat datar. CSS datar tidak mereproduksi noise itu, sehingga persentase piksel
berbeda naik walaupun secara visual warna dan layout sudah dekat. Foto juga tetap
harus berupa gambar; tidak ada cara menggambar fotografi dari CSS.

Trade-off:

- **`main` (plate):** paling dekat secara piksel (SSIM 0,815), tetapi latar section
  berasal dari potongan PNG.
- **`css-surfaces` (branch ini):** permukaan sepenuhnya CSS, lebih "website asli",
  tetapi SSIM turun ke 0,795 dan diff piksel naik ke 51,8%.

Jika target utama adalah piksel paling dekat, pakai `main`. Jika target utama adalah
implementasi CSS yang jujur, pakai branch ini.

## Catatan aksesibilitas

`parity:contrast` menemukan 6 teks sedikit di bawah AA: rasio 4,36–4,46 (ambang 4,5).
Warna dipertahankan untuk paritas dengan PNG dan tidak disamarkan sebagai lulus.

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
uv run --with opencv-python-headless --with numpy python scripts/pixel-diff.py
```

Regenerasi aset foto:

```bash
BASE_URL=http://127.0.0.1:4420 bash scripts/build-mockup-assets.sh
```
