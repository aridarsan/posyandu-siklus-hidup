/**
 * Cache server (CacheService) + versi data untuk invalidasi.
 *
 * Cara kerja singkat:
 *  - Setiap tulis ke sheet (append_/update_/deleteRow_) menandai "kotor" lewat dirty_(). Di akhir permintaan
 *    (withLock_ / doPost) flushDirty_() menaikkan versi di Script Properties dalam SATU panggilan.
 *  - Kunci cache memuat nomor versi, jadi data lama otomatis tidak terpakai lagi (tidak perlu menghapus satu per satu).
 *  - Edit manual di Google Sheet ditangkap trigger onEdit (Setup.gs) dan ikut menaikkan versi.
 *
 * Versi yang dipakai:
 *   v:data      → semua data rekap (Warga, Pemeriksaan, KunjunganRumah, PMT, Rekap, Posyandu, Target, Rujukan)
 *   v:w         → seluruh indeks warga (impor massal, edit manual sheet Warga)
 *   v:w:<pos>   → indeks warga satu Posyandu (simpan/ubah/hapus warga, pemeriksaan)
 *   v:u         → daftar pengguna
 */
const CACHE_TTL = 21600;   // 6 jam: batas maksimal CacheService
const CHUNK = 90000;       // ±90 KB per potongan (batas nilai CacheService 100 KB)
const DATA_SHEETS = ['Warga', 'Pemeriksaan', 'KunjunganRumah', 'PMT', 'Rekap', 'Posyandu', 'Target', 'Rujukan'];

function cache_() { return CacheService.getScriptCache(); }

/** Semua Script Properties dibaca sekali per eksekusi. */
function props_() {
  if (!_DB.props) _DB.props = PropertiesService.getScriptProperties().getProperties();
  return _DB.props;
}
function ver_(k) { return props_()['v:' + k] || '0'; }

/** Tandai data berubah. objs = baris yang ditulis (untuk tahu Posyandu mana), null = tidak diketahui. */
function dirty_(name, objs) {
  if (name === 'Log') return; // log audit tidak memengaruhi tampilan data
  if (name === 'Pengguna') { _DB.dirty.u = 1; return; }
  if (DATA_SHEETS.indexOf(name) < 0) return;
  _DB.dirty.data = 1;
  if (name !== 'Warga') return;
  if (!objs) { _DB.dirty.w = 1; return; }
  objs.forEach(o => { if (o && o.pos) _DB.dirty['w:' + o.pos] = 1; else _DB.dirty.w = 1; });
}

/** Naikkan versi semua kunci yang kotor (satu setProperties). Aman dipanggil berkali-kali. */
function flushDirty_() {
  const keys = Object.keys(_DB.dirty);
  if (!keys.length) return;
  _DB.dirty = {};
  bumpVer_(keys);
}
function bumpVer_(keys) {
  const t = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), o = {};
  keys.forEach(k => { o['v:' + k] = t; props_()['v:' + k] = t; });
  PropertiesService.getScriptProperties().setProperties(o); // tanpa menghapus properti lain
}

/* ---------- simpan/ambil objek besar (dipotong per ±90 KB) ---------- */
function bigPut_(key, obj, ttl) {
  const s = JSON.stringify(obj), n = Math.ceil(s.length / CHUNK) || 1, put = {};
  for (let i = 0; i < n; i++) put[key + '#' + i] = s.slice(i * CHUNK, (i + 1) * CHUNK);
  put[key] = String(n);
  try { cache_().putAll(put, ttl || CACHE_TTL); } catch (e) { console.warn('cache penuh/terlalu besar', key, e); }
}
function bigGet_(key) {
  const c = cache_(), n = Number(c.get(key));
  if (!n) return null;
  const keys = []; for (let i = 0; i < n; i++) keys.push(key + '#' + i);
  const parts = c.getAll(keys);
  let s = '';
  for (let i = 0; i < n; i++) { const v = parts[key + '#' + i]; if (v == null) return null; s += v; }
  try { return JSON.parse(s); } catch (e) { return null; }
}
/** Ambil dari cache, atau hitung lalu simpan. */
function cached_(key, build, ttl) {
  const hit = bigGet_(key);
  if (hit !== null) { step_('cache hit ' + key.split(':')[0]); return hit; }
  const v = build();
  bigPut_(key, v, ttl);
  step_('cache isi ' + key.split(':')[0]);
  return v;
}

