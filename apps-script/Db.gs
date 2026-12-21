/** Akses Google Sheet: baca/tulis baris sebagai objek berdasarkan SCHEMA. */

/* Memo per eksekusi: openById, getSheetByName, dan judul kolom cukup dibaca sekali per permintaan
   (sebelumnya dibaca ulang di setiap readAll_/findBy_/append_ → puluhan panggilan Sheets per request). */
var _DB = { ss: null, sh: {}, cols: {}, props: null, dirty: {}, t0: Date.now(), steps: [] };

function ss_() {
  if (_DB.ss) return _DB.ss;
  const id = props_()['SHEET_ID'];
  return (_DB.ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet());
}

function sh_(name) {
  if (_DB.sh[name]) return _DB.sh[name];
  const ss = ss_();
  let s = ss.getSheetByName(name);
  if (!s && SCHEMA[name]) { // sheet baru di versi terbaru: dibuat otomatis
    s = ss.insertSheet(name);
    const t = SCHEMA[name].map(c => c[1]);
    s.getRange(1, 1, 1, t.length).setValues([t]).setFontWeight('bold').setBackground('#141414').setFontColor('#ffffff');
    s.setFrozenRows(1);
    s.getRange(1, 1, s.getMaxRows(), t.length).setNumberFormat('@');
  }
  if (!s) throw apiErr_('CONFIG', 'Sheet "' + name + '" belum ada. Jalankan menu Posyandu Siklus Hidup → Siapkan sheet.');
  return (_DB.sh[name] = s);
}

/** Peta kunci → nomor kolom (1-based), dibaca dari judul baris 1. */
function cols_(name) {
  if (_DB.cols[name]) return _DB.cols[name];
  const s = sh_(name);
  let head = s.getRange(1, 1, 1, Math.max(1, s.getLastColumn())).getValues()[0].map(String);
  const missing = SCHEMA[name].map(c => c[1]).filter(t => head.indexOf(t) < 0);
  if (missing.length) { // kolom baru di versi terbaru: ditambahkan otomatis di kanan
    const at = s.getLastColumn() + 1;
    s.getRange(1, at, 1, missing.length).setValues([missing]).setFontWeight('bold').setBackground('#141414').setFontColor('#ffffff');
    s.getRange(1, at, s.getMaxRows(), missing.length).setNumberFormat('@');
    head = s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0].map(String);
  }
  const map = {};
  SCHEMA[name].forEach(([k, title]) => {
    const i = head.indexOf(title);
    if (i < 0) throw apiErr_('CONFIG', 'Kolom "' + title + '" tidak ada di sheet ' + name + '. Jalankan Siapkan sheet.');
    map[k] = i + 1;
  });
  map._width = head.length;
  return (_DB.cols[name] = map);
}

function cell_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ, 'yyyy-MM-dd');
  if (v === null || v === undefined) return '';
  return typeof v === 'number' ? v : String(v);
}

/** Cegah teks dibaca Sheets sebagai rumus. */
function safe_(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number' || typeof v === 'boolean') return v;
  let s = String(v);
  if (s.length > 45000) throw apiErr_('INVALID', 'Isian terlalu panjang'); // batas sel Sheets 50.000 karakter
  return /^[=+@]/.test(s) || /^-[^\d]/.test(s) ? "'" + s : s;
}

function rowToObj_(name, row, c, rowNo) {
  const o = { _row: rowNo };
  SCHEMA[name].forEach(([k]) => { o[k] = cell_(row[c[k] - 1]); });
  return o;
}

function readAll_(name) {
  const s = sh_(name), c = cols_(name), n = s.getLastRow();
  if (n < 2) return [];
  const vals = s.getRange(2, 1, n - 1, c._width).getValues();
  const out = [];
  for (let i = 0; i < vals.length; i++) {
    if (vals[i].every(v => v === '')) continue;
    out.push(rowToObj_(name, vals[i], c, i + 2));
  }
  return out;
}

/**
 * Baca hanya kolom tertentu (column projection). Kolom yang berdekatan digabung jadi satu getValues(),
 * jadi 6 kolom dari sheet 28 kolom = 1–3 panggilan, bukan 28 kolom × 17.000 baris.
 * Baris yang semua kolom terpilihnya kosong dilewati.
 */
