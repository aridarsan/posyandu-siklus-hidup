# Optimasi performa: Posyandu Siklus Hidup

Dokumen teknis untuk pengembang dan admin. Isinya: asumsi, hasil ukur, desain sheet, perubahan backend dan frontend, checklist pengujian, serta batasan kuota Google Apps Script (GAS).

## 0. Asumsi (dinyatakan eksplisit)

| Hal | Asumsi yang dipakai | Akibatnya |
|---|---|---|
| Frontend | Vanilla JS di **GitHub Pages** (`app/`), memanggil Web App GAS lewat `fetch` (JSON, `Content-Type: text/plain`). **Bukan** `index.html` + `google.script.run` di dalam proyek GAS. | Contoh frontend memakai `api('aksi', payload)`. Padanan `google.script.run` ada di bagian 5. |
| Nama sheet | Di kode: `Warga`, `Pemeriksaan`, `Log`, `Pengguna`, dll. Di percakapan disebut `Data_Warga`, `Data_Pemeriksaan`, `Data_Log`. | Keduanya sheet yang sama. Tidak ada sheet yang diganti nama. |
| Kolom inti | Judul kolom `ID`, `NIK`, `No KK`, `Nama`, `Tgl Lahir`, `JK`, `Posyandu`, `Aktif`, dst. **tidak diubah**. | Semua optimasi dilakukan di kode dan cache, tanpa migrasi data. |
| Hapus warga | Hapus = soft delete (`Aktif = Tidak`), bukan hapus baris. | Riwayat pemeriksaan dan rekap bulan lalu tetap utuh; bisa dipulihkan. |
| Login | Google Identity Services; sesi disimpan di CacheService (sudah ada sebelumnya). | Tidak berubah. |

## 1. Hasil ukur

Diukur dengan server tiruan `dev/server.js` (menjalankan file `.gs` yang sama) dan **17.081 warga dan 8.562 pemeriksaan**. Opsi `DEV_SIM=1` memberi jeda tiruan per panggilan Sheets (±40 ms + 1 µs per sel), CacheService (±10–20 ms), dan `openById` (120 ms). Angkanya perkiraan untuk membandingkan versi lama dan baru, **bukan** angka GAS asli. Di GAS asli, pembacaan sheet biasanya lebih lambat, sehingga selisihnya lebih besar.

| Aksi (akun) | Lama | Baru, cache dingin | Baru, cache hangat | Ukuran respons |
|---|---:|---:|---:|---|
| `boot` (kader, 551 warga) | 3.820 ms | 2.005 ms | **472 ms** | 217 → 96 KB |
| `boot` (bidan, 5 Posyandu, 2.755 warga) | 3.045 ms | 706 ms | ±500 ms | 1.084 → 476 KB |
| `boot` (admin) | 2.626 ms | 1.101 ms | **277 ms** | 1 KB |
| `rekapTahun` | 3.322 ms | 1.502 ms | **181 ms** | 170 KB |
| `searchWarga` / `listWarga` (admin, 17 ribu) | 2.090 ms | 526–961 ms | ±450 ms | 24 → 4–11 KB |
| `rekapImun` | 2.732 ms | 1.072 ms | — | — |
| `sigizi` | 3.221 ms | 1.101 ms | — | 77 KB |
| `listRujukan` | 2.117 ms | 479 ms | 413 ms | — |

Isi respons versi lama dan baru dibandingkan otomatis: `boot` (kader dan bidan), `rekapTahun`, jumlah per kelompok admin, `sigizi`, `rekapImun`, dan `listRujukan` **identik**.

Uji invalidasi cache juga lolos:
- Ubah nama warga langsung muncul di `boot` kader dan di `listWarga` admin.
- Simpan pemeriksaan langsung menambah rekap (Datang 0 → 1).
- Hapus warga langsung hilang dari daftar, dan jumlah warga admin turun satu.

## 2. Desain struktur sheet

### 2a. Yang sudah diterapkan (tanpa migrasi)

1. **Column projection** (`readCols_` di `Db.gs`)
   - Hanya kolom yang dibutuhkan yang dibaca. Kolom yang berdekatan digabung menjadi satu `getValues()`.
   - Contoh: `rekapTahun` cukup membaca 6 dari 28 kolom Warga (`pos`, `lahir`, `hamil`, `hpht`, `nifas`, `aktif`).
   - `sigizi` dan `rekapImun` cukup membaca 4–10 dari 55 kolom Pemeriksaan.
