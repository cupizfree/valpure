# Generasi ilustrasi AI — Manus (multi-key)

Skrip di `scripts/manus-gen.mjs` dan `scripts/manus-harvest.mjs` dibuat dari
`D:\Project\Valpure\scripts\manus-gen.mjs`, `manus-harvest.mjs`, dan
`manus-awwwards.mjs`, lalu digabung dan diperkeras untuk dipakai di v2.

Dirujuk oleh [AI-IMAGES.md](AI-IMAGES.md) — dokumen itu menjelaskan aturan
pemakaian gambar (label "Ilustrasi AI", bukan bukti hasil treatment), dokumen
ini menjelaskan cara membuatnya.

## Sistem

1. **Key pool.** Semua key dibaca dari environment / `.env` / `.env.local`.
   Key dipakai bergiliran; key yang dibalas 401/403 diistirahatkan 10 menit,
   402/429 sesuai header `Retry-After` (default 60 detik), 5xx selama 30 detik.
   Setiap pemanggilan memilih key dengan kegagalan paling sedikit.

   **Penting — task ter-scope per key.** Tiap API key Manus adalah akun
   terpisah: key kedua tidak bisa membaca task yang dibuat key pertama (balasan
   404 `task not found`). Karena itu skrip mengunci key pembuat task untuk
   seluruh polling dan pengunduhan, dan manifest mencatat `keyIndex` supaya
   `manus-harvest` membaca task dengan key pemiliknya. Kalau `keyIndex` tidak
   ada, harvest mencoba semua key sampai ada yang membalas 200.
2. **Job spec terpisah** di `manus/jobs.json` — prompt, rasio, gaya, dan jalur
   pasang. Tidak perlu menyentuh kode untuk mengubah prompt.
3. **Resume.** Job yang file hasilnya sudah ada dilewati. `--force` untuk ulang.
4. **Manifest.** `assets/gen/manifest.json` menyimpan task id tiap job supaya
   hasil yang masih diproses Manus bisa diambil belakangan tanpa membuat task
   baru.
5. **Konversi.** PNG mentah Manus (2–6 MB) dikonversi ke JPG/WebP sesuai
   ekstensi `install` memakai `sharp` (sudah terpasang sebagai dependensi
   Astro), fallback `ffmpeg`. Tidak memakai `convert`/ImageMagick: di Windows
   `convert.exe` adalah DISKPART dan akan merusak disk.
6. **Pemilihan model lewat prompt.** API Manus tidak punya parameter model
   gambar; agen memilih berdasarkan teks. Skrip menyisipkan kalimat
   `Generate with <Model>.` di awal prompt. Pakai `--model seedream-5.5`
   (alias di `jobs.json#models`) atau `--model "GPT Image 2.5"` (nama langsung).
   Tanpa `--model`, agen memilih sendiri dan tugas tidak bisa dipastikan
   memakai model tertentu — manifest lalu tidak mencatat model apa pun.

## Setup

```powershell
# .env (tidak di-commit)
MANUS_API_KEYS=key1,key2,key3
```

Nama lama `MANUS_API_KEY` tetap didukung untuk satu key. Pemisah boleh koma,
spasi, titik koma, atau baris baru.

## Perintah

```powershell
npm run img:list                          # konverter, jumlah key, status tiap job
npm run img:gen                           # jalankan semua job yang belum ada
npm run img:gen -- --only hero-korean,consultation --force
npm run img:gen -- --dry-run --only v3-hero   # cetak prompt tanpa API key
npm run img:gen -- --concurrency 3 --style maison-val
npm run img:harvest                       # ambil semua task dari manifest
npm run img:harvest -- --pending          # hanya yang belum berhasil
npm run img:harvest -- --task hero-korean=iY4BPHeFXFTTeh3XU5Zatv
```

Flag lain: `--attempts N` (default 3), `--timeout MIN` (default 20),
`--out DIR` (default `assets/gen`), `--no-convert`, `--ratio "..."`
(override rasio untuk satu batch percobaan), `--env FILE`.

## Job yang tersedia

| Nama | Gaya | Dipasang ke |
|---|---|---|
| `hero-korean` | quiet-luxury | `public/img/ai/hero-korean.jpg` |
| `about-clinic` | quiet-luxury | `public/img/ai/about-clinic.jpg` |
| `treatment-facial` | quiet-luxury | `public/img/ai/treatment-facial.jpg` |
| `treatment-slimming` | quiet-luxury | `public/img/ai/treatment-slimming.jpg` |
| `treatment-contouring` | quiet-luxury | `public/img/ai/treatment-contouring.jpg` |
| `skincare-products` | quiet-luxury | `public/img/ai/skincare-products.jpg` |
| `article-skincare` | quiet-luxury | `public/img/ai/article-skincare.jpg` |
| `consultation` | quiet-luxury | `public/img/ai/consultation.jpg` |
| `v3-hero`, `v3-sanctuary`, `v3-skincare`, `v3-consultation` | maison-val | — (hanya `assets/gen/`) |
| `noir-hero`, `noir-interior`, `noir-skincare` | noir-chrome | — (hanya `assets/gen/`) |

Tujuh job pertama sengaja menulis ke `public/img/ai/*` dengan nama file yang
sudah dipakai `src/data/images.ts`. Jadi mengganti ilustrasi = menjalankan
`npm run img:gen -- --only <nama> --force`, tanpa menyunting manifest gambar.

Job bertanda `—` tidak punya `install`: hasilnya hanya tersimpan di
`assets/gen/`. Untuk memakainya, tambahkan `install` lalu tambahkan entri baru
di `src/data/images.ts` (lihat komentar `resolvePhoto`).

## Aturan

- Key hanya lewat env/`.env`; skrip mencetak key dalam bentuk tersamarkan
  (`fake…aaa (len 20)`), tidak pernah utuh, dan manifest tidak menyimpan key.
- Prompt wajib bebas merek: tanpa label, teks, atau logo. Gambar yang dihasilkan
  tetap "ilustrasi AI" dan harus diberi caption sesuai `AI-IMAGES.md`.
- Setelah mengganti gambar, jalankan `npm run check` untuk memastikan tidak ada
  tautan rusak dan ukuran halaman masih wajar.
