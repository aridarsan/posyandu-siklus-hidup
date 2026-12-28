# Panduan Pemasangan — SIPUSPA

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

1. Masuk ke akun Google Puskesmas, buka <https://sheets.new>, beri nama misalnya **SIPUSPA – Data**.
2. Menu **Ekstensi → Apps Script**. Editor kode terbuka di tab baru.
3. Klik ⚙️ **Setelan Project** (kiri), centang **Tampilkan file manifes "appsscript.json" di editor**.
4. Kembali ke **Editor** (ikon `< >`). Untuk setiap file di folder `apps-script/`:
   - `appsscript.json` → buka file yang sudah ada, ganti seluruh isinya.
   - `Code.gs` → buka file `Code.gs` yang sudah ada, ganti seluruh isinya.
   - `Auth.gs`, `Cache.gs`, `Config.gs`, `Db.gs`, `Hasil.gs`, `Periksa.gs`, `Rekap.gs`, `Setup.gs`, `Users.gs`, `Warga.gs` → klik **＋ → Skrip**, beri nama persis tanpa `.gs`, tempel isinya.
5. Klik 💾 **Simpan**, lalu buka file **Setup** di daftar kiri.
6. Di bilah atas editor, ubah pilihan fungsi menjadi **`setup`** (bukan `onOpen`, `doGet`, atau `myFunction`), klik **▶ Jalankan**. Google meminta izin:
   - **Tinjau izin** → pilih akun Puskesmas → **Lanjutan** → **Buka … (tidak aman)** → **Izinkan**.
   - Peringatan "tidak aman" muncul karena skrip buatan sendiri belum diverifikasi Google. Ini normal. Setelah diizinkan, klik **▶ Jalankan** lagi bila setup belum berjalan.
   - Berhasil bila **Log eksekusi** berisi `✓ Sheet Pengaturan` … `✓ Sheet Log` dan **Eksekusi selesai**. Bila ada error, lihat tabel di bagian 11.
7. Kembali ke tab Sheet dan **muat ulang halaman (F5)**. Sekarang ada sheet **Pengaturan, Pengguna, Posyandu, Warga, Pemeriksaan, Rujukan, KunjunganRumah, PMT, Rekap, Target, Log**, dan menu baru **SIPUSPA**.
   - Akun yang menjalankan `setup` otomatis terdaftar sebagai **admin**.
   - Sheet **Posyandu** sudah berisi 31 Posyandu. Ubah, tambah, atau isi kolom **Aktif = Tidak** sesuai kondisi.

> Jangan mengganti judul kolom atau urutan sheet secara manual. Bila ada sheet yang terhapus, jalankan menu **SIPUSPA → 1. Siapkan sheet** (aman, tidak menghapus data).

## 2. Buat OAuth Client ID untuk login Google

1. Buka <https://console.cloud.google.com/> dengan akun Puskesmas → **Pilih project → Project baru** → nama `posyandu-siklus-hidup` → **Buat**.
2. Menu **APIs & Services → OAuth consent screen** (atau **Google Auth Platform → Branding**):
   - Jenis pengguna **External** → isi nama aplikasi **SIPUSPA**, email dukungan, email developer → simpan.
   - Pada **Audience / Publishing status**, klik **Publish app** (masuk ke *In production*). Aplikasi hanya meminta email & nama (tanpa scope sensitif), jadi **tidak perlu verifikasi Google**. Bila tetap *Testing*, hanya akun yang ditambahkan sebagai *test user* yang bisa masuk.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**, nama: `Posyandu web`.
   - **Authorized JavaScript origins**: isi alamat GitHub Pages Anda **tanpa garis miring dan tanpa nama repo**, yaitu `https://aridarsan.github.io` (alamat ini didapat di langkah 5; bisa ditambahkan belakangan).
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

Repo <https://github.com/aridarsan/posyandu-siklus-hidup> sudah dibuat dan GitHub Pages sudah aktif. Workflow `.github/workflows/pages.yml` otomatis menerbitkan folder `app/` setiap ada perubahan di branch `main`.

