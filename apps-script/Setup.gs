/** Menu di Google Sheet + persiapan awal. */

/** Membuat semua sheet + judul kolom. Aman dijalankan berulang: tidak menghapus data. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Proyek Apps Script ini tidak menempel ke Google Sheet. ' +
    'Buka Google Sheet-nya, lalu menu Ekstensi → Apps Script, dan tempel kode di sana (jangan dari script.google.com).');
  console.log('Menyiapkan sheet di: ' + ss.getName() + ' (' + ss.getUrl() + ')');
  PropertiesService.getScriptProperties().setProperty('SHEET_ID', ss.getId());
  Object.keys(SCHEMA).forEach(name => {
    let s = ss.getSheetByName(name);
    if (!s) s = ss.insertSheet(name);
    const titles = SCHEMA[name].map(c => c[1]);
    const head = s.getLastColumn() ? s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0].map(String) : [];
    const missing = titles.filter(t => head.indexOf(t) < 0);
    if (missing.length) s.getRange(1, head.filter(String).length + 1, 1, missing.length).setValues([missing]);
    const w = s.getLastColumn();
    s.getRange(1, 1, 1, w).setFontWeight('bold').setBackground('#141414').setFontColor('#ffffff');
    s.setFrozenRows(1);
    // semua kolom teks polos: NIK, tanggal, bulan "2026-12", RT/RW tidak diubah Sheets
    s.getRange(1, 1, s.getMaxRows(), w).setNumberFormat('@');
    console.log('✓ Sheet ' + name);
  });
  const set = ss.getSheetByName('Pengaturan');
  const keys = readAll_('Pengaturan').map(r => r.kunci);
  const add = DEFAULT_SETTINGS.filter(r => keys.indexOf(r[0]) < 0).map(r => ({ kunci: r[0], nilai: r[1], ket: r[2] }));
  append_('Pengaturan', add);
  set.setColumnWidth(1, 180); set.setColumnWidth(2, 420); set.setColumnWidth(3, 420);

  targets_(); // isi daftar indikator di sheet Target
  if (!readAll_('Posyandu').length) append_('Posyandu', DEFAULT_POSYANDU.map(n => ({ nama: n, desa: '', aktif: 'Ya' })));
  const me = Session.getEffectiveUser().getEmail().toLowerCase();
  if (me && !findUser_(me)) append_('Pengguna', [{ email: me, nama: 'Admin Puskesmas', peran: 'admin', posyandu: 'Semua', status: 'Aktif', dibuat: now_() }]);
  const def = ss.getSheetByName('Sheet1') || ss.getSheetByName('Lembar1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);
  CacheService.getScriptCache().removeAll(DEFAULT_SETTINGS.map(r => 'set:' + r[0]));
  const msg = 'Sheet siap.\n\nLangkah berikutnya: isi GOOGLE_CLIENT_ID di sheet Pengaturan, lalu Deploy → New deployment → Web app.\nAkun Anda (' + me + ') sudah terdaftar sebagai admin.';
  console.log(msg);
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { /* dijalankan dari editor: pesan ada di Log eksekusi */ }
}

/**
 * Trigger sederhana: edit manual di Google Sheet → versi cache naik, aplikasi langsung memakai data terbaru.
 * (Tanpa ini, perubahan manual baru terlihat setelah cache kedaluwarsa, maksimal 6 jam.)
 */
function onEdit(e) {
  try {
    const name = e && e.range ? e.range.getSheet().getName() : '';
    if (!SCHEMA[name] || name === 'Log') return;
    dirty_(name, null);
    flushDirty_();
  } catch (err) { console.warn('onEdit', err); }
}

/** Kosongkan semua cache aplikasi (menu). Data di sheet tidak berubah. */
function resetCache() {
  bumpVer_(['data', 'w', 'u']);
  try { SpreadsheetApp.getUi().alert('Cache aplikasi dikosongkan. Data berikutnya dibaca ulang dari sheet.'); } catch (e) { console.log('cache dikosongkan'); }
}

