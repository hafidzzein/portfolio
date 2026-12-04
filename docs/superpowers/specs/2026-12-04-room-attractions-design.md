# Design: Satu atraksi di tiap ruangan

Tanggal: 2026-12-04 · Status: menunggu persetujuan Hafidz
Mockup yang disetujui: `.superpowers/brainstorm/1536-1796382840/content/rooms-attractions.html` (lokal, tidak di-commit)

## 1. Maksud dan alasannya

Halaman utama situs sudah kaya efek: kartu peran berputar, hero berlapis, pintu 3D,
timeline tahun, dan transisi tema tinta. Sebaliknya, empat halaman di balik pintu
hanya berisi grid kartu yang seragam (misalnya 13 sertifikat di Audit & AI). Isi
terbanyak justru tampil paling datar, dan itulah yang terasa membosankan.

Hafidz memilih **arah B**: tiap ruangan mendapat satu "atraksi" interaktif yang
menonjolkan kemampuannya di bidang itu. Dari mockup, keempat atraksi disukai dan
dipakai semua. Dari tiga cara pemasangan, Hafidz memilih **A: atraksi menggantikan
kartu** di ruangannya.

## 2. Tujuan, non-tujuan, anti-tujuan

**Tujuan**
- Finance, Audit & AI, dan Leadership tidak lagi berupa grid kartu seragam.
- Proyek SQL bisa "dijalankan" pengunjung, bukan sekadar gambar grafik.
- Tiap atraksi menunjukkan sesuatu yang tidak terlihat dari kartu: hasil analisis
  (Data), kredensial yang bisa diperiksa (Finance, Audit), dan peran yang dipegang
  bersamaan (Leadership).

**Non-tujuan**
- Halaman utama tidak diubah.
- Grid 13 sertifikat di ruangan Data tetap seperti sekarang (hanya kartu proyeknya yang berubah).
- Tidak ada library baru, 3D sungguhan, atau build step.

**Anti-tujuan (gagal walau "jalan")**
- Ada angka, harga, atau klaim yang tidak berasal dari data asli. Semua angka SQL
  harus sama persis dengan README repo `hafidzzein/student-mental-health-sql`.
- Meniru identitas Bloomberg (logo, nama produk sebagai merek tampilan). Yang diambil
  hanya gaya warna terminal.
- Gambar sertifikat yang sudah dipasang jadi tidak bisa dilihat sama sekali.
- Berat atau patah-patah di laptop biasa atau HP; ada scroll horizontal di HP.
- Isi tidak bisa dibaca dengan keyboard atau pembaca layar.
- Menautkan halaman verifikasi yang menampilkan data pribadi (lihat kasus Kemenkeu).

## 3. Batasan

- HTML + CSS + JavaScript biasa, GSAP + ScrollTrigger dari CDN, tanpa build.
- Semua isi di `assets/js/data.js`; komponen hanya membaca data.
- Halaman harus tetap berfungsi tanpa GSAP (ada tes `test_field_page_no_gsap`):
  tanpa GSAP, atraksi tampil dalam keadaan akhir yang statis tapi tetap bisa dipakai.
- `prefers-reduced-motion` (lewat `PF.animEnabled()`) mematikan efek ketik, pita
  berjalan, animasi cap, dan scrub otomatis; isinya langsung tampil.
- Setelah mengubah `assets/js` atau `assets/css`, jalankan `python tools/bump_version.py`.
- Tes: pytest + Playwright dan suite unit `tests/unit/`. Kerjakan dengan TDD.
- Bahasa isi situs tetap Inggris.

## 4. Pendekatan yang dipertimbangkan

| Pendekatan | Trade-off | Keputusan |
|---|---|---|
| **A. Atraksi menggantikan kartu** | Halaman ringkas, tanpa isi ganda. Pekerjaan paling banyak; gambar sertifikat baru terlihat setelah diklik. | **Dipilih Hafidz** |
| B. Atraksi ditambahkan di atas, kartu lama tetap | Paling aman. Halaman makin panjang, isi ganda, grid membosankan tetap ada. | Ditolak |
| C. Campuran (Data dan Leadership seperti A, Finance dan Audit atraksi + grid kecil) | Gambar sertifikat langsung terlihat. Grid tetap ada di dua ruangan. | Ditolak |

