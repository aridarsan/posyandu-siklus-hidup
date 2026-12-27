/**
 * SIPUSPA — backend Google Apps Script.
 * Struktur sheet. Kolom pertama tiap pasangan = kunci di kode, kedua = judul kolom di Sheet.
 * Jangan mengganti urutan atau judul kolom secara manual; jalankan menu "Siapkan sheet" bila ada sheet yang hilang.
 */
const TZ = 'Asia/Jakarta';

/** Antigen imunisasi bayi & baduta, Buku KIA 2024: [nama, umur pemberian (bulan)]. */
const ANTIGEN = [['HB0', 0], ['BCG', 1], ['Polio 1', 1], ['DPT-HB-Hib 1', 2], ['Polio 2', 2], ['PCV 1', 2], ['Rotavirus 1', 2],
  ['DPT-HB-Hib 2', 3], ['Polio 3', 3], ['PCV 2', 3], ['Rotavirus 2', 3], ['DPT-HB-Hib 3', 4], ['Polio 4', 4], ['IPV 1', 4], ['Rotavirus 3', 4],
  ['MR', 9], ['IPV 2', 9], ['JE', 10], ['PCV 3', 12], ['DPT-HB-Hib lanjutan', 18], ['MR lanjutan', 18]];
const ANTIGEN_SET = ANTIGEN.reduce((o, a) => { o[a[0]] = 1; return o; }, {});
/** Daftar antigen yang harus lengkap untuk "Imunisasi Dasar Lengkap" (IDL). Sesuaikan bila Dinkes memakai definisi lain. */
const IDL = ['HB0', 'BCG', 'Polio 1', 'Polio 2', 'Polio 3', 'Polio 4', 'DPT-HB-Hib 1', 'DPT-HB-Hib 2', 'DPT-HB-Hib 3', 'IPV 1', 'MR'];
const cleanImun_ = a => (Array.isArray(a) ? a : []).map(String).filter((x, i, arr) => ANTIGEN_SET[x] && arr.indexOf(x) === i);

/** Isian form pemeriksaan yang disimpan per kolom di sheet Pemeriksaan (selain BB, TB, LiLA, LK, Tensi, GDS, LP, Hb).
 *  [kunci kolom, judul kolom, kunci isian di form]. Semua boleh kosong; kolom yang tidak berlaku untuk kelompok itu dibiarkan kosong. */
const PERIKSA_COLS = [
  ['caraUkur', 'Cara Ukur', 'cara'],
  ['kn', 'Kunjungan Neonatal', 'kn'],
  ['kf', 'Kunjungan Nifas', 'kf'],
  ['tandaBahaya', 'Tanda Bahaya', 'bh'],
  ['perkembangan', 'Perkembangan', 'dev'],
  ['tbc', 'Gejala TBC', 'tbc'],
  ['sakit', 'Sedang Sakit', 'sakit'],
  ['pelayanan', 'Pelayanan', 'lay'],
  ['imunisasi', 'Imunisasi Hari Ini', 'imun'],
  ['imunLalu', 'Imunisasi Tercatat di Buku KIA', 'imunLalu'],
  ['kelasBalita', 'Kelas Ibu Balita', 'kib'],
  ['mbg', 'MBG', 'mbg'],
  ['bbPra', 'BB Pra-hamil', 'bbpra'],
  ['tbIbu', 'TB Ibu', 'tbibu'],
  ['ttd', 'Dapat TTD', 'ttd'],
  ['pmtKek', 'PMT Bumil KEK', 'pmt'],
  ['pmtKonsumsi', 'Konsumsi PMT', 'pmtk'],
  ['kelasHamil', 'Kelas Ibu Hamil', 'kelas'],
  ['ttdNifas', 'Minum TTD Nifas', 'ttdn'],
  ['jiwaSedih', 'Jiwa: Sedih/Murung', 'jiwa1'],
  ['jiwaMinat', 'Jiwa: Hilang Minat', 'jiwa2'],
  ['rokok', 'Indeks Merokok', 'rokok'],
  ['pumaSesak', 'PUMA: Napas Pendek', 'sesak'],
  ['pumaDahak', 'PUMA: Dahak', 'dahak'],
  ['pumaBatuk', 'PUMA: Batuk', 'batuk'],
  ['pumaSpiro', 'PUMA: Pernah Spirometri', 'spiro'],
  ['aks', 'Skor AKS', 'aks'],
  ['skKognitif', 'SKILAS: Kognitif', 'kognitif'],
  ['skGerak', 'SKILAS: Mobilisasi', 'gerak'],
  ['skMalnutrisi', 'SKILAS: Malnutrisi', 'malnutrisi'],
  ['skDengar', 'SKILAS: Pendengaran', 'dengar'],
  ['skLihat', 'SKILAS: Penglihatan', 'lihat'],
  ['skDepresi', 'SKILAS: Depresi', 'depresi'],
  ['edukasi', 'Edukasi', 'edu'],
  ['catatan', 'Catatan', 'catatan'],
  ['pmtBalita', 'Dapat PMT (Balita)', 'pmtb'],
];

