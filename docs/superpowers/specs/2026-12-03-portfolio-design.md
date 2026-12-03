# Design: Portfolio pribadi Ahmad Hafidz Zein ("Midnight Gold")

Tanggal: 2026-12-03 · Status: draf, menunggu persetujuan

## 1. Maksud dan alasannya

Hafidz (mahasiswa Akuntansi UNDIP, arah karier Financial & Business Analyst) ingin
website portfolio pribadi yang terasa "wah" seperti dua reels Instagram yang dia
simpan, tapi isinya tentang dirinya. Website ini bukan tugas kuliah. Fungsinya
etalase pribadi yang bisa dibagikan, misalnya ke rekruter atau lewat LinkedIn.

Referensi (dua video di root folder ini):
- **Video 1** (`WhatsApp Video ... 10.14.39 AM.mp4`): portfolio "Rishi" bertema gelap
  dan emas, berisi hero dengan kartu peran yang berganti, tali lampu untuk ganti tema,
  4 pintu bidang, timeline "Let's go back in time", CTA kontak, dan efek zoom masuk
  pintu ke halaman bidang.
- **Video 2** (`... 10.14.40 AM.mp4`): transisi dark/light dengan efek tinta yang
  menyebar dari titik klik.

## 2. Tujuan, non-tujuan, anti-tujuan

**Tujuan**
- Satu website portfolio statis yang menampilkan Hafidz lewat 4 bidang ("pintu"):
  Finance, Data, Audit & AI, Leadership.
- Interaksi khas yang meniru semangat video 1 (pintu, tali lampu, timeline scroll)
  ditambah transisi tinta dari video 2.
- Mudah diedit Hafidz sendiri: ganti teks, foto, dan proyek tanpa membongkar kode.
- Bisa di-hosting gratis di GitHub Pages.

**Non-tujuan**
- Tidak ada backend, CMS, login, atau form yang mengirim data. Kontak cukup tautan.
- Tidak ada 3D sungguhan (Three.js/WebGL).
- Tidak multi-bahasa. Hanya Bahasa Inggris.

**Anti-tujuan (gagal walau "jalan")**
- Terlihat seperti template desainer yang menutupi substansi finance/data Hafidz.
- Berat atau patah-patah di laptop biasa atau HP.
- Placeholder tampil seolah data asli. Semua placeholder harus jelas ditandai dan
  terkumpul di satu tempat.
- Menyalin aset, teks, atau identitas visual portfolio "Rishi" atau "Codemure" apa
  adanya. Yang diambil hanya konsep interaksinya.

## 3. Batasan

- Stack: **HTML + CSS + JavaScript biasa**, animasi pakai **GSAP + ScrollTrigger** dari
  CDN. Tanpa Node, tanpa build step. Membuka `index.html` langsung di browser harus jalan.
- Hosting target: GitHub Pages (Hafidz punya akun GitHub: `hafidzzein`).
- Pemilik ingin hasil visual maksimal. Skill `ui-ux-pro-max` boleh dipakai saat
  implementasi untuk keputusan detail tipografi, spasi, dan preset animasi.
- Konten asli belum tersedia (foto, screenshot ClearAudit, file sertifikat). **Semua
  pakai placeholder** dulu.

## 4. Pendekatan yang dipertimbangkan

| Pendekatan | Trade-off | Keputusan |
|---|---|---|
| **A. HTML/CSS/JS + GSAP** | Paling simpel, tanpa build, gratis di-hosting, mudah diedit. File bisa memanjang kalau konten bertambah. | **Dipilih Hafidz** |
| B. React (Vite) + Framer Motion | Rapi berbasis komponen. Butuh Node dan build, berlebihan untuk satu portfolio. | Ditolak |
| C. Framer/Webflow (no-code) | Cepat. Efek custom (tali lampu, tinta) sulit, dan domain sendiri berbayar. | Ditolak |

Gaya visual: dari tiga mockup (`.superpowers/brainstorm/visual-style.html`), Hafidz
memilih **A · Midnight Gold** untuk desain dan warna. Alternatif B (Editorial Ivory)
dan C (Terminal Finance) tidak dipakai.

## 5. Yang sudah diputuskan

