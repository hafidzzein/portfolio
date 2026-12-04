# Desain ulang beranda

Disetujui Hafidz, 2026-12-05 (ruangan: kolom yang melebar).

Tanda **(usulan)** berarti keputusan pembuat desain, bukan permintaan Hafidz. Boleh diubah.

## Tujuan dan alasan
Beranda sekarang terasa padat dan terlalu singkat, dan gambar pintu terasa kuno. Hafidz punya video referensi
(situs portofolio orang lain, `WhatsApp Video 2026-12-05 …mp4`, hanya di lokal) dan ingin mengambil: foto dengan
label yang bisa diklik jadi monokrom, link medsos di bagian awal, header atas, tata letak yang lebih lega, dan
bagian penutup. Empat ruangan tetap jadi inti beranda, dalam bentuk baru yang tetap cocok saat sertifikat
bertambah dan beragam.

## Bukan tujuan
- Layar loading, hujan karakter, galeri foto, testimoni, form pesan, suara latar.
- Menyalin kode, teks, atau gambar situs referensi. Yang diambil gaya dan pola.
- Mengubah isi halaman ruangan (hanya header-nya yang ikut berubah).
- Pindah framework, atau menambah layanan luar selain Google Fonts.

## Anti-tujuan (dianggap gagal walaupun jalan)
- Isi hilang atau tidak terbaca saat GSAP/CDN mati, saat "reduce motion", atau di HP.
- Angka atau klaim yang tidak berasal dari data.
- Tema terang rusak.

## Pendekatan
- **A (dipilih): rombak di kode yang ada** (HTML/CSS/JS + GSAP). Tema, tes, dan halaman ruangan tetap hidup.
- B: tulis ulang beranda dari nol. Tes, tema, dan animasi harus dibuat ulang.
- C: pindah ke React/Astro. Biaya besar untuk hasil tampilan yang sama.

Pengganti pintu (dipilih dari contoh visual): **B, kolom yang melebar**. Alternatif: daftar akordeon (A), bento (C).
Hafidz memilih B karena cocok untuk sertifikat yang beraneka ragam.

## Batasan
- Warna tetap tema emas-gelap/terang yang sekarang, plus warna tiap ruangan **(usulan; referensi monokrom)**.
- Tarikan lampu (ganti tema) dipertahankan; tidak ada tombol tema kedua **(usulan)**.
- Email tetap tersembunyi (`email: null`). Ajakan utama mengarah ke LinkedIn.
- Semua teks bahasa Inggris, seperti situs sekarang.
- `#doors`, `#story`, `#contact` tetap ada (halaman ruangan menautkan `index.html#doors`).

## Susunan beranda
```
header · 01 hero · 02 angka · 03 about · 04 ruangan · 05 my story · 06 penutup · footer
```
Tiap bagian punya label kecil bernomor (mis. `03 / ABOUT`) dan jarak vertikal yang lega (sekitar 120–160px di
desktop, 72–96px di HP) **(usulan angka)**. Judul: Inter tipis dengan kata penting memakai Instrument Serif miring.

## Header (semua halaman)
- Bilah mengambang berbentuk kapsul di tengah atas, latar blur.
- Isi: nama "Zein", Home, 4 ruangan, My story, Contact, jam Semarang, tombol "Say hi ↗" ke LinkedIn.
- Di beranda, menu yang tersorot mengikuti bagian yang sedang dibaca (Home / My story / Contact). Di halaman
  ruangan, ruangan itu yang tersorot.
- HP: kapsul berisi nama dan tombol Menu, seperti sekarang.
- Tarikan lampu tidak boleh tertimpa header **(usulan)**.

## 01 Hero
- Kiri: label `01 / PORTFOLIO '26`, nama lengkap besar dalam serif miring, baris
  "Aspiring *<peran>* · Semarang, Indonesia" dengan peran berganti dari `person.roles`
  (kata "Aspiring" **(usulan)** supaya tidak mengklaim sudah menjabat), satu kalimat `person.headline`,
  tombol "Let's talk" dan "See my work", lalu link **LinkedIn ↗** dan **GitHub ↗**.
- Kanan: kartu foto bersudut bulat dengan label: kiri atas `@hafidzzeinn`, kanan atas `01 · PORTRAIT`,
  bawah petunjuk.
- Foto: awalnya berwarna. Kursor di atas foto: pratinjau hitam-putih. Klik/tap/Enter: mengunci monokrom;
  klik lagi kembali berwarna. Label bawah ikut berubah ("Click for monochrome" / "Monochrome · click for color").
  Foto adalah tombol dengan `aria-pressed`. Pilihan tidak disimpan setelah halaman ditutup **(usulan)**.