function readCols_(name, keys) {
  const s = sh_(name), c = cols_(name), n = s.getLastRow();
  if (n < 2) return [];
  const idx = keys.map(k => { if (!c[k]) throw apiErr_('CONFIG', 'Kolom ' + k + ' tidak dikenal di ' + name); return c[k]; });
  const sorted = idx.slice().sort((a, b) => a - b), runs = [];
  sorted.forEach(col => { // gabung kolom yang jaraknya ≤ 2 (membaca 1–2 kolom ekstra lebih murah daripada 1 panggilan tambahan)
    const r = runs[runs.length - 1];
    if (r && col - r.end <= 2) r.end = Math.max(r.end, col); else runs.push({ start: col, end: col });
  });
  runs.forEach(r => { r.vals = s.getRange(2, r.start, n - 1, r.end - r.start + 1).getValues(); });
  const where = idx.map(col => { const r = runs.find(x => col >= x.start && col <= x.end); return [r.vals, col - r.start]; });
  const out = [];
  for (let i = 0; i < n - 1; i++) {
    const o = { _row: i + 2 };
    let any = false;
    for (let j = 0; j < keys.length; j++) {
      const v = cell_(where[j][0][i][where[j][1]]);
      if (v !== '') any = true;
      o[keys[j]] = v;
    }
    if (any) out.push(o);
  }
  return out;
}

/** Baris-baris dengan nilai kolom `key` tepat sama dengan `value` (TextFinder, lalu baca barisnya sekaligus). */
function findBy_(name, key, value) {
  const s = sh_(name), c = cols_(name), n = s.getLastRow();
  if (n < 2 || value === '' || value === null || value === undefined) return [];
  const rows = s.getRange(2, c[key], n - 1, 1).createTextFinder(String(value)).matchEntireCell(true).findAll()
    .map(cell => cell.getRow()).sort((a, b) => a - b);
  if (!rows.length) return [];
  const lo = rows[0], hi = rows[rows.length - 1];
  if (rows.length > 1 && hi - lo < 400) { // hasil berdekatan: satu getValues() untuk blok lo..hi
    const block = s.getRange(lo, 1, hi - lo + 1, c._width).getValues();
    return rows.map(r => rowToObj_(name, block[r - lo], c, r));
  }
  return rows.map(r => rowToObj_(name, s.getRange(r, 1, 1, c._width).getValues()[0], c, r));
}

function objToRow_(name, obj, c, base) {
  const row = base ? base.slice() : new Array(c._width).fill('');
  SCHEMA[name].forEach(([k]) => { if (obj[k] !== undefined) row[c[k] - 1] = safe_(obj[k]); });
  return row;
}

function append_(name, objs) {
  if (!objs.length) return;
  const s = sh_(name), c = cols_(name);
  const rows = objs.map(o => objToRow_(name, o, c));
  const rg = s.getRange(s.getLastRow() + 1, 1, rows.length, c._width);
  rg.setNumberFormat('@');
  rg.setValues(rows);
  dirty_(name, objs);
}

/** Menimpa baris `obj._row` (kunci yang tidak disebut di obj dibiarkan). */
function update_(name, obj) {
  const s = sh_(name), c = cols_(name);
  const cur = s.getRange(obj._row, 1, 1, c._width).getValues()[0];
  s.getRange(obj._row, 1, 1, c._width).setValues([objToRow_(name, obj, c, cur)]);
  dirty_(name, [obj.pos !== undefined ? obj : { pos: cell_(cur[(c.pos || 1) - 1]) }]);
}

function deleteRow_(name, rowNo) { sh_(name).deleteRow(rowNo); dirty_(name, null); }

function newId_(prefix) {
  return prefix + Utilities.formatDate(new Date(), TZ, 'yyMMddHHmmss') + Math.floor(Math.random() * 1e4).toString().padStart(4, '0');
}

function now_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'); }
function today_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }

function json_(s, fallback) {
  if (!s) return fallback;
  try { return JSON.parse(s); } catch (e) { return fallback; }
}

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) throw apiErr_('BUSY', 'Server sedang sibuk menyimpan data lain. Coba lagi sebentar.');
  try { return fn(); } finally { flushDirty_(); lock.releaseLock(); } // versi cache dinaikkan sebelum kunci dilepas
}

function log_(user, aksi, detail) {
  try { append_('Log', [{ waktu: now_(), email: user ? user.email : '', aksi: aksi, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) }]); }
  catch (e) { console.error('log gagal', e); }
}
