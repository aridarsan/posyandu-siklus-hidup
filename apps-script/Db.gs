/** Akses Google Sheet: baca/tulis baris sebagai objek berdasarkan SCHEMA. */

function ss_() {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}

function sh_(name) {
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
  return s;
}

/** Peta kunci → nomor kolom (1-based), dibaca dari judul baris 1. */
function cols_(name) {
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
  return map;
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

/** Baris-baris dengan nilai kolom `key` tepat sama dengan `value` (pakai TextFinder, cepat untuk sheet besar). */
function findBy_(name, key, value) {
  const s = sh_(name), c = cols_(name), n = s.getLastRow();
  if (n < 2 || value === '' || value === null || value === undefined) return [];
  const cells = s.getRange(2, c[key], n - 1, 1).createTextFinder(String(value)).matchEntireCell(true).findAll();
  return cells.map(cell => {
    const r = cell.getRow();
    return rowToObj_(name, s.getRange(r, 1, 1, c._width).getValues()[0], c, r);
  });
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
}

/** Menimpa baris `obj._row` (kunci yang tidak disebut di obj dibiarkan). */
function update_(name, obj) {
  const s = sh_(name), c = cols_(name);
  const cur = s.getRange(obj._row, 1, 1, c._width).getValues()[0];
  s.getRange(obj._row, 1, 1, c._width).setValues([objToRow_(name, obj, c, cur)]);
}

function deleteRow_(name, rowNo) { sh_(name).deleteRow(rowNo); }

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
  try { return fn(); } finally { lock.releaseLock(); }
}

function log_(user, aksi, detail) {
  try { append_('Log', [{ waktu: now_(), email: user ? user.email : '', aksi: aksi, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) }]); }
  catch (e) { console.error('log gagal', e); }
}
