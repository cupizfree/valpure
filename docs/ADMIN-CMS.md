# Admin CMS — panduan pakai & deploy

CMS mini di `/valadmin` untuk mengubah informasi dan gambar tanpa menyentuh kode.
Halaman publik tetap **statis** (cepat, aman); hanya `/valadmin` dan `/api/valadmin/*` yang dirender
on-demand.

## Dua mode

| Mode | Kapan aktif | Tempat data | Kapan berubah di situs publik |
|---|---|---|---|
| **Lokal** | `npm run dev` tanpa env Supabase | `content/cms.json` + `public/uploads/` | Langsung (dev server reload) |
| **Supabase** | env `SUPABASE_URL` + `SUPABASE_ANON_KEY` ada (Vercel) | tabel `cms_content` + bucket Storage `media` | Setelah build ulang — tekan **Tayangkan ke Vercel** di dashboard |

Kalau di Vercel env Supabase belum diisi, `/valadmin/login` menampilkan instruksi setup.

## 1. Coba di lokal (tanpa Supabase)

```bash
npm run dev
# buka http://localhost:4321/valadmin  → password default: valpure-admin
```

Ganti password lewat env `ADMIN_PASSWORD` (buat `.env` dari `.env.example`).
Setiap simpan menulis ke `content/cms.json`; upload gambar masuk ke `public/uploads/`.

## 2. Deploy gratis: Vercel + Supabase

1. **Buat project Supabase** (free tier: 500 MB DB, 1 GB storage).
   - Dashboard → SQL Editor → tempel isi `supabase/schema.sql` → Run.
     Ini membuat tabel `cms_content`, bucket `media`, dan policy RLS
     (publik boleh baca; tulis hanya user login).
   - Authentication → Users → **Add user** → isi email + password admin
     (centang *Auto Confirm User*).
   - Project Settings → API: salin `Project URL` dan `anon public key`.
2. **Isi konten awal**: di mesin lokal, buat `.env`:
   ```env
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   DEPLOY_HOOK_URL=...
   ```
   lalu `npm run cms:push` (sekali saja; mendorong `content/cms.json` ke tabel).
3. **Vercel**: import repo, framework Astro (auto). Tambah Environment Variables:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `DEPLOY_HOOK_URL` — dari Vercel → Project Settings → Git → Deploy Hooks (branch `main`).
   Deploy.
4. Buka `https://<domain>/valadmin`, login dengan user Supabase tadi, ubah konten,
   lalu tekan **Tayangkan ke Vercel**. Build ±1 menit.

> `npm run build` menjalankan `scripts/pull-cms.mjs` lebih dulu: menarik konten dari Supabase ke
> `content/cms.json`. Kalau Supabase sedang tidak bisa dihubungi / di-pause, build memakai file
> terakhir dan tidak gagal — situs lama tetap hidup.

> Catatan Vercel Hobby: ToS Vercel membatasi Hobby untuk non-komersial. Untuk situs bisnis,
> pertimbangkan Cloudflare Pages/Netlify (gratis komersial) atau Vercel Pro. Kode Astro sama;
> di `astro.config.mjs` ganti adapter (`@astrojs/cloudflare`/`@astrojs/netlify`) — admin hanya
> butuh route SSR, bukan fitur khusus Vercel.

## 3. Yang bisa dikelola

| Koleksi | Isi | Tampil di |
|---|---|---|
| Pengaturan Situs | nama, tagline, deskripsi SEO, jam buka, sosial media | semua halaman (footer, meta, JSON-LD) |
| Cabang | kota, alamat, patokan, WhatsApp, foto | nav, footer, `/cabang`, `/kontak`, `/layanan/*`, `/tim`, JSON-LD |
| Layanan | judul, ringkasan, intro, treatment, poin, catatan, foto | nav Treatments, `/layanan/[slug]` |
| Katalog Treatment | nama, kategori, ringkasan, manfaat, detail, foto — **tanpa harga** | `/katalog` (filter per kategori) + `/katalog/[slug]` (halaman detail per treatment) |
| Produk | nama, ukuran, kategori, harga, catatan | `/produk` |
| Tim & Dokter | nama, peran, catatan, sumber, foto | `/tim` |
| Testimoni | kutipan, nama, sumber, topik | `/` (testimoni) |
| Artikel | slug, judul, dek, paragraf, poin, penutup, sumber, foto | `/artikel`, `/artikel/[slug]` |
| Media & Gambar | upload baru (dikompres WebP di browser), salin URL/key | field gambar di semua form |

Menambah item baru (cabang, artikel, layanan, produk, testimoni, tim) itu didukung penuh:
artikel/layanan dengan slug baru otomatis mendapat halaman setelah build.

Katalog Treatment (`/katalog`) disusun dari 17 halaman katalog resmi VAL (berkas sumber di
`docs/katalog-sumber/`, tidak dipublikasikan karena memuat harga). Harga sengaja tidak
masuk ke data maupun halaman — tanyakan lewat WhatsApp/konsultasi.

Foto dokter (`/tim`) memakai `doctorPortrait` → `public/img/team/dokter.webp`
(sumber: `docs/mockups/Dokter.png`, dikonversi 1000×1250 JPEG). Ganti fotonya lewat field
**Foto** di koleksi *Tim & Dokter* atau ganti file `public/img/team/dokter.webp`.

## 4. Batasan yang diketahui

- Halaman publik statis: perubahan di Supabase baru tayang setelah build ulang (tombol Tayangkan).
- Kartu "Our Clinics" di homepage masih hardcode 3 cabang (mengikuti mockup) — daftar
  cabang lengkap, nav, dan footer sudah dinamis. Halaman `/cabang` selalu dinamis.
- Gambar dari Supabase Storage/upload lokal disajikan apa adanya (tanpa `srcset`); kompresi
  otomatis dilakukan di browser saat upload (maks 1600 px, WebP).
- Urutan item mengikuti waktu dibuat (belum ada drag-and-drop urutan).
- Menambah **jenis halaman/template baru** tetap butuh kode; CMS mengelola isi dari template yang ada.

## 5. Berkas terkait

- `content/cms.json` — data konten (juga file yang dibaca halaman publik)
- `src/lib/cms/config.ts` — definisi koleksi & field (sumber form admin + validasi)
- `src/lib/cms/store.ts` — backend lokal & Supabase
- `src/lib/cms/auth.ts`, `src/middleware.ts` — login & guard `/valadmin`
- `src/pages/valadmin/*`, `src/pages/api/valadmin/*` — UI admin & endpoint
- `supabase/schema.sql`, `scripts/pull-cms.mjs`, `scripts/push-cms.mjs`
- `.env.example`

## Keamanan

- `/valadmin` dan `/api/valadmin/*` selalu dicek sesi di middleware; tanpa sesi → redirect/401.
- Tulis ke Supabase hanya boleh untuk user authenticated (RLS); anon key hanya bisa baca.
- `SUPABASE_SERVICE_ROLE_KEY` hanya untuk script `cms:push` di mesin lokal — jangan pernah
  dimasukkan ke env Vercel atau kode klien.
- Jangan taruh rahasia di `content/cms.json` (file ini ikut build).