/** Ubah isian form (objek data) menjadi kolom-kolom datar sheet Pemeriksaan. */
function periksaCols_(d, hasil) {
  d = d || {}; hasil = hasil || {};
  const o = {};
  PERIKSA_COLS.forEach(([col, , k]) => {
    let v = d[k];
    if (k === 'dev') v = d.devT && hasil.dev && hasil.dev.text ? hasil.dev.text : '';
    else if (k === 'imun' || k === 'imunLalu') v = cleanImun_(v).join(', ');
    else if (k === 'bh') v = (Array.isArray(d.bhTeks) ? d.bhTeks : Array.isArray(d.bh) ? d.bh : []).map(String).join(', ');
    else if (Array.isArray(v)) v = v.map(String).join(', ');
    else if (typeof v === 'number') v = isFinite(v) ? v : '';
    else if (k === 'cara' && v === 'Telentang') v = 'Terlentang';
    else v = v === undefined || v === null || typeof v === 'object' ? '' : String(v);
    o[col] = typeof v === 'string' ? v.slice(0, k === 'catatan' ? 2000 : 1000) : v;
  });
  return o;
}

const SCHEMA = {
  Pengaturan: [['kunci', 'Kunci'], ['nilai', 'Nilai'], ['ket', 'Keterangan']],
  Pengguna: [['email', 'Email'], ['nama', 'Nama'], ['peran', 'Peran'], ['posyandu', 'Posyandu'],
    ['status', 'Status'], ['dibuat', 'Ditambahkan'], ['loginTerakhir', 'Login terakhir']],
  Posyandu: [['nama', 'Nama Posyandu'], ['desa', 'Desa'], ['aktif', 'Aktif'], ['dusun', 'Dusun']],
  Warga: [['id', 'ID'], ['nik', 'NIK'], ['nkk', 'No KK'], ['nama', 'Nama'], ['lahir', 'Tgl Lahir'], ['jk', 'JK'],
    ['alamat', 'Alamat'], ['rtrw', 'RT/RW'], ['desa', 'Desa'], ['pos', 'Posyandu'], ['hp', 'No HP'], ['ortu', 'Orang Tua'],
    ['hamil', 'Hamil'], ['hpht', 'HPHT'], ['bbPra', 'BB Pra Hamil'], ['tbIbu', 'TB Ibu'], ['nifas', 'Tgl Melahirkan'],
    ['bbLahir', 'BB Lahir'], ['pbLahir', 'PB Lahir'], ['kn', 'KN'], ['kf', 'KF'], ['imun', 'Imunisasi'],
    ['periksaTerakhir', 'Periksa Terakhir'], ['ukurTerakhir', 'Ukur Terakhir'], ['flags', 'Catatan Status'],
    ['aktif', 'Aktif'], ['diubah', 'Diubah'], ['diubahOleh', 'Diubah Oleh'],
    // ditambahkan otomatis di kanan; kolom lama tidak berubah
    ['gakin', 'Gakin'], ['bukuKia', 'Buku KIA'], ['nikIbu', 'NIK Ibu']],
  Pemeriksaan: [['id', 'ID'], ['wargaId', 'Warga ID'], ['pos', 'Posyandu'], ['bulan', 'Bulan'], ['tanggal', 'Tanggal'],
    ['kelompok', 'Kelompok'], ['bb', 'BB'], ['tb', 'PB/TB'], ['lila', 'LiLA'], ['lk', 'LK'], ['td', 'Tensi'], ['gd', 'GDS'],
    ['lp', 'LP'], ['hb', 'Hb'], ['data', 'Data'], ['hasil', 'Hasil'], ['rekap', 'Rekap'], ['rujuk', 'Rujuk'],
    ['petugas', 'Petugas'], ['diubah', 'Diubah']].concat(PERIKSA_COLS.map(c => [c[0], c[1]])),
  Rujukan: [['id', 'ID'], ['pemeriksaanId', 'Pemeriksaan ID'], ['wargaId', 'Warga ID'], ['pos', 'Posyandu'],
    ['tanggal', 'Tanggal'], ['alasan', 'Alasan'], ['status', 'Status'], ['tindakLanjut', 'Tindak Lanjut'],
    ['oleh', 'Oleh'], ['tglTl', 'Tgl Tindak Lanjut']],
  KunjunganRumah: [['id', 'ID'], ['wargaId', 'Warga ID'], ['pos', 'Posyandu'], ['bulan', 'Bulan'], ['tanggal', 'Tanggal'],
    ['kader', 'Nama Kader'], ['bertemu', 'Bertemu'], ['masalah', 'Masalah'], ['bahaya', 'Tanda Bahaya'], ['uraian', 'Uraian'],
    ['tindak', 'Tindak Lanjut'], ['ket', 'Keterangan'], ['hp', 'No HP'], ['rekap', 'Rekap'], ['petugas', 'Petugas'],
    ['diubah', 'Diubah'], ['cid', 'ID Perangkat'], ['jmlBumil', 'Jml Bumil'], ['jmlNifas', 'Jml Nifas'], ['jmlBalita', 'Jml Balita/Apras'],
    ['jmlRemaja', 'Jml Remaja'], ['jmlProduktif', 'Jml Usia Produktif'], ['jmlLansia', 'Jml Lansia']],
  PMT: [['id', 'ID'], ['pos', 'Posyandu'], ['bulan', 'Bulan'], ['jenis', 'Jenis'], ['nama', 'Nama PMT'], ['biaya', 'Biaya'],
    ['porsi', 'Porsi'], ['sumber', 'Sumber Dana'], ['petugas', 'Petugas'], ['diubah', 'Diubah']],
  Rekap: [['bulan', 'Bulan'], ['pos', 'Posyandu'], ['tab', 'Tab'], ['nilai', 'Nilai'], ['diubah', 'Diubah']],
  Target: [['kunci', 'Kunci'], ['indikator', 'Indikator'], ['target', 'Target (%)'], ['ket', 'Keterangan']],
  Log: [['waktu', 'Waktu'], ['email', 'Email'], ['aksi', 'Aksi'], ['detail', 'Detail']],
};

