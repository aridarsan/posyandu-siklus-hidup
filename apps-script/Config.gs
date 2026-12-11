/**
 * Posyandu Siklus Hidup — backend Google Apps Script.
 * Struktur sheet. Kolom pertama tiap pasangan = kunci di kode, kedua = judul kolom di Sheet.
 * Jangan mengganti urutan atau judul kolom secara manual; jalankan menu "Siapkan sheet" bila ada sheet yang hilang.
 */
const TZ = 'Asia/Jakarta';

const SCHEMA = {
  Pengaturan: [['kunci', 'Kunci'], ['nilai', 'Nilai'], ['ket', 'Keterangan']],
  Pengguna: [['email', 'Email'], ['nama', 'Nama'], ['peran', 'Peran'], ['posyandu', 'Posyandu'],
    ['status', 'Status'], ['dibuat', 'Ditambahkan'], ['loginTerakhir', 'Login terakhir']],
  Posyandu: [['nama', 'Nama Posyandu'], ['desa', 'Desa'], ['aktif', 'Aktif']],
  Warga: [['id', 'ID'], ['nik', 'NIK'], ['nkk', 'No KK'], ['nama', 'Nama'], ['lahir', 'Tgl Lahir'], ['jk', 'JK'],
    ['alamat', 'Alamat'], ['rtrw', 'RT/RW'], ['desa', 'Desa'], ['pos', 'Posyandu'], ['hp', 'No HP'], ['ortu', 'Orang Tua'],
    ['hamil', 'Hamil'], ['hpht', 'HPHT'], ['bbPra', 'BB Pra Hamil'], ['tbIbu', 'TB Ibu'], ['nifas', 'Tgl Melahirkan'],
    ['bbLahir', 'BB Lahir'], ['pbLahir', 'PB Lahir'], ['kn', 'KN'], ['kf', 'KF'],
    ['periksaTerakhir', 'Periksa Terakhir'], ['ukurTerakhir', 'Ukur Terakhir'], ['flags', 'Catatan Status'],
    ['aktif', 'Aktif'], ['diubah', 'Diubah'], ['diubahOleh', 'Diubah Oleh']],
  Pemeriksaan: [['id', 'ID'], ['wargaId', 'Warga ID'], ['pos', 'Posyandu'], ['bulan', 'Bulan'], ['tanggal', 'Tanggal'],
    ['kelompok', 'Kelompok'], ['bb', 'BB'], ['tb', 'PB/TB'], ['lila', 'LiLA'], ['lk', 'LK'], ['td', 'Tensi'], ['gd', 'GDS'],
    ['lp', 'LP'], ['hb', 'Hb'], ['data', 'Data'], ['hasil', 'Hasil'], ['rekap', 'Rekap'], ['rujuk', 'Rujuk'],
    ['petugas', 'Petugas'], ['diubah', 'Diubah']],
  Rujukan: [['id', 'ID'], ['pemeriksaanId', 'Pemeriksaan ID'], ['wargaId', 'Warga ID'], ['pos', 'Posyandu'],
    ['tanggal', 'Tanggal'], ['alasan', 'Alasan'], ['status', 'Status'], ['tindakLanjut', 'Tindak Lanjut'],
    ['oleh', 'Oleh'], ['tglTl', 'Tgl Tindak Lanjut']],
  KunjunganRumah: [['id', 'ID'], ['wargaId', 'Warga ID'], ['pos', 'Posyandu'], ['bulan', 'Bulan'], ['tanggal', 'Tanggal'],
    ['bertemu', 'Bertemu'], ['masalah', 'Masalah'], ['bahaya', 'Tanda Bahaya'], ['uraian', 'Uraian'],
    ['tindak', 'Tindak Lanjut'], ['ket', 'Keterangan'], ['hp', 'No HP'], ['rekap', 'Rekap'], ['petugas', 'Petugas'],
    ['diubah', 'Diubah']],
  PMT: [['id', 'ID'], ['pos', 'Posyandu'], ['bulan', 'Bulan'], ['jenis', 'Jenis'], ['nama', 'Nama PMT'], ['biaya', 'Biaya'],
    ['porsi', 'Porsi'], ['sumber', 'Sumber Dana'], ['petugas', 'Petugas'], ['diubah', 'Diubah']],
  Rekap: [['bulan', 'Bulan'], ['pos', 'Posyandu'], ['tab', 'Tab'], ['nilai', 'Nilai'], ['diubah', 'Diubah']],
  Log: [['waktu', 'Waktu'], ['email', 'Email'], ['aksi', 'Aksi'], ['detail', 'Detail']],
};

/** Jumlah kolom tiap tab rekap — harus sama dengan TABS di app.js. */
const TAB_LEN = { balita: 27, bumil: 19, usek: 19, uspro: 22, lansia: 39, kr: 15 };
const GROUP_TABS = ['balita', 'bumil', 'usek', 'uspro', 'lansia'];
const PERAN = ['kader', 'bidan', 'admin'];

const DEFAULT_POSYANDU = ['Anyelir 1', 'Anyelir 2', 'Anyelir 3', 'Anyelir 4', 'Anyelir 5', 'Anyelir 6', 'Anyelir 7',
  'Dahlia 1', 'Dahlia 2', 'Dahlia 3', 'Dahlia 4', 'Dahlia 5', 'Mawar 1', 'Mawar 2', 'Mawar 3', 'Mawar 4', 'Mawar 5',
  'Mekarsari 1', 'Mekarsari 2', 'Mekarsari 3', 'Melati 1', 'Melati 2', 'Melati 3', 'Melati 4', 'Melati 5', 'Melati 6',
  'Melati 7', 'Sedap Malam 1', 'Sedap Malam 2', 'Sedap Malam 3', 'Sedap Malam 4'];

const DEFAULT_SETTINGS = [
  ['GOOGLE_CLIENT_ID', '', 'OAuth Client ID (Web) dari Google Cloud Console, akhiran .apps.googleusercontent.com'],
  ['NAMA_PUSKESMAS', 'Puskesmas Panumbangan', 'Tampil di aplikasi'],
  ['KONTAK_ADMIN', '', 'Nomor WA / email admin untuk menu Bantuan'],
];

function setting_(key) {
  const c = CacheService.getScriptCache(), ck = 'set:' + key, hit = c.get(ck);
  if (hit !== null) return hit;
  const row = readAll_('Pengaturan').find(r => r.kunci === key);
  const v = row ? String(row.nilai || '').trim() : '';
  c.put(ck, v, 300);
  return v;
}
