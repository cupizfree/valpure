# Placeholder assets

Semua foto di situs ini **placeholder berlisensi**, bukan fotografi brand VALPURE.
Tidak ada wajah hasil AI. Tidak ada foto before/after yang mengaku pasien asli.

Tukar gambar: ganti file di `public/img/`, perbarui entri di `src/data/images.ts`.
Layout tidak perlu disentuh — manifest itu satu-satunya tempat path gambar hidup.
Regenerate tabel ini: `node scripts/placeholder-md.mjs`.

Baris `/img/parity/*` adalah set aset CUP-11: sudah dipotong ke rasio slot mockup
881 px (lihat `docs/mockups/parity-map.md` §12). Pasangan before/after di set itu
berasal dari **satu frame yang sama** (crop rapat vs crop longgar), bukan hasil
treatment — jangan dipakai untuk klaim hasil.

| File | Ukuran | Dipakai di | Pemilik | Lisensi | Sumber |
|---|---|---|---|---|---|
| `/img/hero.jpg` | 1400×2100 px, 383 KB | /index | Shixart1985 | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Woman_applying_serum_on_her_face_closeup.jpg |
| `/img/about-clinic.jpg` | 1600×1068 px, 537 KB | /index | Shixart1985 | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Interior_view_of_modern_beauty_salon.jpg |
| `/img/skincare-band.jpg` | 1600×1067 px, 168 KB | /index | Shixart1985 | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Woman_applies_skin_cream_at_home_closeup.jpg |
| `/img/treatment-facial.webp` | 1200×800 px, 63 KB | /index | Gloow europe | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Korean_Gloow_Facial_at_Gloow_Beauty_Treatment.webp |
| `/img/treatment-slimming.jpg` | 1200×800 px, 216 KB | /index | Basile Morin | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Spa_massage_parlor_in_Amantaka_luxury_Resort_%26_Hotel_in_Luang_Prabang_Laos.jpg |
| `/img/treatment-laser.jpg` | 1200×1600 px, 277 KB | /index | ELIZABETH XIONG | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Interior_of_Snow_Clinic_Ansan_branch_in_March_2026.jpg_03.jpg |
| `/img/treatment-eyelash.jpg` | 1200×1411 px, 299 KB | /index | SRozenbaum | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Eyelash_Extension_Picture.jpg |
| `/img/treatment-pmu.jpg` | 1200×795 px, 188 KB | /index | Lelê Breveglieri from Suzano | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Homa_Manicure_(7884456250).jpg |
| `/img/clinic-purwokerto.jpg` | 1200×1600 px, 406 KB | /cabang, /index | ELIZABETH XIONG | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Interior_of_Snow_Clinic_Ansan_branch_in_March_2026.jpg |
| `/img/clinic-banyumas.jpg` | 1200×1600 px, 228 KB | /cabang, /index | ELIZABETH XIONG | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Interior_of_Snow_Clinic_Ansan_branch_in_March_2026.jpg_01.jpg |
| `/img/clinic-karawang.jpg` | 1200×1600 px, 423 KB | /cabang, /index | ELIZABETH XIONG | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Interior_of_Snow_Clinic_Ansan_branch_in_March_2026.jpg_04.jpg |
| `/img/clinic-solo.jpg` | 1200×1600 px, 345 KB | /cabang, /index | ELIZABETH XIONG | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Interior_of_Snow_Clinic_Ansan_branch_in_March_2026.jpg_05.jpg |
| `/img/clinic-kroya.jpg` | 1200×801 px, 238 KB | /cabang | Shixart1985 | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Interior_view_of_modern_beauty_salon.jpg |
| `/img/parity/hero-portrait.jpg` | 1600×701 px, 50 KB | /index (hero, 881×386) | Arina Krasnikova | Pexels License | https://www.pexels.com/photo/7752623/ |
| `/img/parity/about-clinic-lobby.jpg` | 1600×822 px, 289 KB | /index (about, 397×204) | Basile Morin | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Lobby_of_the_hotel_Crowne_Plaza_Vientiane.jpg |
| `/img/parity/skincare-still-life.jpg` | 1600×429 px, 100 KB | /index (band skincare, 881×236) | Polina Kovaleva | Pexels License | https://www.pexels.com/photo/8102290/ |
| `/img/parity/treatment-facial.jpg` | 1200×818 px, 71 KB | /index (kartu treatment 1, 157×107) | Gustavo Fring | Pexels License | https://www.pexels.com/photo/3985354/ |
| `/img/parity/treatment-slimming.jpg` | 1200×818 px, 78 KB | /index (kartu treatment 2, 157×107) | KoolShooters | Pexels License | https://www.pexels.com/photo/6628701/ |
| `/img/parity/treatment-laser.jpg` | 1200×818 px, 45 KB | /index (kartu treatment 3, 157×107) | Kerim Eveyik | Pexels License | https://www.pexels.com/photo/16032305/ |
| `/img/parity/treatment-eyelash.jpg` | 1200×818 px, 140 KB | /index (kartu treatment 4, 157×107) | N. Voitkevich | Pexels License | https://www.pexels.com/photo/5128234/ |
| `/img/parity/treatment-pmu.jpg` | 1200×818 px, 97 KB | /index (kartu treatment 5, 157×107) | Shiny Diamond | Pexels License | https://www.pexels.com/photo/3762434/ |
| `/img/parity/clinic-purwokerto.jpg` | 1600×547 px, 153 KB | /index (kartu cabang 1, 191×64) | ELIZABETH XIONG | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Interior_of_Snow_Clinic_Ansan_branch_in_March_2026.jpg |
| `/img/parity/clinic-banyumas.jpg` | 1600×547 px, 68 KB | /index (kartu cabang 2, 191×64) | ELIZABETH XIONG | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Interior_of_Snow_Clinic_Ansan_branch_in_March_2026.jpg_01.jpg |
| `/img/parity/clinic-karawang.jpg` | 1600×547 px, 86 KB | /index (kartu cabang 3, 191×64) | ELIZABETH XIONG | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Interior_of_Snow_Clinic_Ansan_branch_in_March_2026.jpg_03.jpg |
| `/img/parity/clinic-solo.jpg` | 1600×547 px, 240 KB | /index (kartu cabang 4, 191×64) | ELIZABETH XIONG | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Interior_of_Snow_Clinic_Ansan_branch_in_March_2026.jpg_04.jpg |
| `/img/parity/ba-salsa-before.jpg` | 1000×784 px, 97 KB | /index (testimoni Salsa, panel before 89×69) | Shiny Diamond | Pexels License | https://www.pexels.com/photo/3762405/ |
| `/img/parity/ba-salsa-after.jpg` | 1000×784 px, 93 KB | /index (testimoni Salsa, panel after 89×69) | Shiny Diamond | Pexels License | https://www.pexels.com/photo/3762405/ |
| `/img/parity/ba-rina-before.jpg` | 1000×784 px, 90 KB | /index (testimoni Rina, panel before 89×69) | Anna Nekrashevich | Pexels License | https://www.pexels.com/photo/6475978/ |
| `/img/parity/ba-rina-after.jpg` | 1000×784 px, 87 KB | /index (testimoni Rina, panel after 89×69) | Anna Nekrashevich | Pexels License | https://www.pexels.com/photo/6475978/ |
| `/img/parity/ba-dewi-before.jpg` | 1000×784 px, 73 KB | /index (testimoni Dewi, panel before 89×69) | Ron Lach | Pexels License | https://www.pexels.com/photo/9253774/ |
| `/img/parity/ba-dewi-after.jpg` | 1000×784 px, 70 KB | /index (testimoni Dewi, panel after 89×69) | Ron Lach | Pexels License | https://www.pexels.com/photo/9253774/ |

## Aturan yang mengikat

- Setiap entri di `src/data/images.ts` wajib `placeholder: true` dan punya `credit` yang tampil di halaman.
- Kredit wajib tetap tampil selama fotonya masih stok. Hapus kredit hanya saat diganti foto brand sendiri.
- Foto before/after: dilarang menampilkan dua wajah berbeda seolah satu pasien. Placeholder sekarang tidak dipakai untuk klaim hasil.