1. Di repo, buka `app/config.js` → ✏️ **Edit** → isi seperti langkah 4 → **Commit changes**.
2. Tab **Actions**: tunggu proses **Terbitkan app ke GitHub Pages** bercentang hijau (1–2 menit).
3. Alamat aplikasi: <https://aridarsan.github.io/posyandu-siklus-hidup/>
4. Pastikan `https://aridarsan.github.io` sudah ada di **Authorized JavaScript origins** (langkah 2.3).

Repo publik hanya berisi kode dan data contoh fiktif. Data warga asli tidak pernah masuk repo.

## 6. Masuk pertama kali dan siapkan data

1. Buka alamat GitHub Pages → **Masuk dengan Google** dengan akun admin (akun yang menjalankan `setup`).
2. Menu **Pengguna → Tambah pengguna** untuk setiap kader dan bidan:
   - **Kader**: pilih tepat satu Posyandu.
   - **Bidan desa**: centang Posyandu binaannya. Bidan melihat sasaran KIA dan menindaklanjuti rujukan.
   - **Admin**: semua Posyandu, impor data, kelola pengguna.
   - Email harus akun Google (Gmail atau Google Workspace) yang dipakai orang tersebut di HP-nya.
3. Menu **Data Warga → Unduh template Excel** → isi → unggah. Sistem menampilkan pratinjau. Baris bermasalah (NIK bukan 16 digit, tanggal tidak terbaca, Posyandu salah) ditandai dan tidak ikut diimpor. NIK yang sudah ada akan diperbarui, bukan diduplikasi.
   - **Pengukuran awal (opsional)** di template: Tgl Ukur, BB, TB/PB, LiLA, Lingkar Kepala, Lingkar Perut, Tekanan Darah, Gula Darah, Hb, BB Lahir, dan PB Lahir. Datanya tampil di riwayat warga dengan tanda **Data awal** dan tidak menambah rekap kedatangan, ekspor SIGIZI, atau lembar Hasil Posyandu.
   - Semua kolom itu boleh kosong atau diisi sebagian. Bila **Tgl Ukur** kosong, pengukuran dianggap dilakukan **akhir bulan lalu** dan di riwayat ditandai "tgl perkiraan". Isi tanggalnya bila pengukurannya lebih lama, supaya naik/tidak naik balita tidak keliru.
   - Naik/tidak naik (N/T) balita hanya dibandingkan dengan penimbangan **bulan sebelumnya**. Jadi, supaya langsung terpakai, isi Tgl Ukur dengan bulan tepat sebelum pemeriksaan pertama di aplikasi.
   - Bila bulan itu sudah punya pemeriksaan di aplikasi, pengukuran awalnya dilewati. Mengimpor ulang memperbarui data awal yang lama.
4. Kader juga bisa menambah warga satu per satu lewat **Warga → Warga baru**.

## 7. Cara kerja sehari-hari

| Peran | Yang dilakukan |
|---|---|
| Kader | Cari warga (NIK/nama) → **Isi pemeriksaan**. Status gizi, tensi, dan skrining dihitung otomatis, lalu langsung masuk rekap. Riwayat bisa diubah atau dihapus dari profil warga. Isi **PMT** satu kali per bulan. Catat **kunjungan rumah** untuk sasaran yang tidak datang. |
| Bidan desa | Pantau ibu hamil, nifas (KF), dan neonatus (KN). Tindak lanjuti **Rujukan**: setiap pemeriksaan bertanda "Dirujuk", atau kunjungan rumah dengan tanda bahaya / "Lapor nakes", otomatis masuk ke sini. |
| Admin | Pantau dashboard dan kelengkapan input 31 Posyandu, unduh rekap (CSV, kolom sama dengan format rekap), kelola warga dan pengguna. |

**Kelengkapan input:** *Lengkap* = sudah ada pemeriksaan dan PMT bulan itu; *Sebagian* = pemeriksaan saja; *Belum* = belum ada pemeriksaan.

**Target indikator** diisi admin di sheet **Target**, kolom **Target (%)** (contoh `80`). Untuk indikator masalah (stunting, KEK, hipertensi) isi batas maksimalnya. Kosongkan bila belum ada target. Dashboard membaca angka ini saat pengguna masuk.