- Efek parallax saat meninggalkan hero dipertahankan.

## 02 Angka singkat **(usulan)**
Empat kartu, semuanya dihitung dari data (termasuk impor LinkedIn): jumlah sertifikat, sertifikat Bloomberg,
jumlah posisi/kegiatan, jumlah bidang. Angka naik dari nol saat terlihat; tanpa animasi langsung tampil final.

## 03 About **(usulan, termasuk teksnya)**
Judul: "Turning numbers into *clear decisions*".
Teks: "I'm Ahmad Hafidz Zein, an accounting student at Universitas Diponegoro in Semarang. I work across four
areas: market and company analysis with Bloomberg training, data work in SQL, Python, R and Excel VBA,
accounting and auditing with practical AI skills, and organising events as a secretary at EECC FEB UNDIP."
Tombol: "Connect on LinkedIn ↗". Teks disimpan di `data.js`.

## 04 Ruangan: kolom yang melebar (menggantikan pintu)
- Judul "Pick a *room*".
- Desktop (lebar ≥ 900px dan punya hover): empat kolom setinggi sekitar 70vh, bergradasi ke warna ruangan.
  Satu kolom selalu terbuka (awal: Finance). Hover atau fokus keyboard membuka kolom lain.
- Tertutup: nomor dan nama vertikal. Terbuka: nama besar, ringkasan, jumlah sertifikat dan posisi, tombol
  "Enter room →", dan pratinjau.
- Pratinjau otomatis dari data: sampai 3 gambar sertifikat terbaru ditumpuk miring. Item tanpa gambar tidak
  membuat kotak kosong. Ruangan tanpa gambar sama sekali (sekarang Leadership) menampilkan sampai 3 posisi
  terbaru sebagai daftar. Sertifikat baru otomatis ikut muncul; urutan memakai tanggal item, dan item tanpa
  tanggal yang terbaca ditaruh paling akhir **(usulan)**. Sertifikat dari impor LinkedIn belum punya gambar, jadi
  menambah hitungan tetapi baru muncul di pratinjau setelah gambarnya ditambahkan.
- Seluruh kolom adalah satu link ke halaman ruangan. Saat diklik: kolom membesar dan warna ruangan menutupi
  layar sebentar, lalu pindah. Tombol Back harus mengembalikan beranda normal (tanpa lapisan tertinggal).
- HP, layar sempit, atau tanpa hover: kartu ditumpuk vertikal, semuanya terbuka, satu tap masuk.
- Animasi pintu dan urutan scroll yang menahan halaman (pin) **dihapus**. Diganti animasi masuk biasa.

## 05 My story
Logika tetap. Hanya jarak, label, dan gaya judul yang diseragamkan.

## 06 Penutup
- Teks berjalan raksasa: "ANALYZING THE FUTURE •" **(usulan kalimat)**.
- Latar bintang berkelip halus (diam saat reduce motion). Di tema terang, titik gelap samar.
- Judul "Let's build something *together*."
- Kartu "pass" berisi nama, "Accounting @ UNDIP", Semarang; miring mengikuti kursor; klik membuka LinkedIn.
  Efek sobek-tiket dari referensi tidak dibuat **(usulan)**.
- Tombol utama "Connect on LinkedIn ↗", lalu GitHub; "Download CV" muncul kalau PDF sudah ada; email muncul
  hanya kalau diisi.
- Footer: LinkedIn, GitHub, © nama.

## Pengujian
- Tes pintu (urutan scroll, lineup, daun pintu, zoom) diganti tes kolom: urutan dan href, buka lewat hover dan
  keyboard, klik pindah halaman, Back bersih, tumpukan di HP, tampil tanpa GSAP.
- Tes baru: toggle monokrom, link medsos di hero, angka sama dengan hitungan data, sorotan header, link penutup.
- Tes lama lain tetap lulus; `tools/bump_version.py` dijalankan setelah aset berubah.
- Dicek visual di browser: desktop dan HP, tema gelap dan terang.

## Pengiriman
Dikerjakan di cabang terpisah. Tidak ada push ke situs live tanpa Hafidz melihat hasilnya dan memintanya.

## Diserahkan ke pembangun
Nama kelas CSS, durasi dan easing animasi, ukuran huruf, cara menggambar bintang, pembagian file JS/CSS.
