# Valpure v2 — laporan paritas mockup

Tanggal pengukuran: 25 Oktober 2026.
Target: `docs/mockups/mockup-homepage.png` — 881×1786 px.

## Ruang lingkup

- Repo ini dibuat sebagai **Valpure-v2** di `D:\Project\Valpure-v2`.
- Repo v1 di `D:\Project\Valpure` tidak diubah.
- Baseline: snapshot v1 commit `9056a17`, diekspor dengan `git archive`.
- Fokus v2 adalah homepage yang mengikuti PNG, termasuk copy-nya. Halaman lain tetap dari baseline.

## Arsitektur

Homepage bukan satu gambar penuh. Konten tetap HTML: teks, link, tombol, formulir,
navigasi, dan kartu. Yang diekstrak dari PNG adalah aset visual:

- **18 slot foto** di `public/img/mockup/`, dipotong berdasarkan rect `<img>` yang diukur
  dari Chromium pada viewport 881 px.
- **6 plate dekoratif** untuk about, treatments, clinics, testimonials, CTA, dan footer.
  Plate menyimpan latar, gradasi, tekstur, dan bayangan kartu; konten dinamis dihapus
  dengan masker lalu ditimpa kembali oleh HTML.
- Hero memakai satu aset full-bleed setinggi 457 px (386 px hero + 71 px di belakang
  header). `overflow: visible` diperlukan agar bagian header tidak terpotong.
- Scrim band lama dimatikan karena aset baru sudah memuat tampilan akhir mockup.

Script pembentuk aset:

1. `scripts/capture-mockup-layout.mjs` — mengukur slot dan overlay dari DOM.
2. `scripts/extract-mockup-assets.py` — memotong foto dan membersihkan overlay.
3. `scripts/extract-section-plates.py` — membentuk plate per section.
4. `scripts/build-mockup-assets.sh` — menjalankan ketiganya, build, dan harness paritas.

## Hasil verifikasi

| Pemeriksaan | Hasil |
|---|---:|
| `npm run build` | 19 halaman, selesai |
| `npm run check` | 19 halaman, 1.168 referensi internal, 0 broken link |
| `parity:text` | 9/9 section identik dengan teks PNG |
| Tinggi dokumen | 1.786 px — sama dengan target |
| Batas 9 section | 0 px selisih pada semua section |
| Gambar homepage | 18 aktif, 0 broken, 0 zero-box |
| Overflow horizontal 375 px | 0 px |
| Overflow horizontal 768 px | 0 px |
| Workflow regenerasi aset | berhasil dijalankan ulang end-to-end |

### Diff piksel

Diukur oleh `scripts/pixel-diff.py` terhadap screenshot Chromium 881×1786:

| Metrik | Awal v2 | Setelah perbaikan |
|---|---:|---:|
| Piksel berbeda | 94,339% | **30,850%** |
| Rata-rata selisih kanal RGB | 38,545 | **9,540** |
| SSIM global | belum diukur | **0,81548** |

Per-section terakhir:

| Section | Piksel berbeda | Mean RGB | SSIM |
|---|---:|---:|---:|
| header | 33,08% | 8,83 | 0,7692 |
| hero | 27,98% | 8,03 | 0,8442 |
| about | 22,76% | 7,85 | 0,8516 |
| treatments | 19,24% | 7,38 | 0,8532 |
| skincare | 36,12% | 16,84 | 0,7283 |
| clinics | 35,67% | 8,31 | 0,8531 |
| testimonials | 31,34% | 10,91 | 0,7713 |
| cta | 39,87% | 10,71 | 0,7825 |
| footer | 52,74% | 8,56 | 0,7845 |

**Kesimpulan yang boleh diklaim:** struktur, ukuran, batas section, teks, dan slot gambar
sudah cocok dengan mockup. **Belum boleh diklaim piksel-identik.** Sisa perbedaan terutama
berasal dari rasterisasi teks HTML dan rekonstruksi latar di bawah teks pada foto.

## Catatan aksesibilitas dan responsif

- `parity:contrast` menemukan 6 teks sedikit di bawah AA: rasio 4,36–4,46 (ambang 4,5).
  Warna tersebut dipertahankan untuk paritas dengan PNG; tidak disamarkan sebagai lulus.
- Target exact adalah 881 px. Layout responsif tetap berfungsi dan tidak overflow pada
  375/768 px, tetapi aset diekstrak dari mockup 881 sehingga paritas piksel di lebar lain
  tidak dijanjikan.
- Copy homepage mengikuti PNG sesuai permintaan v2. Itu bukan validasi faktual atas klaim
  yang tertulis di mockup.

## Menjalankan

```bash
npm ci
npm run build
cd dist
python -m http.server 4420 --bind 127.0.0.1
```

Buka `http://127.0.0.1:4420/`.

Dari root repo, dengan server di atas masih hidup:

```bash
npm run check
BASE_URL=http://127.0.0.1:4420 node scripts/check-home-text.mjs
BASE_URL=http://127.0.0.1:4420 node scripts/parity-home.mjs
uv run --with opencv-python-headless --with numpy python scripts/pixel-diff.py
```

Regenerasi aset dari PNG:

```bash
BASE_URL=http://127.0.0.1:4420 bash scripts/build-mockup-assets.sh
```

Bukti terakhir tersimpan di `docs/screenshots/parity/`:
`home-881.png`, `parity-home.json`, `pixel-report.json`, `pixel-diff-x4.png`, dan
`compare-full-small.png`.