2. **Indeks warga per Posyandu di CacheService** (`wargaIndex_` di `Cache.gs`). Ini menggantikan sheet `Warga_Index`.
   - Isinya objek warga ringkas: isian kosong dibuang, sehingga ukurannya turun ±55%.
   - Disimpan per Posyandu, dipotong per 90 KB.
   - Saat cache kosong, sheet Warga dibaca **sekali** lalu **ke-31 Posyandu** diisi sekaligus.

### 2b. Opsi lanjutan: pisah kolom klinis Warga (perlu migrasi)

```
Warga (inti, nama kolom TETAP)     WargaKlinis (baru, 1:1 dengan Warga)
ID | NIK | No KK | Nama | Tgl Lahir  ID Warga | Hamil | HPHT | BB Pra | TB Ibu | Nifas
JK | Alamat | RT/RW | Desa          BB Lahir | PB Lahir | KN | KF | Imunisasi (JSON)
Posyandu | No HP | Orang Tua      Periksa Terakhir | Ukur Terakhir | Tanda (JSON)
Aktif | Diubah | Diubah Oleh
```

**Catatan migrasi**
- Kolom inti tidak diganti nama.
- Buat sheet `WargaKlinis`, salin kolom klinis berdasarkan `ID`, lalu ubah pembaca dan penulis (`saveWarga_`, `setHamil_`, `applyRekap_`, `wargaDetail_`).
- Kolom lama di `Warga` **jangan dihapus** sampai satu siklus rekap bulanan berjalan normal. Setelah itu, kosongkan isinya.

**Kapan perlu**: bila sheet Warga melewati ±50.000 baris, atau cache sering terlempar (lihat bagian 7). Untuk 17 ribu warga, cache indeks sudah memberi manfaat yang sama tanpa risiko migrasi.

### 2c. Opsi lanjutan: normalisasi Pemeriksaan (perlu migrasi)

```
Pemeriksaan (ringkas, ±15 kolom)                     PemeriksaanDetail (format panjang)
ID | Warga ID | Posyandu | Bulan | Tanggal | Kelompok  ID Pemeriksaan | Kunci        | Nilai
BB | TB | LILA | LK | Sistol | Diastol | Status | Data  P123           | ttd          | Ya
Rekap (vektor) | Kader | Diubah                         P123           | skrining_jiwa| Normal
```

**Untung dan rugi**
- Untung: sheet utama sempit, dan sel kosong (>80%) tidak lagi memakan kuota 10 juta sel.
- Rugi: satu pemeriksaan menjadi 5–30 baris detail. "Join" di GAS harus dibuat sendiri dengan peta di memori, dan ekspor per kolom untuk Excel jadi lebih rumit.
- Rekomendasi saat ini: **belum perlu**. Pembaca berat (rekap, SIGIZI, imunisasi) sudah memakai projection, dan kolom `Data` (JSON) tetap menjadi sumber kebenaran.
- Lakukan migrasi bersamaan dengan **arsip tahunan**: pindahkan Pemeriksaan tahun lalu ke file Sheet arsip.

### 2d. Opsi: sheet `Warga_Index` berbasis trigger

Berguna bila CacheService sering terlempar dan Anda ingin cadangan yang tahan lama. Pasang **trigger berbasis waktu** (Edit → Pemicu → `rebuildWargaIndex`, setiap 10 menit):

```js
/** Tulis indeks ringkas per Posyandu ke sheet Warga_Index (kolom: Posyandu | Bagian | JSON). Batas 50.000 karakter per sel → potong 45.000. */
function rebuildWargaIndex() {
  const by = {};
  readCols_('Warga', WARGA_KEYS).forEach(w => {
    if (w.aktif === 'Tidak' || !w.id) return;
    (by[w.pos] = by[w.pos] || []).push(compact_(toClientWarga_(w)));
  });
  const rows = [['Posyandu', 'Bagian', 'JSON']];
  Object.keys(by).forEach(pos => {
    const s = JSON.stringify(by[pos]);
    for (let i = 0; i * 45000 < s.length; i++) rows.push([pos, i, s.slice(i * 45000, (i + 1) * 45000)]);
  });
  const sh = ss_().getSheetByName('Warga_Index') || ss_().insertSheet('Warga_Index');
  sh.clearContents().getRange(1, 1, rows.length, 3).setValues(rows);
  sh.hideSheet();
}
```

Lalu, di `wargaIndex_`, saat cache kosong, baca `Warga_Index` dulu (±31–60 baris kecil) sebelum membaca sheet Warga penuh. Kekurangannya: data bisa tertinggal sampai 10 menit. Karena itu, aplikasi ini memakai versi cache plus `onEdit` sebagai jalur utama.

## 3. Perubahan backend (`apps-script/`)

