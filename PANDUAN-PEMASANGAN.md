# Panduan Pemasangan — Posyandu Siklus Hidup

Aplikasi terdiri dari tiga bagian:

| Bagian | Isi | Tempat |
|---|---|---|
| **Data** | Google Sheet milik Puskesmas (warga, pemeriksaan, rujukan, PMT, rekap, pengguna) | Google Drive akun Puskesmas |
| **Server** | Kode di folder `apps-script/` | Apps Script yang menempel di Sheet tersebut |
| **Tampilan** | Isi folder `app/` | GitHub Pages (gratis) |

Kader, bidan, dan admin masuk dengan **akun Google**. Hanya email yang terdaftar di menu **Pengguna** yang bisa masuk. Sheet **tidak perlu dibagikan** ke siapa pun: aplikasi membaca dan menulis lewat server, sehingga NIK dan data kesehatan tidak terbuka.

Waktu pemasangan sekitar 45 menit. Siapkan satu akun Google khusus Puskesmas (misalnya `posyandu.pkmpanumbangan@gmail.com`), bukan akun pribadi, supaya data tidak ikut hilang bila petugas berganti.

---

## 1. Buat Google Sheet dan pasang kode server

1. Masuk ke akun Google Puskesmas, buka <https://sheets.new>, beri nama misalnya **Posyandu Siklus Hidup – Data**.
2. Menu **Ekstensi → Apps Script**. Editor kode terbuka di tab baru.
3. Klik ⚙️ **Setelan Project** (kiri), centang **Tampilkan file manifes "appsscript.json" di editor**.
4. Kembali ke **Editor** (ikon `< >`). Untuk setiap file di folder `apps-script/`:
   - `appsscript.json` → buka file yang sudah ada, ganti seluruh isinya.
   - `Code.gs` → buka file `Code.gs` yang sudah ada, ganti seluruh isinya.
   - `Auth.gs`, `Config.gs`, `Db.gs`, `Periksa.gs`, `Rekap.gs`, `Setup.gs`, `Users.gs`, `Warga.gs` → klik **＋ → Skrip**, beri nama persis tanpa `.gs`, tempel isinya.
5. Klik 💾 **Simpan**.
6. Pilih fungsi **`setup`** di daftar fungsi (atas), klik **▶ Jalankan**. Google meminta izin:
   - **Tinjau izin** → pilih akun Puskesmas → **Lanjutan** → **Buka … (tidak aman)** → **Izinkan**.
   - Peringatan "tidak aman" muncul karena skrip buatan sendiri belum diverifikasi Google. Ini normal.
7. Kembali ke tab Sheet. Sekarang ada sheet **Pengaturan, Pengguna, Posyandu, Warga, Pemeriksaan, Rujukan, KunjunganRumah, PMT, Rekap, Log**, dan menu baru **Posyandu Siklus Hidup**.
   - Akun yang menjalankan `setup` otomatis terdaftar sebagai **admin**.
   - Sheet **Posyandu** sudah berisi 31 Posyandu. Ubah, tambah, atau isi kolom **Aktif = Tidak** sesuai kondisi.

> Jangan mengganti judul kolom atau urutan sheet secara manual. Bila ada sheet yang terhapus, jalankan menu **Posyandu Siklus Hidup → 1. Siapkan sheet** (aman, tidak menghapus data).

## 2. Buat OAuth Client ID untuk login Google

1. Buka <https://console.cloud.google.com/> dengan akun Puskesmas → **Pilih project → Project baru** → nama `posyandu-siklus-hidup` → **Buat**.
2. Menu **APIs & Services → OAuth consent screen** (atau **Google Auth Platform → Branding**):
   - Jenis pengguna **External** → isi nama aplikasi **Posyandu Siklus Hidup**, email dukungan, email developer → simpan.
   - Pada **Audience / Publishing status**, klik **Publish app** (masuk ke *In production*). Aplikasi hanya meminta email & nama (tanpa scope sensitif), jadi **tidak perlu verifikasi Google**. Bila tetap *Testing*, hanya akun yang ditambahkan sebagai *test user* yang bisa masuk.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**, nama: `Posyandu web`.
   - **Authorized JavaScript origins**: isi alamat GitHub Pages Anda **tanpa garis miring dan tanpa nama repo**, contoh `https://puskesmaspanumbangan.github.io` (alamat ini didapat di langkah 5; bisa ditambahkan belakangan).
   - **Authorized redirect URIs**: kosongkan.
   - **Create** → salin **Client ID** (berakhiran `.apps.googleusercontent.com`).