/* ---------- indeks warga per Posyandu ---------- */
/** Kolom Warga yang dikirim ke aplikasi (Diubah/Diubah Oleh tidak perlu). */
const WARGA_KEYS = ['id', 'nik', 'nkk', 'nama', 'lahir', 'jk', 'alamat', 'rtrw', 'desa', 'pos', 'hp', 'ortu', 'hamil', 'hpht',
  'bbPra', 'tbIbu', 'nifas', 'bbLahir', 'pbLahir', 'kn', 'kf', 'imun', 'periksaTerakhir', 'ukurTerakhir', 'flags', 'aktif',
  'gakin', 'bukuKia', 'nikIbu'];

/** Buang isian kosong ('' / null / {} / [] / false) — >80% kolom Warga kosong, ukuran JSON turun ±50%. */
function compact_(o) {
  const out = {};
  Object.keys(o).forEach(k => {
    const v = o[k];
    if (v === '' || v === null || v === undefined || v === false) return;
    if (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length) return;
    if (Array.isArray(v) && !v.length) return;
    out[k] = v;
  });
  return out;
}

function wiKey_(pos) { return 'wi:' + ver_('w') + ':' + ver_('w:' + pos) + ':' + pos; }

/**
 * Warga aktif per Posyandu → { 'Mawar 5': [warga, ...], ... } (format sama dengan toClientWarga_, tanpa isian kosong).
 * Cache hit: 1 getAll untuk meta + 1 getAll untuk potongan. Cache miss: 1 kali baca sheet Warga, lalu SEMUA
 * Posyandu disimpan sekaligus sehingga permintaan berikutnya (Posyandu lain) juga cepat.
 */
function wargaIndex_(posList) {
  const c = cache_(), out = {}, miss = [];
  const metas = c.getAll(posList.map(wiKey_)), want = [];
  posList.forEach(pos => {
    const n = Number(metas[wiKey_(pos)]);
    if (n > 0) for (let i = 0; i < n; i++) want.push(wiKey_(pos) + '#' + i); else miss.push(pos);
  });
  const parts = want.length ? c.getAll(want) : {};
  posList.forEach(pos => {
    if (miss.indexOf(pos) >= 0) return;
    const k = wiKey_(pos), n = Number(metas[k]);
    let s = '';
    for (let i = 0; i < n; i++) { const v = parts[k + '#' + i]; if (v == null) { s = null; break; } s += v; }
    if (s === null) { miss.push(pos); return; }
    try { out[pos] = JSON.parse(s); } catch (e) { miss.push(pos); }
  });
  step_('indeks warga cache ' + (posList.length - miss.length) + '/' + posList.length);
  if (!miss.length) return out;

  const fresh = {};
  readCols_('Warga', WARGA_KEYS).forEach(w => {
    if (w.aktif === 'Tidak' || !w.id) return;
    (fresh[w.pos] = fresh[w.pos] || []).push(compact_(toClientWarga_(w)));
  });
  step_('baca sheet Warga (' + WARGA_KEYS.length + ' kolom)');
  const all = Object.keys(fresh).concat(miss.filter(p => !fresh[p])), put = {};
  all.forEach(pos => {
    const s = JSON.stringify(fresh[pos] || []), n = Math.ceil(s.length / CHUNK) || 1, k = wiKey_(pos);
    for (let i = 0; i < n; i++) put[k + '#' + i] = s.slice(i * CHUNK, (i + 1) * CHUNK);
    put[k] = String(n);
  });
  try { c.putAll(put, CACHE_TTL); } catch (e) { console.warn('indeks warga tidak tersimpan di cache', e); }
  step_('simpan indeks ke cache (' + Object.keys(put).length + ' kunci)');
  miss.forEach(pos => { out[pos] = fresh[pos] || []; });
  return out;
}

/** Semua warga dalam lingkup akun (array datar). */
function wargaInScope_(u, onlyPos) {
  const s = scope_(u), list = onlyPos ? [onlyPos] : (s === null ? posyanduList_() : s);
  const idx = wargaIndex_(list), out = [];
  list.forEach(p => { (idx[p] || []).forEach(w => out.push(w)); });
  return out;
}

/* ---------- pengukur waktu (lihat checklist di OPTIMASI-PERFORMA.md) ---------- */
function step_(label) { _DB.steps.push([label, Date.now() - _DB.t0]); }