/** Jumlah kolom tiap tab rekap — harus sama dengan TABS di app.js. */
/** Kategori anggota keluarga pada rekap Kunjungan Rumah: [indeks rekap, kolom sheet] */
const KV_KAT = [[2, 'jmlBumil'], [3, 'jmlNifas'], [4, 'jmlBalita'], [5, 'jmlRemaja'], [6, 'jmlProduktif'], [7, 'jmlLansia']];
const TAB_LEN = { balita: 27, bumil: 19, usek: 19, uspro: 22, lansia: 39, kr: 15 };
const GROUP_TABS = ['balita', 'bumil', 'usek', 'uspro', 'lansia'];
const PERAN = ['kader', 'bidan', 'petugas', 'admin']; // petugas = hak bidan + boleh input pemeriksaan/kunjungan

const DEFAULT_POSYANDU = ['Anyelir 1', 'Anyelir 2', 'Anyelir 3', 'Anyelir 4', 'Anyelir 5', 'Anyelir 6', 'Anyelir 7',
  'Dahlia 1', 'Dahlia 2', 'Dahlia 3', 'Dahlia 4', 'Dahlia 5', 'Mawar 1', 'Mawar 2', 'Mawar 3', 'Mawar 4', 'Mawar 5',
  'Mekarsari 1', 'Mekarsari 2', 'Mekarsari 3', 'Melati 1', 'Melati 2', 'Melati 3', 'Melati 4', 'Melati 5', 'Melati 6',
  'Melati 7', 'Sedap Malam 1', 'Sedap Malam 2', 'Sedap Malam 3', 'Sedap Malam 4'];