4. Di Sheet, buka sheet **Pengaturan**, isi:
   - `GOOGLE_CLIENT_ID` → Client ID tadi.
   - `NAMA_PUSKESMAS` → nama Puskesmas.
   - `KONTAK_ADMIN` → nomor WA / email admin (tampil di menu Bantuan).

## 3. Deploy server sebagai Web App

1. Di editor Apps Script: **Terapkan (Deploy) → Deployment baru**.
2. ⚙️ Pilih jenis **Aplikasi web**:
   - Deskripsi: `v1`
   - Jalankan sebagai: **Saya (akun Puskesmas)**
   - Yang memiliki akses: **Siapa saja (Anyone)**
3. **Terapkan** → salin **URL aplikasi web** (berakhiran `/exec`).

"Siapa saja" diperlukan agar browser kader bisa memanggil server. Server tetap menolak setiap permintaan tanpa login Google yang sah dan email yang terdaftar.

**Setiap kali kode server diubah:** **Terapkan → Kelola deployment → ✏️ Edit → Versi: Versi baru → Terapkan**. URL tetap sama. Jangan membuat "Deployment baru", karena URL-nya berganti.

## 4. Isi `config.js`

Buka `app/config.js`, isi dua nilai:

```js
window.CONFIG = {
  API_URL: 'https://script.google.com/macros/s/XXXXXXXX/exec',
  CLIENT_ID: '1234567890-xxxxxxxx.apps.googleusercontent.com',
};
```

## 5. Terbitkan tampilan di GitHub Pages

1. Buat akun di <https://github.com> (boleh memakai email Puskesmas).
2. **New repository** → nama misalnya `posyandu` → **Public** → **Create**. GitHub Pages gratis hanya untuk repo publik. Repo hanya berisi tampilan; **tidak ada data warga** di dalamnya.
3. **Add file → Upload files** → seret **isi** folder `app/` (`index.html`, `styles.css`, `app.js`, `api.js`, `config.js`, `template_impor_warga.xlsx`, folder `img/`) → **Commit changes**.
   - Jangan unggah folder `apps-script/`, `dev/`, atau `prototype/`.
4. **Settings → Pages** → Source: **Deploy from a branch** → Branch **main**, folder **/ (root)** → **Save**.
5. Tunggu 1–2 menit. Alamat aplikasi: `https://NAMA-AKUN.github.io/posyandu/`.
6. Pastikan `https://NAMA-AKUN.github.io` sudah masuk **Authorized JavaScript origins** (langkah 2.3). Perubahan origin butuh beberapa menit sampai aktif.

## 6. Masuk pertama kali dan siapkan data

1. Buka alamat GitHub Pages → **Masuk dengan Google** dengan akun admin (akun yang menjalankan `setup`).
2. Menu **Pengguna → Tambah pengguna** untuk setiap kader dan bidan:
   - **Kader**: pilih tepat satu Posyandu.
   - **Bidan desa**: centang Posyandu binaannya. Bidan melihat sasaran KIA dan menindaklanjuti rujukan.
   - **Admin**: semua Posyandu, impor data, kelola pengguna.
   - Email harus akun Google (Gmail atau Google Workspace) yang dipakai orang tersebut di HP-nya.
3. Menu **Data Warga → Unduh template Excel** → isi → unggah. Sistem menampilkan pratinjau. Baris bermasalah (NIK bukan 16 digit, tanggal tidak terbaca, Posyandu salah) ditandai dan tidak ikut diimpor. NIK yang sudah ada akan diperbarui, bukan diduplikasi.
4. Kader juga bisa menambah warga satu per satu lewat **Cari Warga → Warga baru**.

## 7. Cara kerja sehari-hari

| Peran | Yang dilakukan |
|---|---|
| Kader | Cari warga (NIK/nama) → **Isi pemeriksaan**. Status gizi, tensi, dan skrining dihitung otomatis, lalu langsung masuk rekap. Riwayat bisa diubah atau dihapus dari profil warga. Isi **PMT** satu kali per bulan. Catat **kunjungan rumah** untuk sasaran yang tidak datang. |
| Bidan desa | Pantau ibu hamil, nifas (KF), dan neonatus (KN). Tindak lanjuti **Rujukan**: setiap pemeriksaan bertanda "Dirujuk", atau kunjungan rumah dengan tanda bahaya / "Lapor nakes", otomatis masuk ke sini. |
| Admin | Pantau dashboard dan kelengkapan input 31 Posyandu, unduh rekap (CSV, kolom sama dengan format rekap), kelola warga dan pengguna. |