| File | Perubahan |
|---|---|
| `Db.gs` | Memo per eksekusi untuk `ss_`, `sh_`, `cols_`, sehingga `openById` dan pembacaan judul kolom terjadi sekali per permintaan. `readCols_()` (projection). `findBy_` membaca baris yang berdekatan dalam satu blok. Setiap `append_`/`update_`/`deleteRow_` memanggil `dirty_()`. `withLock_` memanggil `flushDirty_()` sebelum kunci dilepas. |
| `Cache.gs` (baru) | `bigPut_`/`bigGet_`: potongan 90 KB + kunci meta, dengan `getAll`/`putAll` (2 panggilan untuk semua potongan). `cached_()`: ambil dari cache atau hitung lalu simpan. Versi `v:data`, `v:w`, `v:w:<Posyandu>`, `v:u` disimpan di Script Properties dan dibaca sekali per eksekusi lewat `getProperties()`. `wargaIndex_()`, `wargaInScope_()`, `step_()` (pengukur waktu). |
| `Warga.gs` | `boot_` memakai indeks (kader/bidan/petugas). Admin hanya menerima jumlah per kelompok (di-cache per hari dan per versi). `listWarga_`: pencarian, filter `pos`/`desa`/`kel`/`input`, urut nama, halaman (`page`, `size` 10–100), daftar desa untuk filter. `searchWarga_` lama tetap ada (memanggil `listWarga_`). `saveWarga_` menandai Posyandu lama bila warga pindah. Impor massal menaikkan versi semua warga. |
| `Rekap.gs` | `rekapTahun_` di-cache per tahun, versi data, dan tanggal. `sigizi_` dan `rekapImun_` memakai projection. |
| `Periksa.gs` | `listRujukan_` memakai indeks warga, bukan membaca seluruh Warga. |
| `Auth.gs` | `usersAll_` di-cache (dibaca di setiap permintaan untuk cek sesi). |
| `Config.gs` | `PERAN` ditambah `petugas`. `targets_()` di-cache. |
| `Users.gs` | Validasi petugas: minimal satu Posyandu. |
| `Code.gs` | Aksi `listWarga`. `updateRujukan` boleh untuk petugas. `perf_()` mencatat durasi per tahap di log eksekusi; bila Script Property `PERF=1`, durasi ikut dikirim ke aplikasi. |
| `Setup.gs` | Trigger sederhana `onEdit(e)`: edit manual di sheet data menaikkan versi cache. Sheet `Log` diabaikan, sehingga **Data_Log tidak pernah membatalkan cache tampilan**. Menu **Kosongkan cache aplikasi**. |

**Pemisahan beban awal**: `boot` tidak membaca `Log`, riwayat Pemeriksaan, atau Kunjungan. Riwayat per warga dimuat saat profil dibuka (`wargaDetail`). Rekap dimuat saat menu Rekap dibuka (`rekapTahun`, kini dari cache).

### Alur invalidasi

```
Simpan/ubah/hapus lewat aplikasi ─► append_/update_/deleteRow_ ─► dirty_(sheet, baris)
                                                                    │ (di akhir permintaan)
Edit manual di Sheet ─► onEdit ─────────────────────────────────────┤
                                                                    ▼
                                                    flushDirty_() → setProperties({v:data, v:w:Mawar 5, ...})
                                                                    │
Permintaan berikutnya: kunci cache memuat versi baru → cache lama otomatis tak terpakai (kedaluwarsa sendiri ≤ 6 jam)
```

## 4. Perubahan frontend (`app/`)