const DEFAULT_SETTINGS = [
  ['GOOGLE_CLIENT_ID', '', 'OAuth Client ID (Web) dari Google Cloud Console, akhiran .apps.googleusercontent.com'],
  ['NAMA_PUSKESMAS', 'Puskesmas Panumbangan', 'Tampil di aplikasi'],
  ['KONTAK_ADMIN', '', 'Nomor WA / email admin untuk menu Bantuan'],
  ['PETUGAS_GIZI', '', 'Nama petugas gizi untuk tanda tangan lembar Hasil Posyandu (kosong = memakai nama pengguna berperan petugas)'],
];

/** Indikator dashboard. Kunci harus sama dengan IND di app.js. Target diisi admin di sheet Target. */
const DEFAULT_TARGETS = [
  ['ds', 'Partisipasi balita (D/S)', 'Makin tinggi makin baik'],
  ['nd', 'Balita naik berat badan (N/D)', 'Makin tinggi makin baik'],
  ['stunt', 'Balita pendek / sangat pendek (PB/U, TB/U)', 'Batas maksimal: makin rendah makin baik'],
  ['wast', 'Balita BB/PB–BB/TB bermasalah', 'Batas maksimal: makin rendah makin baik'],
  ['under', 'Balita BB/U bermasalah', 'Batas maksimal: makin rendah makin baik'],
  ['kek', 'Ibu hamil KEK (LiLA < 23,5 cm)', 'Batas maksimal: makin rendah makin baik'],
  ['ht', 'Tekanan darah tinggi usia produktif', 'Batas maksimal: makin rendah makin baik'],
  ['lansia', 'Partisipasi lansia (D/S)', 'Makin tinggi makin baik'],
];

/** Target per indikator dari sheet Target → { ds: 80, stunt: 14, ... } (kosong = belum diatur). */
function targets_() {
  return cached_('tgt:' + ver_('data'), targetsBaca_, 3600);
}
function targetsBaca_() {
  let rows = readAll_('Target');
  const have = rows.map(r => r.kunci);
  const add = DEFAULT_TARGETS.filter(t => have.indexOf(t[0]) < 0).map(t => ({ kunci: t[0], indikator: t[1], target: '', ket: t[2] }));
  if (add.length) { append_('Target', add); rows = readAll_('Target'); }
  const out = {};
  rows.forEach(r => {
    const v = parseFloat(String(r.target).replace('%', '').replace(',', '.').trim());
    out[r.kunci] = isNaN(v) ? null : Math.min(100, Math.max(0, v));
  });
  return out;
}

function setting_(key) {
  const c = CacheService.getScriptCache(), ck = 'set:' + key, hit = c.get(ck);
  if (hit !== null) return hit;
  const row = readAll_('Pengaturan').find(r => r.kunci === key);
  const v = row ? String(row.nilai || '').trim() : '';
  c.put(ck, v, 300);
  return v;
}