### 5.1 Tampilan (diputuskan Hafidz, gaya A)
- Latar gelap (#0e0e10) dengan cahaya radial hangat. Aksen emas #c9a54a, teks krem #ece6d8.
- Font sans-serif tebal untuk judul (mockup memakai Inter. Pasangan final boleh
  disempurnakan builder dalam nuansa yang sama).
- Pintu berwarna: Finance biru tua (#1f3a6b), Data ungu keabuan (#4a3d5c),
  Audit & AI hijau sage (#5a7a63), Leadership oranye bata (#a4532a). Plakat emas dan gagang emas.
- Acuan visual hero ada di mockup A pada file di atas.

### 5.2 Struktur halaman (diputuskan bersama)
**Halaman utama** (`index.html`, satu halaman panjang yang di-scroll):
1. **Navbar** (sticky): logo "Hafidz Zein" · Home · Finance · Data · Audit & AI ·
   Leadership · My story · Contact · jam lokal "Semarang · HH:MM" (WIB, live).
2. **Hero**: "Hi, I'm Hafidz." / "I am a" lalu kartu bergaya kalender spiral yang
   berganti peran: Financial Analyst → Business Analyst → Data Analyst → Auditor
   (berulang). Ada foto (placeholder), tombol "Let's talk" (ke Contact) dan
   "See my work" (ke Pintu), serta tali lampu di kanan atas.
3. **Pintu** ("Magic happens behind the doors"). Perilakunya mengikuti video 1
   (detik ±4–9):
   - **Tahap 1, digerakkan scroll:** section di-*pin*. Satu pintu besar tampil di tengah
     dengan panel ringkasan di sebelah kanan, berisi nama bidang dan 4–5 poin skill/item.
     Setiap porsi scroll, pintu berganti ke bidang berikutnya (Finance → Data →
     Audit & AI → Leadership) dan panelnya ikut berganti. Indikator kecil "1/4" boleh ditambahkan.
   - **Tahap 2:** setelah pintu keempat, keempat pintu tampil berjajar (seperti mockup A)
     sebagai pilihan akhir, lalu pin dilepas.
   - **Klik/tap pintu** (di tahap mana pun) menjalankan zoom ke gagang dan pindah ke
     halaman bidang. Satu klik langsung masuk, tanpa klik dua kali.
   - **HP:** tanpa pin. Tiap pintu tampil berurutan ke bawah sebagai kartu (pintu
     kecil + ringkasan), sehingga ringkasan tetap terbaca dan tap langsung masuk.
   - **Keyboard/screen reader:** tiap pintu adalah tautan biasa ke halaman bidangnya,
     dengan ringkasan sebagai teks yang ikut terbaca.
4. **Timeline** ("Let's go back in time"): angka tahun besar di kiri yang berganti
   saat scroll (2026 → 2025 → tahun masuk UNDIP), dan daftar peristiwa di kanan.
5. **Kontak** ("Got a project? Let's talk."): tautan LinkedIn, GitHub, email.
   **Nomor HP tidak ditampilkan.**
6. Footer sederhana.

**Halaman bidang** (satu per pintu): judul bidang, deskripsi singkat, kartu proyek
atau item dengan mockup layar, chip skill, dan tombol "Back to the doors" (kembali ke
bagian Pintu di halaman utama).

### 5.3 Tema terang dan gelap (usul Claude, disetujui tanpa koreksi)
- Default: **gelap**.
- Tarik tali lampu (klik atau seret ke bawah, juga bisa lewat keyboard sebagai tombol)
  untuk beralih tema. Mode terang memakai krem hangat dengan aksen emas yang sama.
- Transisi tema pakai **efek tinta menyebar dari titik tali** (konsep video 2),
  dibuat dengan canvas 2D atau SVG mask, bukan WebGL.
- Pilihan tema disimpan di `localStorage`.

### 5.4 Konten (dari LinkedIn Hafidz, diambil 2026-12-03)
**Identitas**: Ahmad Hafidz Zein, Accounting Student @ Universitas Diponegoro,
Semarang. Headline: Aspiring Financial & Business Analyst, Bloomberg Certified, SQL,
Python, Excel. LinkedIn: linkedin.com/in/hafidzzeinn. GitHub: github.com/hafidzzein.

**Pintu Finance**
- 4 sertifikasi Bloomberg: Market Concepts, Finance Fundamentals, Spreadsheet Analysis, ESG
- Bloomberg Global Trading Challenge 2026
- Bloomberg Training (FEB UNDIP): Mar–Mei 2026 dan Mei 2026; workshop Bloomberg Lab
  Sep 2025–Mar 2026 (ESG, Company Analysis, Bond & Rates, Intro Python)
- Bootcamp Technical Analysis Basic (Nov 2025–Mar 2026)

**Pintu Data**
- Proyek: *Student Mental Health Analysis* (SQL/PostgreSQL, DataCamp Workspace).
  Datanya 286 mahasiswa dan 50 variabel. Social connectedness adalah korelasi
  terkuat dengan depresi (r = −0.54), lalu acculturative stress (r = 0.41).
  Repo: github.com/hafidzzein/sql-datacamp-project
- Skill: SQL, Python, R, Excel VBA (Excel VBA Training Program, Lab DSS UNDIP, Nov 2026)
- Sertifikat DataCamp: Intermediate SQL, Joining Data in SQL

**Pintu Audit & AI**
- Proyek: *ClearAudit*, AI-powered expense & compliance tracker (**detail, screenshot,
  dan link masih placeholder**)
- Kredensial akuntansi dan audit dari Wharton dan UIUC (**nama persisnya placeholder**)
- DataCamp: AI Strategy, LLMs for Business, Generative AI for Business,
  Intro to AI for Work, Software Development with Claude Code

**Pintu Leadership**
- Secretary, EECC FEB UNDIP (Feb–Nov 2025)
- Secretary, EFEST & EFP (Agt–Sep 2025)
- Secretary, Anjangsana Fakultas (Apr–Mei 2025)
- Equipment Staff, Anjangsana Universitas (Sep–Nov 2025)
- Equipment Coordinator, Company Visit (Apr 2025)

**Timeline**: dibangun dari item-item di atas, dikelompokkan per tahun (2026, 2025,
dan tahun masuk UNDIP sebagai placeholder).

### 5.5 Placeholder (keputusan Hafidz: pakai placeholder dulu)
Foto hero, screenshot ClearAudit dan link-nya, gambar sertifikat, nama kredensial
Wharton/UIUC, tahun masuk UNDIP, alamat email kontak, dan file CV untuk diunduh
(kalau ada). Semua placeholder harus terlihat jelas sebagai placeholder di halaman
(misalnya kotak bergaris putus-putus dengan label) dan didaftarkan di satu tempat.

## 6. Keputusan Claude (bisa dikoreksi)
- **Semua konten di satu file data** (misalnya `data.js`, berisi objek JS biasa) yang
  dibaca halaman. Mengganti placeholder cukup mengubah file itu dan folder gambar.
  Dipilih objek JS, bukan JSON + fetch, supaya tetap jalan dibuka langsung dari file.
- **Halaman bidang sebagai file HTML terpisah** (misalnya `finance.html`) yang memakai
  CSS/JS bersama. Lebih mudah dipahami dan diedit daripada routing di satu halaman.
- **Responsif**: di HP, pintu tersusun 2×2 atau satu kolom, animasi scroll
  disederhanakan, dan tali lampu tetap bisa diketuk.
- **Aksesibilitas**: `prefers-reduced-motion` mematikan animasi berat (tinta dan zoom
  diganti fade), elemen interaktif bisa diakses keyboard, kontras teks terjaga.
- **Navbar dan tema di halaman bidang**: navbar yang sama, tali lampu dan tema ikut
  tampil (pilihan tema terbawa lewat `localStorage`). Link bidang di navbar langsung
  ke halaman bidangnya, bukan scroll ke pintu.
- **Item yang bukan proyek** (sertifikat di Finance, peran di Leadership) tampil
  sebagai kartu sederhana (judul, penerbit/organisasi, tanggal, 1–2 baris deskripsi,
  gambar sertifikat placeholder). Kartu besar dengan mockup layar khusus untuk proyek
  (SQL Mental Health, ClearAudit).
- **Timeline** hanya menampilkan tahun yang punya isi. Tahun masuk UNDIP tampil
  sebagai placeholder bertanda sampai diisi.
- **Performa**: tanpa library selain GSAP, gambar dioptimalkan (WebP), dan target
  terasa mulus di laptop kelas menengah.

## 7. Diserahkan ke builder
- Struktur folder dan nama file persis (selain prinsip di bagian 6).
- Pasangan font final, ukuran, dan spasi, asal tetap dalam nuansa mockup A.
- Cara menggambar pintu (CSS murni, SVG, atau gambar) dan detail animasi zoom.
- Algoritma efek tinta, asal tanpa WebGL dan menghormati reduced-motion.
- Teks ringkasan bidang (copywriting singkat dalam Bahasa Inggris berdasarkan konten di 5.4).
- Langkah deploy ke GitHub Pages (cukup instruksi, deploy sebenarnya dilakukan Hafidz).
