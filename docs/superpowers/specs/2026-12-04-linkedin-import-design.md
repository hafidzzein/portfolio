# Impor sertifikat dan posisi dari ekspor LinkedIn (CSV)

Disetujui Hafidz, 2026-12-04 (pilihan A).

## Tujuan
Setelah LinkedIn diperbarui, Hafidz menjalankan satu perintah untuk memasukkan item baru ke situs,
tanpa mengedit `data.js` dengan tangan. Bukan sinkron otomatis, dan tidak ada scraping.

## Pendekatan
- **A (dipilih):** item impor disimpan di `assets/js/data.linkedin.js` yang hanya ditulis skrip.
  `data.js` tidak disentuh.
- B: skrip mengedit `data.js` langsung. Rawan merusak isi tulisan tangan.
- C: skrip mencetak baris untuk ditempel. Aman, tetapi kerja manual.

## Perilaku
- `python tools/import_linkedin.py <folder>` membaca `Certifications.csv` dan `Positions.csv`.
  Folder ekspor harus di luar project supaya tidak ikut ter-push.
- Hanya item yang belum ada yang ditawarkan. Sertifikat dicocokkan lewat judul; posisi lewat judul dan bulan mulai.
- Per item: pilih ruangan, lewati, atau berhenti. Item yang dilewati diingat di `.linkedin-skip.json` (tidak di-git).
- Kolom lain (nomor lisensi, lokasi) diabaikan.
- Link verifikasi tidak dipasang kecuali dijawab `y` setelah diperiksa sendiri. `klc2.kemenkeu.go.id` selalu ditolak.
- Deskripsi yang memuat email atau nomor telepon dibuang.
- Setelah menulis, skrip menjalankan `bump_version`. Tidak ada commit atau push otomatis.
- Gambar sertifikat dan timeline tidak diimpor.
- Item baru diletakkan di atas item sejenis. Isian yang tidak dikenal atau rusak dilewati oleh situs.

## Tes
Tes situs mematikan item impor (`window.PF_NO_LINKEDIN`), supaya angka di tes tidak berubah tiap kali impor.
Nama kolom CSV mengikuti format ekspor LinkedIn yang umum; perlu dicocokkan dengan file asli.