**Memperbarui kode server:** tempel ulang file `.gs` yang berubah, lalu **Terapkan → Kelola deployment → Edit → Versi baru**. Sheet atau kolom baru (misalnya sheet Target, kolom Nama Kader) dibuat otomatis; data lama tidak berubah.

**Rekap** tersusun otomatis. Bila angka rekap terlihat tidak cocok (misalnya setelah data di Sheet diedit manual), jalankan menu Sheet **SIPUSPA → Hitung ulang rekap**.

### Kolom pemeriksaan di Google Sheet

Sheet **Pemeriksaan** menyimpan setiap isian form di kolomnya sendiri: BB, PB/TB, LiLA, LK, Tensi, GDS, LP, Hb, lalu Cara Ukur, Kunjungan Neonatal/Nifas, Tanda Bahaya, Perkembangan, Gejala TBC, Sedang Sakit, Pelayanan, Kelas Ibu Balita, MBG, BB Pra-hamil, TB Ibu, TTD, PMT Bumil KEK, Kelas Ibu Hamil, skrining jiwa, PUMA, Skor AKS, SKILAS, Edukasi, dan Catatan.

- Semua isian **boleh kosong**. Kader cukup mengisi yang diperiksa; formulir hanya ditolak bila tidak ada satu isian pun.
- Kolom yang tidak berlaku untuk kelompok sasaran itu dibiarkan kosong (misalnya SKILAS untuk balita).
- Kolom **Data** dan **Hasil** (JSON) tetap ada untuk aplikasi; jangan dihapus.
- Setelah memperbarui kode server, jalankan menu **SIPUSPA → Hitung ulang rekap** sekali. Kolom baru untuk pemeriksaan lama akan terisi dari kolom Data.

### Imunisasi (Buku KIA 2024)

Form pemeriksaan balita punya bagian **Imunisasi (Buku KIA)** berisi 21 antigen sesuai jadwal: HB0; BCG, Polio 1; DPT-HB-Hib 1–3, Polio 2–4, PCV 1–2, Rotavirus 1–3, IPV 1 (umur 2–4 bulan); MR, IPV 2 (9 bulan); JE (10 bulan, hanya daerah endemis); PCV 3 (12 bulan); DPT-HB-Hib dan MR lanjutan (18 bulan).

- Ketuk **sekali** = diberikan hari ini (dihitung di rekap bulan ini). Ketuk **dua kali** = sudah diberikan sebelumnya dan tercatat di Buku KIA (melengkapi riwayat, tidak dihitung ulang). Ketuk **tiga kali** = batal.
- Antigen yang sudah lewat umurnya tetapi belum tercatat diberi garis putus-putus oranye ("Belum").
- Riwayat imunisasi tiap anak disimpan di kolom **Imunisasi** sheet Warga, dan per pemeriksaan di kolom **Imunisasi Hari Ini** dan **Imunisasi Tercatat di Buku KIA** sheet Pemeriksaan.
- **Rekap → Bayi & Balita**: kolom *Mendapat – Imunisasi* = jumlah **anak** yang diimunisasi, apa pun jenisnya. Anak yang mendapat 3 antigen sekaligus tetap dihitung 1.
- **Rekap → Imunisasi**: jumlah dosis per antigen, laki-laki/perempuan, bulan terpilih dan kumulatif sejak Januari, jumlah balita diimunisasi (per anak), dan **IDL** (dihitung sekali per anak, pada bulan antigen IDL terakhirnya diberikan); bisa diunduh CSV.
- IDL dihitung dari: HB0, BCG, Polio 1–4, DPT-HB-Hib 1–3, IPV 1, MR. Bila Dinkes memakai definisi lain, ubah daftar `IDL` di `Config.gs` dan `app.js`.

### Lembar Hasil Posyandu (Excel atau PDF)

