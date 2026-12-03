# Portfolio · Ahmad Hafidz Zein

Website portfolio pribadi bertema **Midnight Gold**. Isinya 4 "pintu" (Finance, Data, Audit & AI, Leadership), tali lampu buat ganti tema gelap/terang dengan efek tinta, dan timeline "Let's go back in time".

Dibuat pakai HTML, CSS, dan JavaScript biasa, plus [GSAP](https://gsap.com) untuk animasi dan [Lenis](https://lenis.darkroom.engineering) untuk scroll halus di desktop. Tidak perlu install apa pun untuk menjalankannya.

## Cara melihat website

Dobel klik `index.html`, dan website langsung terbuka di browser.

> Font dan library animasi diambil dari internet. Kalau sedang offline, website tetap tampil lengkap tapi tanpa animasi.

## Cara mengganti isi dan placeholder

**Semua teks, link, dan gambar ada di satu file: [`assets/js/data.js`](assets/js/data.js).** File HTML tidak perlu disentuh.

- Setiap `PH("...")` adalah placeholder. Di website, placeholder tampil sebagai kotak bergaris putus-putus emas.
- Untuk menggantinya, hapus `PH("...")` lalu tulis nilai aslinya di antara tanda kutip.
- Gambar disimpan di folder `assets/img/`. Format **.webp** atau **.jpg** paling ringan.

Contoh, foto di bagian hero:

```js
// sebelum
photo: { src: PH("Your photo (no background)"), alt: "Portrait of Ahmad Hafidz Zein" },
// sesudah
photo: { src: "assets/img/hafidz.webp", alt: "Portrait of Ahmad Hafidz Zein" },
```

Tombol **Download CV** baru muncul setelah `person.cv` diisi, misalnya `cv: "assets/cv-hafidz.pdf"`. Alamat email juga baru tampil sebagai link setelah `person.links.email` diisi.

### Daftar semua placeholder

| Path di `data.js` | Yang perlu diisi |
|---|---|
| `person.photo.src` | Foto kamu, sebaiknya tanpa background (PNG/WebP transparan) |
| `person.cv` | File CV (PDF) |
| `person.links.email` | Alamat email untuk kontak |
| `fields[0].items[0].image.src` | Sertifikat Bloomberg Market Concepts |
| `fields[0].items[1].image.src` | Sertifikat Bloomberg Finance Fundamentals |
| `fields[0].items[2].image.src` | Sertifikat Bloomberg Spreadsheet Analysis |
| `fields[0].items[3].image.src` | Sertifikat ESG |
| `fields[0].items[4].image.src` | Bloomberg Global Trading Challenge 2026 |
| `fields[1].items[0].image.src` | Screenshot proyek Student Mental Health Analysis |
| `fields[1].items[1].image.src` | Sertifikat Excel VBA Training Program |
| `fields[1].items[2].image.src` | Sertifikat Intermediate SQL |
| `fields[1].items[3].image.src` | Sertifikat Joining Data in SQL |
| `fields[2].items[0].date` | Tanggal proyek ClearAudit |
| `fields[2].items[0].details` | Detail ClearAudit: masalah, fitur, teknologi, hasil |
| `fields[2].items[0].link` | Link atau repo ClearAudit |
| `fields[2].items[0].image.src` | Screenshot ClearAudit |
| `fields[2].items[1].title` | Nama kredensial dari Wharton |
| `fields[2].items[1].date` | Tanggal kredensial Wharton |
| `fields[2].items[1].image.src` | Sertifikat Wharton |
| `fields[2].items[2].title` | Nama kredensial dari UIUC |
| `fields[2].items[2].date` | Tanggal kredensial UIUC |
| `fields[2].items[2].image.src` | Sertifikat UIUC |
| `fields[2].items[3].image.src` | Sertifikat AI Strategy |
| `fields[2].items[4].image.src` | Sertifikat Large Language Models for Business |
| `fields[2].items[5].image.src` | Sertifikat Generative AI for Business |
| `fields[2].items[6].image.src` | Sertifikat Introduction to AI for Work |
| `fields[2].items[7].image.src` | Sertifikat Software Development with Claude Code |
| `timeline[13].year` | Tahun masuk UNDIP (angka, misalnya `2024`, tanpa tanda kutip) |

Angka dalam `fields[N]` dihitung dari 0: `0` = Finance, `1` = Data, `2` = Audit & AI, `3` = Leadership. `items[N]` adalah urutan item di bidang itu.

**Mau menambah sertifikat atau pengalaman?** Salin satu baris `cert(...)` atau `role(...)` di bidang yang sesuai, lalu ubah isinya. Untuk menambah peristiwa di timeline, salin satu baris di bagian `timeline`.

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

Skrip ini menempelkan penanda versi (`?v=...`) ke semua link CSS/JS di kelima halaman. GitHub Pages membuat browser menyimpan file selama 10 menit. Tanpa penanda baru, pengunjung bisa mendapat campuran file lama dan baru, dan animasinya bisa mati. Kalau lupa, tes `tests/test_asset_version.py` akan gagal dan mengingatkanmu.

Lalu commit dan push seperti biasa:

```powershell
git add -A
git commit -m "update isi"
git push
```

## Struktur file

```
index.html                  halaman utama (hero, pintu, timeline, kontak)
finance.html, data.html,
audit-ai.html, leadership.html   halaman di balik tiap pintu
assets/js/data.js           SEMUA ISI WEBSITE (edit di sini)
assets/js/*.js              logika (navbar, tema, efek tinta, pintu, timeline, halaman bidang)
assets/css/*.css            tampilan
assets/img/                 taruh foto & gambar di sini
tools/bump_version.py       perbarui penanda versi CSS/JS sebelum push
tests/                      tes otomatis
docs/superpowers/           dokumen desain & rencana kerja
```