/** Otomatis saat Sheet dibuka (muat ulang tab Sheet setelah setup). Jangan dijalankan dari editor. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('SIPUSPA')
    .addItem('1. Siapkan sheet', 'setup')
    .addItem('Hitung ulang rekap', 'rebuildRekap')
    .addItem('Cek pengaturan', 'cekPengaturan')
    .addItem('Kosongkan cache aplikasi', 'resetCache')
    .addToUi();
}

/** Menyusun ulang sheet Rekap dari semua data Pemeriksaan & Kunjungan Rumah. */
function rebuildRekap() {
  withLock_(() => {
    const sum = {};
    const add = (bulan, pos, tab, vec) => {
      const k = bulan + '|' + pos + '|' + tab, cur = sum[k] = sum[k] || {};
      Object.keys(vec).forEach(i => { cur[i] = (cur[i] || 0) + Number(vec[i]); });
    };
    const per = readAll_('Pemeriksaan');
    per.filter(r => r.kelompok !== 'awal').forEach(r => add(r.bulan, r.pos, r.kelompok, json_(r.rekap, {})));
    isiKolomPeriksa_(per);
    readAll_('KunjunganRumah').forEach(r => add(r.bulan, r.pos, 'kr', json_(r.rekap, {})));
    const s = sh_('Rekap');
    if (s.getLastRow() > 1) s.getRange(2, 1, s.getLastRow() - 1, s.getLastColumn()).clearContent();
    append_('Rekap', Object.keys(sum).map(k => { const [bulan, pos, tab] = k.split('|'); return { bulan, pos, tab, nilai: JSON.stringify(sum[k]), diubah: now_() }; }));
  });
  try { SpreadsheetApp.getUi().alert('Rekap selesai dihitung ulang. Kolom isian pemeriksaan untuk data lama juga sudah dilengkapi.'); } catch (e) { /* dijalankan dari editor */ }
}

function cekPengaturan() {
  const msg = [];
  const cid = setting_('GOOGLE_CLIENT_ID');
  msg.push(cid ? '✓ GOOGLE_CLIENT_ID terisi' : '✗ GOOGLE_CLIENT_ID kosong (isi di sheet Pengaturan)');
  if (cid && !/\.apps\.googleusercontent\.com$/.test(cid)) msg.push('  ! Client ID biasanya berakhiran .apps.googleusercontent.com');
  const admins = usersAll_().filter(u => u.peran === 'admin' && u.status === 'Aktif');
  msg.push(admins.length ? '✓ Admin aktif: ' + admins.map(a => a.email).join(', ') : '✗ Belum ada admin aktif');
  msg.push('✓ Posyandu: ' + posyanduList_().length);
  msg.push('Warga: ' + Math.max(0, sh_('Warga').getLastRow() - 1) + ' baris · Pemeriksaan: ' + Math.max(0, sh_('Pemeriksaan').getLastRow() - 1) + ' baris');
  try { SpreadsheetApp.getUi().alert(msg.join('\n')); } catch (e) { console.log(msg.join('\n')); }
}

/** Lengkapi kolom isian pemeriksaan untuk data lama (disimpan sebelum kolomnya ada). Ditulis per kolom sekaligus. */
function isiKolomPeriksa_(per) {
  const s = sh_('Pemeriksaan'), c = cols_('Pemeriksaan');
  per.forEach(r => {
    const flat = periksaCols_(json_(r.data, {}), json_(r.hasil, {}));
    Object.keys(flat).forEach(k => { if (r[k] === '' || r[k] === undefined) r[k] = flat[k]; }); // isian manual di sheet tidak ditimpa
  });
  PERIKSA_COLS.forEach(([k]) => {
    const byRow = {};
    per.forEach(r => { byRow[r._row] = safe_(r[k]); });
    const n = s.getLastRow() - 1;
    if (n < 1) return;
    const vals = [];
    for (let i = 0; i < n; i++) vals.push([byRow[i + 2] !== undefined ? byRow[i + 2] : '']); // baris kosong tetap kosong
    s.getRange(2, c[k], n, 1).setNumberFormat('@').setValues(vals);
  });
}