Menu **Rekap → Hasil Posyandu**: pilih bulan (dan Posyandu untuk bidan, petugas, admin), periksa pratinjaunya, lalu klik **Unduh Excel** atau **Unduh PDF** (A4, siap cetak). Kader mendapat Posyandunya sendiri. Bila memilih **Semua**, file Excel berisi satu sheet per Posyandu, dan di PDF tiap Posyandu dimulai di halaman baru.

- Jumlah baris daftar (bawah garis merah, tidak naik, ibu hamil, imunisasi) mengikuti data. Bila tidak ada data, baris pertama berisi **Nihil**.
- **Isian yang perlu dilengkapi:** *Keluarga miskin (gakin)*, *Punya Buku KIA*, *Nama ibu / orang tua*, dan *NIK ibu* di data warga; *Mendapat PMT* di form pemeriksaan balita dan ibu hamil. Gakin dan Buku KIA juga bisa diisi langsung dari form pemeriksaan, cukup sekali. Gakin yang kosong dihitung sebagai non gakin di tabel A dan ditulis "-" di daftar.
- **Dusun:** isi kolom **Dusun** di sheet `Posyandu`. Bila kosong, dipakai dusun yang sama pada sedikitnya 60% warga; bila tidak ada, dibiarkan kosong.
- **Tanda tangan:** nama diambil dari pengguna aktif di menu Pengguna. Untuk nama petugas gizi yang tetap, isi `PETUGAS_GIZI` di sheet `Pengaturan`.
- **Cara hitung:** umur pada tanggal pemeriksaan (akhir bulan bila tidak datang); bawah garis merah = BB/U di bawah −3 SD; penerima PMT dihitung sekali per anak, pada masalah terberat (gizi kurang, lalu BB kurang, lalu BB tidak naik).

**Catatan migrasi:** tidak ada kolom lama yang berubah nama. Kolom baru ditambahkan otomatis di paling kanan: `Gakin`, `Buku KIA`, `NIK Ibu` (sheet Warga), `Dapat PMT (Balita)` (Pemeriksaan), dan `Dusun` (Posyandu). Centang lama "PMT pangan lokal" tetap dibaca sebagai mendapat PMT. Untuk memperbarui: buat file skrip baru `Hasil`, tempel ulang `Cache`, `Code`, `Config`, `Periksa`, `Setup`, `Warga`, lalu **Terapkan → Kelola deployment → Edit → Versi baru**. Baris `PETUGAS_GIZI` muncul setelah menjalankan `setup` lagi.

### Impor ke SIGIZI

Menu **Rekap → Ekspor SIGIZI**: pilih bulan dan Posyandu, lalu klik **Unduh file SIGIZI (.xlsx)**. File berisi satu sheet bernama bulan yang dipilih (misalnya `Desember`) dengan 19 kolom persis template impor SIGIZI (NIK, nama, tanggal ukur, BB, TB, LiLA, lingkar kepala, cara ukur, vitamin A, ASI bulan 0–6, kelas ibu balita, MBG), satu baris per balita yang diperiksa bulan itu.

- **Cara ukur** diambil dari form (Telentang ditulis *Terlentang* sesuai SIGIZI); bila tidak diisi, mengikuti umur (< 24 bulan terlentang).
- **Vitamin A** "Ya" bila dicentang di Pelayanan; kosong untuk bayi < 6 bulan.
- **ASI bulan 0–5** disusun dari riwayat pemeriksaan bayi di umur itu; kosong bila bulan itu tidak diperiksa.
- **Kelas ibu balita** dan **MBG** adalah isian baru di form pemeriksaan balita.
- Pemeriksaan dengan tanggal lahir yang tidak masuk akal tidak ikut diekspor dan ditampilkan sebagai peringatan.

### Kunjungan rumah: anggota keluarga
- Form kunjungan rumah punya isian **Anggota keluarga yang dikunjungi**: jumlah ibu hamil, ibu nifas, balita/apras, usia sekolah & remaja, usia produktif, dan lansia di rumah itu. Kategorinya sama dengan kolom *Sasaran dikunjungi* di rekap Kunjungan Rumah.
- Isian terisi otomatis dari warga dengan **No KK** yang sama. Bila No KK kosong, hanya warga yang dikunjungi yang terisi. Kader tinggal menyesuaikan. Minimal satu orang wajib diisi.
- Rekap *Keluarga – Dikunjungi* tetap menghitung jumlah rumah (1 per kunjungan), sedangkan *Sasaran dikunjungi* menjumlahkan anggota keluarga per kategori.
- Jumlahnya juga tersimpan di sheet KunjunganRumah, kolom **Jml Bumil** sampai **Jml Lansia**.

