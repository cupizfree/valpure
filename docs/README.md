# Indeks dokumentasi — VALPURE

Terakhir diperiksa: 23 Oktober 2026, terhadap HEAD `7551fce`.
Status tiap dokumen = statusnya **saat ini**, bukan niat penulisnya.

## Acuan yang masih berlaku

| Dokumen | Isi | Status |
|---|---|---|
| `brand-research.md` | Riset TikTok/IG/Shopee, data cabang, harga, kontak. Sumber fakta brand. | **Aktif** — satu-satunya sumber data yang boleh masuk `src/data/site.ts` |
| `mockups/mockup-homepage.png` | Mockup homepage dari board, 881x1786 px. | **Acuan tunggal** — bila berbeda dengan dokumen mana pun, PNG yang menang |
| `mockups/mockup-spec.md` | Pembacaan CEO atas mockup: warna (hex hasil sampling), tipografi, slot gambar. | **Aktif untuk warna/tipe.** Peta y-band di dalamnya **tidak akurat** (section 4-9 bergeser ±300 px) — lihat `redesign-report.md` §2 |
| `redesign-report.md` | Laporan QA paritas homepage @881 px: tabel 9x4, y-band terukur, kontras, overflow, focus, Lighthouse. | **Aktif** — hasil eksekusi CUP-13. Verdict: **TIDAK LULUS**, 6 dari 36 sel "ya" |
| `placeholder-assets.md` | Provenance setiap foto placeholder: penulis, lisensi, sumber, ukuran, dipakai di route mana. | **Aktif** — digenerate dari `placeholder-assets.json` oleh `node scripts/placeholder-md.mjs`. Jangan diedit tangan |

## Historis — jangan dipakai sebagai acuan angka

| Dokumen | Kenapa historis |
|---|---|
| `spec.md` | Spec PM (CUP-4), 848 baris: sitemap, IA, design direction, copy. Masih berguna untuk niat produk dan copy, tetapi ditulis **sebelum** `brand-research.md` ada, dan sebelum redesign CUP-10 membatalkan daftar "deviasi disengaja" |
| `qa-report.md` | Laporan QA CUP-5. Angka build-nya basi: tertulis **12 halaman**, build sekarang **17 halaman**. Perlakukan sebagai catatan rilis pertama, bukan kondisi sekarang |

## Artefak (bukan dokumen acuan)

| Path | Isi |
|---|---|
| `screenshots/` | 61 PNG hasil `npm run shots`: tiap route desktop 1440 px + mobile 375 px |
| `screenshots/parity/` | Bukti paritas CUP-13: `01-header.png` … `09-footer.png` (mockup kiri, build kanan), plus `overflow-375.png`, `focus-nav.png`, `focus-cta.png` |
| `screenshots/redesign/` | Screenshot 1440 px per route + potongan section homepage dari run redesign |
| `lh-home*.json`, `lh-*.json` | Laporan Lighthouse mentah dari beberapa iterasi. Beberapa berasal dari build lama; kalau butuh angka Lighthouse terkini, jalankan ulang |
| `mockups/sections/`, `mockups/measure/` | Crop dan alat bantu ukur mockup dari run Designer. Belum di-commit saat indeks ini ditulis |

## Dokumen yang belum ada

- `mockups/parity-map.md` — deliverable CUP-11 (Designer), belum ada di HEAD.
  Sampai file itu ada, batas y per section diambil dari `redesign-report.md` §2.
- `AGENTS.md` di root repo — konvensi kerja untuk agen baru. Sementara ini aturan
  operasional ada di `README.md` bagian "Konvensi kerja" dan di issue board CUP-10.

## Aturan pakai

1. Angka di laporan hanya boleh dipercaya kalau menyebut build/commit yang diuji.
2. Kalau dokumen bertentangan dengan kode atau PNG mockup: kode dan PNG menang, lalu
   perbarui atau tandai dokumennya — jangan disalin ulang apa adanya.
3. Dokumen yang basi diberi tanda di tabel ini, bukan dihapus, supaya jejak keputusan tetap ada.