| Fitur | Di mana |
|---|---|
| **Debounce pencarian** 250 ms (lokal) / 400 ms (server); tombol **×** dan Esc untuk mengosongkan; fokus dan posisi kursor tetap | `setSearch()`, `searchBox()` |
| **Pagination** di bawah daftar: Sebelumnya · 1 … 4 5 6 … 20 · Berikutnya, pilihan 10/25/50/100 per halaman | `paginate()`, `pager()`: Cari Warga, Data Warga, Kunjungan, Data Warga admin |
| **Data Warga admin dari server** (`listWarga`, 25 baris per permintaan); filter Posyandu, desa, kelompok, status input | `awList()` |
| **Daftar ringkas**: baris hanya berisi nama, jenis kelamin, dan kategori siklus hidup. Server hanya mengirim `{id, nama, jk, kel}` (±1,5 KB per 25 baris). NIK, alamat, dan riwayat diambil lewat `wargaDetail` saat nama diklik atau tombol ubah ditekan. | `wargaRow()`, `fullW()` |
| **Menu Data Warga** untuk kader, bidan, dan petugas, dengan tombol ubah dan **hapus** (konfirmasi + alasan) | `pDataWarga()`, `wargaRow()`, aksi `wdel`/`wdelok` |
| **Stale-while-revalidate**: saat dibuka ulang, data `boot` terakhir dari IndexedDB langsung tampil, lalu diperbarui dari server di belakang layar. Layar tidak digambar ulang bila pengguna sedang mengetik atau membuka modal. | `start()`, `revalidateBoot()` |
| **Lazy load** detail warga: riwayat dimuat saat profil dibuka (sudah ada); hasil `listWarga` ikut di-cache untuk offline | `ensureDetail()`, `OFF_READ` |
| **Indikator proses**: tombol menampilkan spinner + "Menyimpan… / Menghapus… / Memproses…", bilah tipis di atas layar selama ada permintaan, toast sukses atau gagal | `busy()`, `apiBar()` |
| Ikon panah di daftar warga dihapus; login di HP menampilkan form lebih dulu | `personLi()`, CSS `.login .box{order:-1}` |
| Peran **Petugas**: tampilan bidan + menu Kunjungan dan Data Warga | `S.peran`, `NAV.petugas` |

## 5. Padanan bila memakai `google.script.run` (HTML Service)

Aplikasi ini **tidak** memakai cara ini. Contoh di bawah hanya untuk referensi bila suatu saat frontend dipindah ke dalam proyek GAS:

```js
// Code.gs
function apiCall(action, session, payload) {            // satu pintu, sama seperti doPost
  const out = JSON.parse(doPost({ postData: { contents: JSON.stringify({ action, session, payload }) } }).getContent());
  if (!out.ok) throw new Error(out.message);
  return out.data;
}

// index.html
const run = (action, payload) => new Promise((ok, fail) =>
  google.script.run.withSuccessHandler(ok).withFailureHandler(fail).apiCall(action, SESSION, payload));

let t; document.getElementById('q').addEventListener('input', e => {   // debounce 400 ms
  clearTimeout(t); t = setTimeout(async () => {
    const key = 'lw:' + e.target.value, hit = sessionStorage.getItem(key);
    if (hit) render(JSON.parse(hit));                                   // stale…
    const r = await run('listWarga', { q: e.target.value, page: 1, size: 25 });
    sessionStorage.setItem(key, JSON.stringify(r)); render(r);          // …while revalidate
  }, 400);
});
```

## 6. Checklist pengujian waktu eksekusi

Aktifkan pengukur: **Project Settings → Script Properties → tambah `PERF` = `1`**. Setiap respons lalu membawa `perf: { ms, steps }`, dan log eksekusi (menu **Eksekusi** di editor GAS) mencatat:

```
[perf] boot 472 ms cache hit usr@117 | cache hit pl@170 | cache hit tgt@244 | indeks warga cache 1/1@301 | boot selesai@472
```

| # | Skenario | Cara | Target wajar di GAS asli* | Catat |
|---|---|---|---|---|
| 1 | Cache dingin | Menu **Kosongkan cache aplikasi**, lalu buka aplikasi sebagai kader | ≤ 6 s (sekali, membaca seluruh Warga) | `baca sheet Warga` dan `simpan indeks` |
| 2 | `boot` kader, cache hangat | Muat ulang halaman | ≤ 1,5 s | `indeks warga cache 1/1` |
| 3 | `boot` bidan/petugas, 5 Posyandu | Masuk sebagai bidan | ≤ 2 s | ukuran respons (Network) |
| 4 | `boot` admin | Masuk sebagai admin | ≤ 1,5 s | `cache hit cnt` |
| 5 | Data Warga admin | Ketik nama, pindah halaman, ganti filter | ≤ 1,5 s per halaman | `filter & halaman` |
| 6 | Rekap, cache dingin lalu hangat | Buka Rekap, simpan 1 pemeriksaan, buka Rekap lagi | dingin ≤ 8 s, hangat ≤ 1 s | `cache isi rt` / `cache hit rt` |
| 7 | Simpan pemeriksaan | Simpan dari form | ≤ 3 s | lama kunci (`withLock_`) |
| 8 | Invalidasi lewat aplikasi | Ubah nama warga, lalu muat ulang di akun lain | nama baru langsung muncul | — |
| 9 | Invalidasi lewat Sheet | Edit sel di sheet Warga, lalu muat ulang aplikasi | perubahan langsung muncul | — |
| 10 | Edit `Log` | Edit sheet Log | cache **tidak** berubah (tetap `cache hit`) | — |
| 11 | Offline lalu online | Matikan internet, buka aplikasi, simpan, lalu nyalakan lagi | data lama tampil; antrean terkirim | status sinkron |
| 12 | Serentak | 5 kader menyimpan dalam 10 detik | tidak ada data hilang; sebagian bisa "Server sedang sibuk" | sheet Log |