Arah atraksinya juga dipilih dari tiga: A (rak sertifikat interaktif), **B (satu
atraksi per ruangan, dipilih)**, C (mode rekruter 60 detik).

## 5. Yang sudah diputuskan (dari mockup yang disetujui)

### 5.1 Data · SQL Lab (menggantikan gambar grafik di kartu proyek)
- Kartu proyek tetap ada (judul, deskripsi, chip, tombol "View project"), tapi area
  monitor berisi gambar diganti SQL Lab.
- Empat tab pertanyaan, dengan query dan angka dari README repo:
  1. *Does length of stay matter?* Stres budaya per lama tinggal 1–4 tahun:
     72.80 (n=95), 77.67 (n=39), 78.00 (n=46), 87.71 (n=14). Kelompok 5+ tahun
     (1–3 orang) tidak ditampilkan, dan alasannya disebut.
  2. *International vs domestic*: stres budaya 75.56 (n=201) vs 62.84 (n=67);
     depresi 8.04 vs 8.61 disebut di kesimpulan.
  3. *Does Japanese help?*: Low 76.65 (n=91), Average 75.45 (n=85), High 72.00 (n=25).
  4. *What links to depression?*: korelasi −0.54 (social connectedness) dan +0.41
     (acculturative stress), skala −1 sampai +1 dengan sumbu nol di tengah.
- Pilih tab: query asli diketik otomatis, lalu batang grafik tumbuh dan satu kalimat
  kesimpulan muncul. Tab pertama aktif saat halaman dibuka.
- Batang selalu mulai dari nol (tanpa sumbu terpotong). Nilai tampil sebagai teks.
- Pertanyaan ke-4 memuat catatan "Correlation, not causation".

### 5.2 Finance · papan ala terminal (menggantikan grid Certificates dan Experience)
- Panel hitam bergaris amber: bar atas "ZEIN · FINANCE" + jam Semarang (WIB), baris
  perintah "> CREDENTIALS GO", daftar kode fungsi di kiri, panel detail di kanan.
- Enam sertifikat jadi kode: BMC, BFF, BSA, ESG, CORP, STRT.
- Klik kode: panel detail menampilkan nama, penerbit, tanggal, cakupan, status
  "CERTIFIED", link **Verify ↗**, dan **gambar sertifikatnya**.
- Kode pertama (BMC) terpilih saat halaman dibuka.
- Empat pelatihan (role) berjalan di pita bawah: periode, nama, penyelenggara, dan topiknya.
- Tanpa logo Bloomberg dan tanpa harga atau data pasar apa pun.

### 5.3 Audit & AI · kertas kerja yang dicap (menggantikan grid Certificates)
- Ke-13 sertifikat jadi kertas kerja bernomor WP-01 sampai WP-13, berlatar kertas bergaris.
- Saat kertas masuk layar, kertas itu dicap: **VERIFIED** untuk sertifikat yang punya
  link verifikasi, dan **ON FILE** untuk yang tidak punya (pajak Kemenkeu). Ada tanda
  centang auditor dan penghitung "Vouched x / 13" di atas.
- Urutan kertas mengikuti urutan di `data.js`.
- Klik kertas membuka detail: gambar sertifikat, penerbit, tanggal, deskripsi, dan link Verify (kalau ada).

### 5.4 Leadership · bagan setahun di EECC (menggantikan grid Experience)
- Bagan waktu Feb–Nov 2025, satu baris per peran (5 peran), bar sesuai bulan mulai dan selesai.
- Garis emas (playhead) bergerak; peran yang aktif di bulan itu menyala, dan teks
  "Sep 2025 · 3 roles at once" diperbarui.
- Di mockup playhead digerakkan slider. Di situs, playhead bergerak mengikuti scroll,
  dan slider tetap ada untuk keyboard dan HP.
- Klik bar menampilkan deskripsi peran itu (organisasi, periode, deskripsi) di bawah bagan.
  Saat halaman dibuka, belum ada bar yang dipilih.

## 6. Keputusan Claude (bisa dikoreksi)

**Struktur kode**
- Satu file baru `assets/js/rooms.js` berisi `PF.rooms.sqlLab`, `PF.rooms.terminal`,
  `PF.rooms.workpapers`, `PF.rooms.gantt`, dan `PF.rooms.openDetail` (dialog bersama).
  Gaya di file baru `assets/css/rooms.css`. Keduanya dimuat di keempat halaman bidang.
