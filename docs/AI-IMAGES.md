# Ilustrasi AI — Valpure v2

Tanggal: 25 Oktober 2026.
Sumber generasi: Manus API v2 (`task.create`), model agent Manus.
API key tidak disimpan di repo, dokumen, atau commit.

## Status

Tujuh gambar ini adalah **ilustrasi AI**, bukan fotografi brand, bukan staf asli,
bukan pasien asli, dan bukan bukti before/after. Setiap gambar diberi caption
"ilustrasi AI" di halaman tempat gambar dipakai. Jangan memakainya sebagai klaim
hasil treatment.

## Daftar berkas

| Berkas | Dipakai di | Ukuran | Task Manus |
|---|---|---:|---|
| `public/img/ai/hero-korean.jpg` | homepage hero | 1664×2080 | `jQMT83ycMnjKop2hYrLHXy` |
| `public/img/ai/about-clinic.jpg` | `/tentang/` | 1600×1200 | `EJXnjQZcvg9HXY5vnn7Z5w` |
| `public/img/ai/treatment-facial.jpg` | `/layanan/`, `/layanan/kulit/` | 1600×1067 | `9xvUbNbocCCT3ExGAyH4uK` |
| `public/img/ai/treatment-slimming.jpg` | `/layanan/slimming/` | 1600×1067 | `Fncgs4x7bo6dFZS9coo8m3` |
| `public/img/ai/treatment-contouring.jpg` | `/layanan/contouring/` | 1600×1067 | `5Bkc3VAgk8iENkLwtxMwAx` |
| `public/img/ai/skincare-products.jpg` | `/produk/`, `/layanan/hair-beauty/` | 1600×1067 | `Cn4dtVyGg8uKaXZPvY8PsX` |
| `public/img/ai/article-skincare.jpg` | `/artikel/` | 1600×1200 | `jVikCxJcwk9itYm9mnNvCY` |
| `public/img/ai/consultation.jpg` | `/kontak/`, `/reservasi/`, artikel | 1600×1067 | `GZFHcFQKKyw9dRoFpTvgnv` |

Total setelah kompresi JPEG: sekitar 1,9 MB.

## Arah prompt

Semua prompt memakai palet cream–beige–travertine, cahaya pagi lembut, gaya
editorial quiet luxury, tanpa teks/logo/watermark. Subjek manusia adalah perempuan
Korea dewasa; adegan treatment memakai pakaian tertutup dan draping.

- **Hero:** potret editorial perempuan Korea akhir 20-an, kemeja putih, tangan di
  dagu, latar krem, ruang kosong di kiri untuk copy.
- **About:** interior klinik dengan meja oak, batu terang, anggrek, tanpa orang.
- **Facial:** klien berbaring dengan masker hidrasi, tanpa close-up tangan.
- **Slimming:** ruang treatment dengan bed dan alat contouring, tanpa orang.
- **Produk:** still life botol amber dan jar krem tanpa label.
- **Artikel:** flat lay produk, handuk linen, dan eucalyptus, tanpa tangan.
- **Konsultasi:** dua perempuan duduk di meja, tangan di bawah meja.

## Regenerasi

Prompt asli tidak di-track; ringkasan arah prompt ada di atas. Regenerasi kini
dijalankan lewat skrip di repo, yang membaca key dari `.env` (banyak key
didukung, `MANUS_API_KEYS=key1,key2,...`):

```powershell
npm run img:list                              # lihat job + status
npm run img:gen -- --only hero-korean --force # buat ulang satu gambar
npm run img:harvest -- --pending              # ambil task yang belum selesai
```

Prompt, rasio, gaya, dan jalur pasang ada di `manus/jobs.json`; detail flag dan
aturan key di [manus/README.md](../manus/README.md). Alur API di balik layar
tetap sama: `POST /v2/task.create`, poll `GET /v2/task.detail`, unduh attachment
dari `GET /v2/task.listMessages`. Jangan menulis API key ke file.

## Batasan

- Wajah dan tekstur AI tidak boleh dipakai untuk mengklaim hasil klinis.
- Gambar before/after testimoni tetap memakai aset berlisensi lama, bukan AI.
- Kalau nanti ada fotografi brand asli, ganti path di `src/data/images.ts` dan hapus
  caption "Ilustrasi AI" untuk gambar tersebut.