\* Perkiraan untuk akun Gmail gratis, ±17 ribu warga, dan jaringan 4G. Ulangi uji 3 kali, lalu catat median.

Uji lokal yang sama dengan data besar:

```bash
DEV_DATA=dev/data-perf.json DEV_WARGA=17075 DEV_SIM=1 node dev/server.js --reset
```

`dev/data-*.json` tidak ikut masuk ke git.

## 7. Risiko dan batasan kuota GAS

| Batas | Nilai | Dampak dan mitigasi |
|---|---|---|
| Waktu eksekusi | 6 menit per permintaan (30 menit untuk Workspace) | Permintaan terberat (rekap tahun dari cache dingin) masih jauh di bawah. Impor massal tetap dibatasi per file. |
| Ukuran satu nilai CacheService | 100 KB | Dipotong 90 KB per bagian; `putAll` per Posyandu. Bila gagal (terlalu besar), aplikasi tetap jalan tanpa cache (`console.warn`). |
| Masa simpan cache | maks. 6 jam, **bisa dibuang lebih awal** oleh Google | Cache hanya percepatan, bukan sumber data. Saat cache kosong, data dibaca ulang dari sheet. Opsi `Warga_Index` (2d) untuk cadangan. |
| Total cache per skrip | tidak dipublikasikan resmi; dalam praktik puluhan MB | Indeks ±17 ribu warga ≈ 3 MB JSON ringkas ≈ 35 potongan. Versi lama tidak dihapus, tetapi kedaluwarsa sendiri. |
| Script Properties | 9 KB per nilai, 500 KB total, ±50.000 tulis per hari (gratis) | Versi = 4 + 31 kunci kecil. Satu `setProperties` per permintaan yang menulis. Tidak masalah untuk ±2.000 simpan per hari. |
| Panggilan URL Web App / eksekusi serentak | ±30 eksekusi serentak per skrip | Lebih banyak dari itu: sebagian ditolak sementara. Mode offline dan antrean di perangkat akan mencoba lagi. |
| LockService | 1 penulis dalam satu waktu (`tryLock` 25 detik) | Simpan bersamaan mengantre. Kini lebih singkat karena memo `openById`/judul kolom. |
| Sel Google Sheet | 10 juta sel per file | Pemeriksaan 55 kolom × baris. Arsipkan per tahun (bagian 2c). |
| Isi satu sel | 50.000 karakter | Kolom JSON (`Data`, `Imunisasi`) jauh di bawahnya. `Warga_Index` dipotong 45.000. |
| Trigger `onEdit` | tidak berjalan untuk perubahan lewat skrip atau API, maks. 30 detik | Perubahan lewat aplikasi sudah ditangani `dirty_()`. Impor Excel lewat Sheet (copy-paste besar) tetap memicu `onEdit` sekali. Bila ragu, gunakan **Kosongkan cache aplikasi**. |
| Konsistensi | Dua pengguna menyimpan bersamaan pada detik yang sama | Versi dinaikkan **sebelum** kunci dilepas, jadi pembaca berikutnya selalu melihat versi baru. Pembaca yang sedang berjalan bisa menyimpan cache dengan versi lama; cache itu tidak pernah terbaca lagi karena kuncinya memuat versi lama. |
| Data pribadi di cache | NIK dan nama ada di CacheService | Cache hanya bisa dibaca kode skrip ini dan tidak bisa diakses dari luar. Sesi tetap diperiksa di setiap permintaan, dan lingkup Posyandu tetap ditegakkan di server (`assertScope_`). |

## 8. Pemasangan pembaruan

1. Di editor Apps Script, buat file baru **`Cache.gs`**, lalu tempel isi `apps-script/Cache.gs`.
2. Tempel ulang: `Db.gs`, `Warga.gs`, `Rekap.gs`, `Periksa.gs`, `Auth.gs`, `Config.gs`, `Users.gs`, `Code.gs`, `Setup.gs`.
3. **Terapkan → Kelola deployment → Edit → Versi baru**.
4. Muat ulang Google Sheet supaya menu **Kosongkan cache aplikasi** muncul. Trigger `onEdit` aktif otomatis tanpa izin tambahan.
5. (Opsional) Tambah Script Property `PERF = 1` saat menguji, lalu hapus lagi setelah selesai.
