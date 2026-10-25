# Brand assets — VAL Beauty & Slimming

Sumber logo yang diberikan: empat file di `docs/brand-source/`. Semuanya masih
memakai latar solid (hitam atau putih), jadi tidak dipakai langsung di web.

## Aset bersih

| Berkas | Ukuran | Dipakai |
|---|---:|---|
| `public/img/brand/mark-black.png` | 512×572 | Header, footer |
| `public/img/brand/mark-white.png` | 512×575 | Cadangan untuk latar gelap |
| `public/img/brand/lockup-black.png` | 1200×1010 | Cetak/sosial, belum dipasang di web |
| `public/img/brand/lockup-white.png` | 1080×912 | Cetak/sosial latar gelap |

Mark dan lockup sudah dipotong dari ruang kosong, latar dihapus, dan disimpan
sebagai PNG transparan.

## Pemakaian

- **Header:** mark hitam + wordmark teks `VAL` + descriptor `BEAUTY & SLIMMING`.
  Tagline `YOUR LUXURIOUS BEAUTY` dihapus dari header agar lockup tidak terlalu
  tinggi dan sejajar dengan navigasi.
- **Footer:** mark hitam + wordmark teks, tagline tetap tampil. Ini menjaga tinggi
  footer 144 px pada 881 px.
- **Lockup penuh:** disimpan untuk kebutuhan cetak, sosial, atau halaman brand
  khusus. Jangan dipaksa ke header 64–72 px karena wordmark dan tagline menjadi
  tidak terbaca.

## Favicon

Favicon memakai **monogram V serif** putih di kotak espresso, bukan mark line-art.
Mark terlalu detail untuk 16–32 px; monogram V tetap terbaca di tab browser dan
masih sesuai dengan wordmark serif VAL.

- `public/favicon-32.png` — dirender langsung pada 32 px
- `public/favicon-180.png` — Apple touch icon
- `public/favicon-192.png` dan `public/favicon-512.png` — manifest/PWA
- `public/favicon.ico` — 16/32/48/64/128/256
- `public/site.webmanifest` — nama, warna, ikon 192/512

## Aturan

- Jangan menaruh file sumber solid-background di `public/`; file itu hanya untuk
  arsip di `docs/brand-source/`.
- Jangan meregangkan lockup. Kalau ruang sempit, pakai mark saja.
- Jangan mengecilkan mark detail ke 16 px; pakai monogram V untuk favicon.