- `field.js` memilih tampilan per bagian berdasarkan field `display` di `data.js`:
  `fields[].display = { certs: "terminal" | "workpapers" | "grid", roles: "ticker" | "gantt" | "grid" }`.
  Bawaan `"grid"`, sehingga ruangan Data tetap seperti sekarang. Proyek dengan field
  `lab` menampilkan SQL Lab sebagai ganti gambar.

**Perubahan data (`data.js`)**
- Proyek SQL mendapat `lab: [{ question, sql, title, note, scale: "0-100" | "-1..1", rows: [[label, sub, value]], takeaway }]`
  berisi persis angka di 5.1. Field `image` proyek dihapus, dan file
  `assets/img/sql-mental-health.svg` dihapus karena isinya pindah ke tab ke-4.
- Sertifikat Finance mendapat `code` (BMC, BFF, BSA, ESG, CORP, STRT).
- Peran mendapat `start` dan `end` berformat `"YYYY-MM"` untuk bagan; teks `date`
  yang tampil tetap. Rentang bulan bagan dihitung dari data, bukan ditulis tetap.

**Detail tampilan**
- Dialog detail memakai `<dialog>` bawaan browser: tertutup dengan Esc, klik di luar,
  atau tombol tutup, dan fokus kembali ke elemen yang membukanya.
- Gambar sertifikat di detail memakai `loading="lazy"` dan `object-fit: contain`.
- Pita berjalan Finance berhenti saat disorot atau difokus. Pita itu hanya hiasan
  (`aria-hidden`); daftar pelatihan yang sama tersedia sebagai daftar tersembunyi
  visual untuk pembaca layar.
- Cap kertas kerja dipicu ScrollTrigger (`once`). Tanpa GSAP atau dengan
  reduced-motion, semua kertas langsung tampil sudah dicap dan penghitung langsung penuh.
- Playhead bagan di layar ≥768px di-scrub oleh ScrollTrigger selama bagan melintasi
  layar; di HP dan tanpa GSAP hanya slider. Teks jumlah peran aktif memakai `aria-live="polite"`.
- Warna aksen tiap atraksi mengikuti warna pintunya (`--door`), dan semuanya punya
  versi tema terang. Panel terminal tetap gelap di kedua tema.

**Aksesibilitas dan keyboard**
- Tab SQL Lab: `role="tablist"`, panah kiri/kanan berpindah tab.
- Kode terminal: tombol dengan `aria-pressed`, panah atas/bawah berpindah.
- Kertas kerja dan bar bagan: tombol yang membuka detail.
- Semua grafik juga menampilkan nilainya sebagai teks.

**Tes (ditulis lebih dulu, lalu dilihat gagal)**
- Unit: angka `lab` sama dengan README (ditulis tetap di tes); kode Finance unik;
  semua peran punya `start` ≤ `end`; tidak ada link verifikasi ke domain yang
  menampilkan data pribadi (klc2).
- Playwright per ruangan: tab SQL mengganti judul dan nilai; klik kode menampilkan
  link Verify dan gambar; jumlah kertas 13 dan penghitung mencapai 13 setelah
  di-scroll; slider bagan di Apr dan Sep 2025 menunjukkan 3 peran aktif.
- Lintas ruangan: tanpa GSAP tetap berfungsi, reduced-motion langsung ke keadaan
  akhir, tidak ada scroll horizontal di lebar 375px, dialog bisa ditutup dengan Esc
  dan fokus kembali.
- Tes lama disesuaikan: jumlah item per halaman, tes gambar sertifikat (sekarang di
  dalam detail), dan tes gambar grafik SQL (diganti tes SQL Lab).

## 7. Diserahkan ke builder
- Algoritma efek ketik dan durasinya, asal total di bawah ±1,5 detik per query.
- Detail visual (ukuran, bayangan, warna tema terang) dalam nuansa mockup.
- Pembagian fungsi di dalam `rooms.js` dan nama class CSS.
- Teks kalimat kesimpulan SQL Lab boleh dirapikan, asal angkanya tetap sama.
- Pemotongan nama panjang di daftar kode terminal dan kertas kerja di HP.
