# Beranda: pita tools dan bagian sertifikat

Disetujui Hafidz, 2026-12-05. Tanda **(usulan)** berarti keputusan pembuat desain, bukan permintaan Hafidz.

## Tujuan dan alasan
Dari video referensi detik 20–27, Hafidz menyukai dua hal: tools yang berputar, serta bentuk dan tata letak kartu
yang cocok untuk sertifikat. Beranda sekarang belum menampilkan tools maupun sertifikat secara langsung.

## Bukan tujuan
- Mengubah halaman ruangan (terminal, kertas kerja, grid tetap).
- Menu header baru **(usulan; header sudah penuh)**.
- Menyalin kode, teks, atau gambar situs referensi.

## Anti-tujuan
- Mengaku memakai tool yang tidak ada di data.
- Isi hilang saat GSAP/CDN mati, "reduce motion", atau di HP. Tema terang rusak.

## Pendekatan
Tempat kartu sertifikat: A semua halaman ruangan (seragam, atraksi ruangan hilang), B hanya grid ruangan Data
(tidak seragam), **C bagian baru di beranda (dipilih Hafidz)**: ruangan tidak berubah, kartu besar dipakai untuk
sedikit sertifikat.

## Susunan beranda
`01 hero · 02 angka · 03 about · 04 ruangan · 05 sertifikat · 06 tools · 07 my story · 08 penutup` **(usulan urutan)**

## 05 Sertifikat
- Judul "Proof of the *work*" **(usulan)**.
- Filter pil dengan jumlah dari data: All, Finance, Data, Audit & AI. Ruangan tanpa sertifikat tidak muncul.
- Menampilkan 6 sertifikat terbaru dari filter aktif **(usulan angka)**, urut tanggal (`lib.itemTime`).
- Dua kolom zig-zag: kolom kanan turun sekitar 64px. HP: satu kolom.
- Kartu gelap bersudut bulat: gambar di atas dengan label mono "01 · Finance · 2026" dan "Verify ↗" (kalau ada
  link); di bawahnya penerbit (mono), judul serif miring, deskripsi maksimal 2 baris, tag.
- Klik kartu membuka dialog detail yang sudah ada. "Verify" membuka halaman kredensial.
- Sertifikat tanpa gambar tampil sebagai kartu teks, tanpa kotak kosong.
- Di bawah: tautan "See all N in <ruangan> →" untuk filter aktif; pada All, tautan ke tiap ruangan.
- Sertifikat baru (data.js atau impor LinkedIn) ikut muncul otomatis.

## 06 Tools
- Pita logo selebar layar yang berjalan terus ke samping, tidak berhenti saat disorot; logo abu-abu, berwarna
  saat disorot. Pita hanya hiasan (disembunyikan dari pembaca layar). Reduce motion: diam.
- Judul "Tools I *work with*" **(usulan)**, filter pil per ruangan dengan jumlah.
- Kartu per tool: ikon, "Inspect ↗", ruangan (mono), nama serif miring, jumlah sertifikat/pengalaman/proyek.
  Klik membuka daftar item yang memakai tool itu.
- Daftar tool disimpan di `data.js` **(usulan isi)**: Python, SQL, PostgreSQL, R, Excel, Excel VBA,
  Bloomberg Terminal, Claude Code. Pemakaian dihitung dari tag item (cert "Software Development with Claude Code"
  mendapat tag `Claude Code`). Tool tanpa item pemakai tidak ditampilkan.
- Logo disimpan lokal di `assets/img/tools/`: Python, R, PostgreSQL, Claude dari Simple Icons (lisensi CC0, SVG
  kecil, sekitar 1–5 KB per file). SQL, Excel, VBA, Bloomberg memakai ikon huruf buatan sendiri.

## Pengujian
Tes untuk: urutan bagian, filter dan jumlah, 6 terbaru, kartu tanpa gambar, dialog, tautan ruangan, jumlah
pemakaian tool, pita berjalan dan diam saat reduce motion, tumpukan di HP, tampil tanpa GSAP. Tes lama tetap
lulus; `tools/bump_version.py` dijalankan; dicek di browser (desktop, HP, gelap, terang).

## Pengiriman
Tidak ada push ke situs live sebelum Hafidz melihat hasilnya atau memintanya.

## Diserahkan ke pembangun
Nama kelas, ukuran, kecepatan pita, animasi masuk, pembagian file.

## Tambahan, disetujui Hafidz 2026-12-05 ("kerjakan pakai sonnet")
Desain di atas disetujui, termasuk unduhan logo. Tambahan dari Hafidz:
- **DataCamp dan Coursera** ikut di pita dan kartu tools (dihitung dari penerbit item). Logo dari Simple Icons (CC0).
- **My story: bintang kecil jatuh** (video detik 50–57), warna emas tema web. Reduce motion / tanpa GSAP: bintang diam.
- **Kartu penutup bisa disobek** (video detik 71–74): kartu jadi tiket dengan sobekan di kanan. Geser sobekan ke
  samping (atau klik / Enter) → sobekan lepas, ada serpihan, lalu **form kolaborasi** muncul. Menutup form
  mengembalikan sobekan. Badan kartu tetap membuka LinkedIn. Ada juga tombol "Send a message" **(usulan)**.
- **Form: dikirim lewat LinkedIn saja** (pilihan Hafidz). Isi: nama*, perusahaan/organisasi, topik, pesan* (maks
  1000). Tombol "Copy & open LinkedIn": isian disalin jadi teks, LinkedIn dibuka; pengunjung menempel sendiri. Form
  menjelaskan ini, termasuk bahwa yang belum terhubung perlu kirim permintaan koneksi (catatan maks 300 karakter).
  Tidak ada data yang dikirim ke layanan mana pun, dan email Hafidz tidak ditampilkan. Kolom email pengunjung
  tidak ada, karena balasannya lewat LinkedIn **(usulan)**.

## Urutan kerja
1. `lib.js`: `allCerts`, `toolUsage`, `collabText` (tes unit dan tes halaman dulu, harus gagal).
2. `showcase.js` + `showcase.css`: sertifikat, tools.
3. `closing.js` (+ css yang sama): bintang jatuh, sobekan, form.
4. Tes penuh, cek browser.

## Tambahan kedua, disetujui Hafidz 2026-12-05
- Tali ganti tema dihapus, diganti **saklar matahari–bulan** di kapsul header (dipilih dari tiga contoh). Efek tinta menyebar dari saklar.
- **Pick a room di HP dan tablet** berperilaku seperti laptop: satu ruangan terbuka; tap pertama membuka, tap kedua masuk.
  HP (di bawah 700px) tersusun ke bawah, tablet menyamping.