**Kelengkapan input:** *Lengkap* = sudah ada pemeriksaan dan PMT bulan itu; *Sebagian* = pemeriksaan saja; *Belum* = belum ada pemeriksaan.

**Rekap** tersusun otomatis. Bila angka rekap terlihat tidak cocok (misalnya setelah data di Sheet diedit manual), jalankan menu Sheet **Posyandu Siklus Hidup → Hitung ulang rekap**.

## 8. Keamanan dan privasi

- **Jangan bagikan Google Sheet** kecuali ke admin yang memang perlu. Semua orang lain memakai aplikasi.
- Login memakai token Google yang diperiksa server. Sesi berlaku 6 jam, lalu pengguna diminta masuk lagi.
- Kader hanya menerima data warga Posyandunya, dan bidan hanya Posyandu binaannya. Batasan ini dicek di server, bukan hanya di tampilan.
- NIK ditampilkan tersamar (ikon 👁 untuk membuka).
- Sheet **Log** mencatat siapa mengubah apa dan kapan.
- Petugas berhenti → ubah statusnya menjadi **Nonaktif** di menu Pengguna. Sesinya langsung ditolak.
- Cadangan: tiap awal bulan, **File → Buat salinan** Sheet ke folder arsip di Drive akun Puskesmas.

## 9. Kapasitas dan batas Google

- Satu Google Sheet maksimal **10 juta sel**. Satu pemeriksaan = 1 baris × 20 kolom. Untuk 20.000 warga yang datang setiap bulan, itu sekitar 4,8 juta sel per tahun. Menu **Cek pengaturan** menampilkan jumlah baris. Bila mendekati 300.000 baris Pemeriksaan, hubungi pengembang untuk mengarsipkan data tahun lama.
- Penyimpanan diantrekan (LockService) supaya data tidak bertabrakan. Bila banyak kader menyimpan bersamaan, sebagian menunggu beberapa detik. Pesan "Server sedang sibuk" berarti cukup coba lagi.
- Kuota Apps Script akun Gmail gratis cukup untuk 31 Posyandu (sekitar 20.000 pemanggilan URL per hari; setiap login memakai satu).

## 10. Uji coba lokal (opsional, untuk pengembang)

Server tiruan di folder `dev/` menjalankan kode `apps-script/` yang sama dengan Sheet tiruan dan data contoh fiktif:

```bash
node dev/server.js --reset
```

Buka <http://localhost:4321>, lalu pilih email uji (kader / bidan / admin) di halaman masuk. Login uji memakai token palsu `dev:` yang pasti ditolak Google asli, jadi tidak berlaku di server sungguhan. Data uji tersimpan di `dev/data.json`; jangan diunggah ke mana pun.

## 11. Masalah yang sering muncul

| Gejala | Penyebab & solusi |
|---|---|
| Tombol Google tidak muncul / "origin_mismatch" | Alamat GitHub Pages belum ada di **Authorized JavaScript origins**, atau ditulis dengan `/posyandu` di belakang. Isi hanya `https://NAMA-AKUN.github.io`. |
| "Token bukan untuk aplikasi ini" | `GOOGLE_CLIENT_ID` di sheet Pengaturan berbeda dengan `CLIENT_ID` di `config.js`. |
| "Email … belum terdaftar" | Tambahkan email itu di menu **Pengguna** (admin). |
| "Jawaban server tidak terbaca" | `API_URL` salah, atau deployment tidak diset **Siapa saja**. Pastikan URL berakhiran `/exec`, bukan `/dev`. |
| Perubahan kode server tidak berpengaruh | Lupa membuat **Versi baru** di Kelola deployment (lihat langkah 3). |
| "Sheet … belum ada" | Jalankan menu **Posyandu Siklus Hidup → 1. Siapkan sheet**. |
| Angka rekap tidak cocok | Menu **Posyandu Siklus Hidup → Hitung ulang rekap**. |
| Hanya akun tertentu yang bisa masuk | OAuth consent screen masih **Testing**. Klik **Publish app**. |