### Memasang SIPUSPA sebagai aplikasi (PWA)

Buka alamat website, lalu ketuk **Pasang aplikasi** di halaman masuk, di menu samping (laptop), atau di menu **Akun** (HP).

- **Android dan laptop (Chrome/Edge):** muncul permintaan pasang, pilih **Instal**.
- **iPhone/iPad:** ketuk **Bagikan** → **Tambahkan ke Layar Utama** → **Tambah**.
- Bila ada versi baru, muncul pesan **Versi baru SIPUSPA sudah siap**. Simpan dulu isian yang sedang dikerjakan, lalu ketuk **Muat ulang**.

### Bekerja tanpa internet (offline)
- Aplikasi tetap bisa dibuka tanpa internet di HP maupun laptop, asalkan **pernah dibuka dan masuk sekali saat online** di perangkat itu.
- Data warga dan riwayat yang pernah dimuat disimpan di perangkat. Riwayat warga yang belum pernah dibuka saat online hanya menampilkan hasil pemeriksaan terakhir.
- **Warga baru**, **pemeriksaan**, dan **kunjungan rumah** yang disimpan saat offline masuk antrean di perangkat, ditandai *Belum terkirim*, lalu dikirim otomatis begitu internet tersambung (dicek tiap 30 detik). Data yang belum terkirim masih boleh diubah atau dihapus.
- Status di kanan atas: **Tersinkron**, **Offline · N menunggu**, **Mengirim…**, **N menunggu**, atau **N gagal kirim**. Ketuk untuk melihat daftar antrean, mengirim sekarang, mencoba lagi, atau menghapus data yang gagal.
- Saat offline muncul pita hitam di atas layar. Saat tersambung lagi muncul notifikasi jumlah data yang berhasil dikirim.
- Bila NIK warga yang didaftarkan offline ternyata sudah ada, status sinkron menawarkan **Pakai data yang ada** (isian dipindahkan ke warga itu) atau **Perbaiki**.
- Fitur lain (ubah data warga lama, status hamil, PMT, rekap yang belum pernah dibuka, rujukan, pengguna) tetap butuh internet.
- Bila sesi sudah berakhir saat data dikirim, aplikasi meminta masuk lagi. Antrean tetap tersimpan dan dikirim setelah akun yang sama masuk.
- Jangan hapus data browser sebelum status **Tersinkron**. Tombol **Keluar** memperingatkan bila masih ada data yang belum terkirim, dan menghapus salinan data warga dari perangkat.

### Isian tidak hilang dan tidak saling menimpa
- **Draf otomatis:** isian form pemeriksaan, kunjungan rumah, dan data warga disimpan di perangkat selama diketik. Bila halaman dimuat ulang atau sesi berakhir, masuk lagi dan isian dikembalikan. Draf dihapus setelah disimpan, saat **Keluar**, atau setelah 7 hari.
- **Dua perangkat mengisi warga dan bulan yang sama:** simpanan kedua tidak menimpa yang pertama. Aplikasi menampilkan **Gabungkan**: kedua isian disatukan, angka yang berbeda disebutkan, lalu disimpan setelah diperiksa.
- **Peringatan salah ketik:** angka yang melonjak dari pengukuran terakhir atau sangat jauh dari kisaran umur diberi peringatan dan ditanyakan sebelum disimpan. Angka di luar batas, tanggal yang tidak ada, dan kelompok yang tidak sesuai umur ditolak server.
- **Kunjungan rumah** bisa diubah dan dihapus dari profil warga atau menu Kunjungan. Rekap dan rujukan yang belum ditindaklanjuti ikut menyesuaikan.
- **Setelah menyimpan pemeriksaan** muncul tombol **Berikutnya** ke sasaran lain yang belum diperiksa.

