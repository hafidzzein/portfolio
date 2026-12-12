# Portfolio · Ahmad Hafidz Zein

Website portfolio pribadi bertema **Midnight Gold**. Isinya 5 "ruangan" (Finance, Data, Audit, AI, Leadership) dalam kolom yang melebar, masing-masing dengan hero bertema sendiri, kartu sertifikat terbaru (ringkas, dua kolom zig-zag juga di HP), pita dan kartu tools (daftarnya di `tools` pada `data.js`), tiket penutup yang bisa disobek untuk menulis pesan kolaborasi lewat LinkedIn, saklar matahari-bulan di header buat ganti tema gelap/terang dengan warna baru yang melebar dari saklar, dan timeline "How I got here".

Dibuat pakai HTML, CSS, dan JavaScript biasa, plus [GSAP](https://gsap.com) untuk animasi dan [Lenis](https://lenis.darkroom.engineering) untuk scroll halus di desktop. Tidak perlu install apa pun untuk menjalankannya.

## Cara melihat website

Dobel klik `index.html`, dan website langsung terbuka di browser.

> Font dan library animasi diambil dari internet. Kalau sedang offline, website tetap tampil lengkap tapi tanpa animasi.

## Cara mengganti isi dan placeholder

**Semua teks, link, dan gambar ada di satu file: [`assets/js/data.js`](assets/js/data.js).** File HTML tidak perlu disentuh.

- Setiap `PH("...")` adalah placeholder. Di website, placeholder tampil sebagai kotak bergaris putus-putus emas.
- Untuk menggantinya, hapus `PH("...")` lalu tulis nilai aslinya di antara tanda kutip.
- Gambar disimpan di folder `assets/img/`. Format **.webp** atau **.jpg** paling ringan.

Contoh, mengisi CV:

```js
// sebelum
cv: PH("CV PDF"),
// sesudah
cv: "assets/cv-hafidz.pdf",
```

Tombol **Download CV** baru muncul setelah `person.cv` diisi, misalnya `cv: "assets/cv-hafidz.pdf"`. Email sengaja disembunyikan (`person.links.email: null`); isi dengan alamat kalau mau ditampilkan. Foto hero ada di `assets/img/profile.jpg`.

### Daftar semua placeholder

| Path di `data.js` | Yang perlu diisi |
|---|---|
| `person.cv` | File CV (PDF) |

Angka dalam `fields[N]` dihitung dari 0: `0` = Finance, `1` = Data, `2` = Audit, `3` = AI, `4` = Leadership. `items[N]` adalah urutan item di bidang itu.

**Mau menambah sertifikat atau pengalaman?** Salin satu baris `cert(...)` atau `role(...)` di bidang yang sesuai, lalu ubah isinya. Untuk menambah peristiwa di timeline, salin satu baris di bagian `timeline`.

- Tiga isian terakhir `cert(...)` boleh dikosongkan, berurutan: link verifikasi (menampilkan tombol **Verify**), nama file gambar sertifikat yang ditaruh di `assets/img/certs/`, dan `code`. Kalau mau mengisi yang belakang saja, tulis `null` di depannya.
- `code` adalah kode pendek di tombol papan terminal Finance, misalnya `"BMC"`. Kalau kosong, dipakai kode otomatis (`C1`, `C2`, dst.).
- Dua isian terakhir `role(...)` adalah `start` dan `end`: bulan mulai dan selesai dalam format `"YYYY-MM"`. Bagan Gantt di Leadership digambar dari keduanya, jadi wajib diisi di sana. Teks tanggal yang tampil tetap isian `date`.

### Tampilan tiap ruangan

`display` di tiap bidang menentukan bentuk bagian sertifikat (`certs`) dan pengalaman (`roles`):

| Nilai | Dipakai di | Hasilnya |
|---|---|---|
| `"grid"` | `certs` atau `roles` | Kartu biasa |
| `"terminal"` | `certs` | Papan terminal, satu tombol per sertifikat (Finance) |
| `"ticker"` | `roles` | Pengalaman jadi teks berjalan di dalam terminal; hanya bersama `certs: "terminal"` |
| `"workpapers"` | `certs` | Kertas kerja bernomor yang bisa diklik; distempel **VERIFIED** kalau ada link verifikasi, **ON FILE** kalau tidak (Audit) |
| `"chat"` | `certs` | Percakapan: tiap sertifikat jadi pertanyaan dan jawaban yang diketik saat di-scroll; jawaban bisa diklik untuk membuka detail dan link verifikasi (AI) |
| `"folders"` | `roles` | Map arsip dengan kalender per bulan (Leadership) |

Hero tiap ruangan (warna latar, gambar di kanan, strip di bawah) diatur di `field.js` (`motifHTML`, `stripHTML`) dan `field.css` (`.field-hero[data-room="..."]`), berdasarkan `id` bidang. Gambar Data dan strip Leadership dihitung dari isi `data.js`, jadi ikut berubah sendiri. Bidang dengan `id` baru tetap tampil dengan warna pintunya, hanya tanpa gambar dan strip.

Proyek SQL di bidang Data punya `lab`: daftar pertanyaan untuk **SQL Lab** di dalam kartu proyek. Tiap entri berisi `question` (tab), `sql`, `title`, `note`, `scale` (`"0-100"` atau `"-1..1"`), `rows` (`[label, keterangan, nilai]`), dan `takeaway`. Query dan angkanya harus sama dengan README repo proyek. Proyek tanpa `lab` menampilkan gambar dari isian `image` di bingkai monitor.

## Impor dari LinkedIn

1. Di LinkedIn: **Settings & Privacy → Data privacy → Get a copy of your data**, pilih data sertifikat dan posisi.
2. Taruh `Certifications.csv` dan `Positions.csv` di folder **di luar project**, misalnya `Downloads\linkedin`.
3. Jalankan:
   ```powershell
   python tools/import_linkedin.py "$HOME\Downloads\linkedin"
   ```
4. Untuk tiap item baru, pilih ruangannya, lewati (`s`), atau berhenti (`q`). Link verifikasi hanya dipasang kalau kamu jawab `y` setelah membukanya dan memastikan tidak ada data pribadi.
5. Cek halamannya di browser, lalu commit dan push seperti biasa.

Hasil impor masuk ke `assets/js/data.linkedin.js` (`data.js` tidak diubah). Untuk membatalkan atau mengubah item impor, edit file itu lalu jalankan `python tools/bump_version.py`. Item yang dilewati diingat di `.linkedin-skip.json`; hapus file itu supaya ditawarkan lagi. Gambar sertifikat dan timeline tetap ditambah manual.

## Cara menjalankan tes

Butuh Python 3 dengan pytest dan Playwright:

```powershell
python -m pip install -r requirements-dev.txt
python -m playwright install chromium
python -m pytest -v
```

## Cara online-kan di GitHub Pages (gratis)

1. Buat repository baru di GitHub, misalnya `portfolio`.
2. Hubungkan folder ini lalu push:
   ```powershell
   git remote add origin https://github.com/hafidzzein/portfolio.git
   git push -u origin main
   ```
3. Di GitHub, buka **Settings → Pages**. Pada *Build and deployment*, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu **Save**.
4. Tunggu 1–2 menit. Website akan tampil di `https://hafidzzein.github.io/portfolio/`.

> Video referensi (`*.mp4`) dan folder `.superpowers/` sengaja tidak ikut di-push (ada di `.gitignore`).

### Setiap kali update website

Kalau kamu mengubah file apa pun di `assets/js/` atau `assets/css/` (termasuk `data.js`), jalankan ini **sebelum commit**:

```powershell
python tools/bump_version.py
```

Skrip ini menempelkan penanda versi (`?v=...`) ke semua link CSS/JS di keenam halaman. GitHub Pages membuat browser menyimpan file selama 10 menit. Tanpa penanda baru, pengunjung bisa mendapat campuran file lama dan baru, dan animasinya bisa mati. Kalau lupa, tes `tests/test_asset_version.py` akan gagal dan mengingatkanmu.

Lalu commit dan push seperti biasa:

```powershell
git add -A
git commit -m "update isi"
git push
```

## Struktur file

```
index.html                  halaman utama (hero, angka, about, ruangan, timeline, penutup)
finance.html, data.html, audit.html,
ai.html, leadership.html    halaman tiap ruangan
audit-ai.html               pengalih untuk link lama ruangan "Audit & AI" (ke audit.html)
404.html, sitemap.xml         halaman "tidak ditemukan" (mandiri, tanpa path relatif) dan peta situs; robots.txt sengaja tidak ada karena situs proyek tidak bisa menaruhnya di root domain
assets/js/data.js           SEMUA ISI WEBSITE (edit di sini)
assets/js/*.js              logika (navbar, tema, transisi tema, bagian beranda, timeline, halaman bidang, atraksi ruangan di rooms.js)
assets/css/*.css            tampilan
assets/js/gallery.js, gallery.css  bagian "Events & milestones"; foto & keterangannya di data.js (gallery), file foto di assets/img/gallery/
assets/js/intro.js, extras.js  layar pembuka (kartu pass jatuh, sekali per tab), cincin kembali-ke-atas, Quick Jump (Ctrl/Cmd+K atau "/")
assets/img/                 taruh foto & gambar di sini
tools/make_og.py            gambar preview saat link dibagikan (assets/img/og.jpg); jalankan lagi kalau foto atau logo ganti
tools/bump_version.py       perbarui penanda versi CSS/JS sebelum push
tests/                      tes otomatis
```