### Peran Petugas dan menu Warga

- **Petugas** (gizi, promkes, dan tenaga Puskesmas lain): hak sama dengan bidan desa (sasaran KIA, tindak lanjut rujukan, beberapa Posyandu) ditambah input pemeriksaan dan kunjungan rumah. Wajib memilih minimal satu Posyandu.
- **Warga** (kader, bidan, petugas; gabungan menu Cari Warga dan Data Warga): daftar seluruh warga Posyandu dengan pencarian, filter, halaman, serta tombol ubah dan hapus. Hapus tidak menghapus baris; kolom `Aktif` diisi `Tidak`. Ubah kembali ke `Ya` untuk memulihkan.
- Admin melihat seluruh warga per halaman (25 baris) dengan filter Posyandu, desa, kelompok, dan status input. Pencarian dan halaman diproses di server.

### Bila sudah memasang dengan nama lama

Aplikasi sekarang bernama **SIPUSPA** (sebelumnya Posyandu Siklus Hidup). Data dan akun tidak berubah.

- Menu di Google Sheet berubah menjadi **SIPUSPA** setelah `Setup.gs` ditempel ulang dan Sheet dimuat ulang. Sebelum itu, menunya masih memakai nama lama.
- Nama di layar masuk Google diganti di **Google Cloud Console → Google Auth Platform → Branding → App name**.
- Ikon di layar utama HP: hapus pintasan lama, lalu tambahkan lagi dari browser.

### Cache server

Data warga per Posyandu, rekap tahunan, daftar pengguna, dan target disimpan sementara di CacheService (maksimal 6 jam). Cache otomatis diperbarui saat data disimpan lewat aplikasi atau diedit langsung di Sheet (trigger `onEdit`). Bila angka tetap terlihat lama, jalankan **SIPUSPA → Kosongkan cache aplikasi**. Detail teknis dan hasil uji ada di [OPTIMASI-PERFORMA.md](OPTIMASI-PERFORMA.md).

## 8. Keamanan dan privasi

- **Jangan bagikan Google Sheet** kecuali ke admin yang memang perlu. Semua orang lain memakai aplikasi.
- Login memakai token Google yang diperiksa server. Sesi berakhir setelah **60 menit tanpa aktivitas** atau **10 jam** sejak masuk.
- **HP petugas hilang?** Admin buka menu **Pengguna → ubah pengguna → Keluarkan dari semua perangkat**. Mengubah peran, Posyandu, atau status pengguna juga otomatis mengeluarkan sesi lamanya.
- Server membatasi percobaan masuk (60 per menit untuk seluruh aplikasi, 10 per 10 menit per akun; token palsu ditolak lebih dulu dan tidak menghabiskan jatah akun orang lain) dan 120 permintaan per menit per sesi, supaya kuota gratis Google tidak bisa dihabiskan pihak lain.
- Sheet **Log** juga mencatat **login gagal** (email belum terdaftar, akun nonaktif) dan **error server** beserta kodenya. Bila petugas melapor "kode ABCD1234", cari kode itu di sheet Log.
- Halaman aplikasi hanya boleh menjalankan skrip dari sumber yang diizinkan (Content Security Policy), library dari CDN dikunci dengan tanda integritas, dan halaman tidak bisa disematkan di situs lain.
- Salinan data di perangkat disimpan terenkripsi dan dihapus setelah 7 hari atau saat **Keluar**. Enkripsi ini tidak menggantikan kunci layar: siapa pun yang bisa membuka HP tetap bisa membuka aplikasi selama belum Keluar. Pasang PIN atau sidik jari di HP kader.
- Kader hanya menerima data warga Posyandunya, dan bidan hanya Posyandu binaannya. Batasan ini dicek di server, bukan hanya di tampilan.
- NIK ditampilkan tersamar (ikon 👁 untuk membuka).
- Sheet **Log** mencatat siapa mengubah apa dan kapan.
- Petugas berhenti → ubah statusnya menjadi **Nonaktif** di menu Pengguna. Sesinya langsung ditolak.
- **Aktifkan verifikasi 2 langkah** di akun Google Puskesmas dan akun GitHub. Siapa pun yang bisa mengubah repo GitHub bisa mengubah tampilan aplikasi.
- Cadangan: tiap awal bulan, **File → Buat salinan** Sheet ke folder arsip di Drive akun Puskesmas.

## 9. Kapasitas dan batas Google

- Satu Google Sheet maksimal **10 juta sel**. Satu pemeriksaan = 1 baris × 20 kolom. Untuk 20.000 warga yang datang setiap bulan, itu sekitar 4,8 juta sel per tahun. Menu **Cek pengaturan** menampilkan jumlah baris. Bila mendekati 300.000 baris Pemeriksaan, hubungi pengembang untuk mengarsipkan data tahun lama.
- Penyimpanan diantrekan (LockService) supaya data tidak bertabrakan. Bila banyak kader menyimpan bersamaan, sebagian menunggu beberapa detik. Pesan "Server sedang sibuk" berarti cukup coba lagi.
- Untuk ±17.000 warga, aplikasi memakai cache server dan pembacaan per kolom. Lihat [OPTIMASI-PERFORMA.md](OPTIMASI-PERFORMA.md) untuk batas kuota dan cara mengukur waktu.
- Kuota Apps Script akun Gmail gratis cukup untuk 31 Posyandu (sekitar 20.000 pemanggilan URL per hari; setiap login memakai satu).

## 10. Uji coba lokal (opsional, untuk pengembang)

Server tiruan di folder `dev/` menjalankan kode `apps-script/` yang sama dengan Sheet tiruan dan data contoh fiktif:

```bash
node dev/server.js --reset
```

Buka <http://localhost:4321>, lalu pilih email uji (kader / bidan / admin) di halaman masuk. Login uji memakai token palsu bertanda tangan `dev` yang pasti ditolak Google asli, jadi tidak berlaku di server sungguhan. Data uji tersimpan di `dev/data.json`; jangan diunggah ke mana pun.

## 11. Masalah yang sering muncul

| Gejala | Penyebab & solusi |
|---|---|
| Setup: "Proyek Apps Script ini tidak menempel ke Google Sheet" | Kode ditempel di proyek dari script.google.com. Buka Google Sheet → **Ekstensi → Apps Script**, tempel ulang di sana. |
| Setup: "Cannot call SpreadsheetApp.getUi() from this context" | Yang dijalankan `onOpen`. Pilih fungsi **setup**, jalankan lagi. |
| Setup: "… is not defined" | Ada file .gs yang belum dibuat atau salah nama. Pastikan 11 file lengkap. |
| Setup: "Syntax error" | Isi file tidak tersalin utuh. Salin ulang seluruh isinya. |
| Log selesai tapi sheet tidak terlihat | Muat ulang (F5) tab Sheet; pastikan Sheet yang dibuka sama dengan baris "Menyiapkan sheet di:" di log. |
| Tombol Google tidak muncul / "origin_mismatch" | Alamat GitHub Pages belum ada di **Authorized JavaScript origins**, atau ditulis dengan `/posyandu` di belakang. Isi hanya `https://NAMA-AKUN.github.io`. |
| "Token bukan untuk aplikasi ini" | `GOOGLE_CLIENT_ID` di sheet Pengaturan berbeda dengan `CLIENT_ID` di `config.js`. |
| "Email … belum terdaftar" | Tambahkan email itu di menu **Pengguna** (admin). |
| "Jawaban server tidak terbaca" | `API_URL` salah, atau deployment tidak diset **Siapa saja**. Pastikan URL berakhiran `/exec`, bukan `/dev`. |
| Perubahan kode server tidak berpengaruh | Lupa membuat **Versi baru** di Kelola deployment (lihat langkah 3). |
| "Sheet … belum ada" | Jalankan menu **SIPUSPA → 1. Siapkan sheet**. |
| Angka rekap tidak cocok | Menu **SIPUSPA → Hitung ulang rekap**. |
| Hanya akun tertentu yang bisa masuk | OAuth consent screen masih **Testing**. Klik **Publish app**. |
