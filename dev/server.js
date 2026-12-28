/**
 * Server uji lokal — menjalankan kode Apps Script (folder apps-script/) di Node dengan Google Sheet tiruan.
 * Bukan untuk produksi. Data tersimpan di dev/data.json.
 *   node dev/server.js            → http://localhost:4321
 *   node dev/server.js --reset    → hapus data uji lalu isi ulang contoh
 * Uji performa (data besar + tiruan jeda Google Sheets):
 *   DEV_DATA=dev/data-perf.json DEV_WARGA=17075 DEV_SIM=1 node dev/server.js --reset
 *   DEV_SIM=1 → tiap panggilan Sheets diberi jeda ±40 ms + 1 µs/sel, CacheService ±10 ms (perkiraan kasar, bukan angka GAS asli)
 * Login uji memakai tombol email di halaman masuk (token JWT palsu bertanda tangan "dev", ditolak oleh Google asli).
 */
const fs = require('fs'), path = require('path'), http = require('http'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), APP = path.join(ROOT, 'app'), GS = process.env.DEV_GS ? path.resolve(process.env.DEV_GS) : path.join(ROOT, 'apps-script'), DATA = process.env.DEV_DATA ? path.resolve(ROOT, process.env.DEV_DATA) : path.join(__dirname, 'data.json');
const PORT = +process.env.PORT || 4321;
if (process.argv.includes('--reset') && fs.existsSync(DATA)) fs.unlinkSync(DATA);

/* ---------- tiruan jeda layanan Google (DEV_SIM=1) ---------- */
const SIM = process.env.DEV_SIM === '1', SAB = new Int32Array(new SharedArrayBuffer(4));
const sleep = ms => { if (SIM && ms > 0) Atomics.wait(SAB, 0, 0, Math.round(ms)); };
const simCall = cells => sleep(40 + (cells || 0) / 1000);

/* ---------- Google Sheet tiruan ---------- */
const book = fs.existsSync(DATA) ? JSON.parse(fs.readFileSync(DATA, 'utf8')) : { sheets: {}, order: [], props: {} };
const save = () => fs.writeFileSync(DATA, JSON.stringify(book));
let _sv = null; const saveSoon = () => { clearTimeout(_sv); _sv = setTimeout(save, 300); }; // data besar: tulis file sekali setelah beberapa permintaan
function sheet(name) {
  const rows = () => book.sheets[name];
  const width = () => rows().reduce((a, r) => Math.max(a, r.length), 0);
  const cellOut = v => (v === undefined ? '' : v);
  const cellIn = v => (typeof v === 'string' && v.startsWith("'") ? v.slice(1) : v);
  const range = (r, c, nr = 1, nc = 1) => {
    const R = {
      getValues: () => { simCall(nr * nc); return Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => cellOut((rows()[r - 1 + i] || [])[c - 1 + j]))); },
      setValues(vals) { simCall(nr * nc); vals.forEach((row, i) => { const t = rows()[r - 1 + i] = rows()[r - 1 + i] || []; row.forEach((v, j) => { while (t.length < c - 1 + j) t.push(''); t[c - 1 + j] = cellIn(v); }); }); return R; },
      clearContent() { for (let i = 0; i < nr; i++) { const t = rows()[r - 1 + i]; if (t) for (let j = 0; j < nc; j++) t[c - 1 + j] = ''; } return R; },
      createTextFinder(text) { return { matchEntireCell() { return this; }, findAll: () => { simCall(nr); const out = []; for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) if (String(cellOut((rows()[r - 1 + i] || [])[c - 1 + j])) === text) out.push({ getRow: () => r + i }); return out; } }; },
    };
    ['setNumberFormat', 'setFontWeight', 'setBackground', 'setFontColor'].forEach(k => { R[k] = () => R; });
    return R;
  };
  return {
    getName: () => name,
    getLastRow: () => { simCall(); const a = rows(); let n = a.length; while (n && !(a[n - 1] || []).some(v => v !== '' && v != null)) n--; return n; },
    getLastColumn: () => width(), getMaxRows: () => Math.max(1000, rows().length),
    getRange: range, deleteRow: r => { rows().splice(r - 1, 1); },
    setFrozenRows() {}, setColumnWidth() {},
  };
}
const ss = {
  getId: () => 'dev-sheet', getName: () => 'Posyandu (dev)', getUrl: () => 'dev/data.json',
  getSheetByName: n => { sleep(10); return book.sheets[n] ? sheet(n) : null; },
  insertSheet: n => { book.sheets[n] = []; book.order.push(n); return sheet(n); },
  getSheets: () => book.order.map(sheet), deleteSheet() {},
};

/* ---------- layanan Apps Script tiruan ---------- */
const cache = new Map();
const pad = n => String(n).padStart(2, '0');
function formatDate(d, tz, f) {
  const j = new Date(d.getTime() + 7 * 3600e3); // Asia/Jakarta
  const map = { yyyy: j.getUTCFullYear(), yy: String(j.getUTCFullYear()).slice(2), MM: pad(j.getUTCMonth() + 1), dd: pad(j.getUTCDate()), HH: pad(j.getUTCHours()), mm: pad(j.getUTCMinutes()), ss: pad(j.getUTCSeconds()) };
  return f.replace(/yyyy|yy|MM|dd|HH|mm|ss/g, k => map[k]);
}
const ctx = {
  console, JSON, Date, Math, Number, String, Object, Array, Error, isNaN, encodeURIComponent,
  SpreadsheetApp: { openById: () => { sleep(120); return ss; }, getActiveSpreadsheet: () => ss, getUi: () => ({ alert: m => console.log('[alert]', m), createMenu: () => ({ addItem() { return this; }, addToUi() {} }) }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => { sleep(15); return book.props[k] || null; }, setProperty: (k, v) => { sleep(30); book.props[k] = v; },
    getProperties: () => { sleep(15); return Object.assign({}, book.props); }, setProperties: o => { sleep(30); Object.assign(book.props, o); } }) },
  CacheService: { getScriptCache: () => ({ get: k => { sleep(10); return cache.has(k) ? cache.get(k) : null; }, put: (k, v) => { sleep(10); cache.set(k, v); }, remove: k => cache.delete(k), removeAll: ks => ks.forEach(k => cache.delete(k)),
    getAll: ks => { sleep(15); const o = {}; ks.forEach(k => { if (cache.has(k)) o[k] = cache.get(k); }); return o; },
    putAll: o => { sleep(20); Object.keys(o).forEach(k => { if (String(o[k]).length > 100000) throw new Error('Argument too large: ' + k); cache.set(k, o[k]); }); } }) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
  Utilities: { formatDate, getUuid: () => crypto.randomUUID(), base64DecodeWebSafe: s => [...Buffer.from(s, 'base64url')], newBlob: b => ({ getDataAsString: () => Buffer.from(b).toString('utf8') }),
    DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { US_ASCII: 'ascii' }, computeDigest: (a, s) => [...crypto.createHash(a).update(s, 'ascii').digest()].map(x => x > 127 ? x - 256 : x) },
  Session: { getEffectiveUser: () => ({ getEmail: () => 'admin@dev.local' }) },
  UrlFetchApp: { fetch(url) {
    if (/\/certs$/.test(url)) return { getResponseCode: () => 503, getContentText: () => '' }; // token uji tidak ditandatangani Google: saringan awal dilewati
    const tok = decodeURIComponent(url.split('id_token=')[1] || '');
    const parts = tok.split('.');
    if (parts.length !== 3 || parts[2] !== 'dev') return { getResponseCode: () => 400, getContentText: () => '{}' };
    const p = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    return { getResponseCode: () => 200, getContentText: () => JSON.stringify({ aud: p.aud, iss: 'https://accounts.google.com', email_verified: 'true', exp: String(p.exp), email: p.email, name: p.email.split('@')[0] }) };
  } },
  ContentService: { createTextOutput: s => ({ s, setMimeType() { return this; } }), MimeType: { JSON: 'json' } },
};
vm.createContext(ctx);
fs.readdirSync(GS).filter(f => f.endsWith('.gs')).sort().forEach(f => {
  // const/let di level atas tidak menjadi properti global di vm → ubah ke var agar bisa dipanggil dari sini
  const src = fs.readFileSync(path.join(GS, f), 'utf8').replace(/^(const|let) /gm, 'var ');
  vm.runInContext(src, ctx, { filename: f });
});

/* ---------- data contoh ---------- */
if (!book.order.length) { seed(); save(); }
function seed() {
  ctx.setup();
  const set = ctx.readAll_('Pengaturan');
  ctx.update_('Pengaturan', Object.assign(set.find(r => r.kunci === 'GOOGLE_CLIENT_ID'), { nilai: 'dev' }));
  ctx.update_('Pengaturan', Object.assign(set.find(r => r.kunci === 'KONTAK_ADMIN'), { nilai: 'WA 0812-0000-0000 (Admin Puskesmas)' }));
  ctx.append_('Pengguna', [
    { email: 'kader.mawar5@dev.local', nama: 'Kader Mawar 5', peran: 'kader', posyandu: 'Mawar 5', status: 'Aktif', dibuat: ctx.now_() },
    { email: 'bidan@dev.local', nama: 'Bidan Desa Mawar', peran: 'bidan', posyandu: 'Mawar 1, Mawar 2, Mawar 3, Mawar 4, Mawar 5', status: 'Aktif', dibuat: ctx.now_() },
    { email: 'petugas@dev.local', nama: 'Petugas Gizi', peran: 'petugas', posyandu: 'Mawar 4, Mawar 5', status: 'Aktif', dibuat: ctx.now_() },
  ]);
  // warga acak per Posyandu + riwayat pemeriksaan Jan–bulan lalu (angka tiruan, bukan data asli)
  let x = 20240611; const rnd = () => ((x = (x * 1103515245 + 12345) % 2147483648) / 2147483648);
  const today = ctx.today_(), Y = +today.slice(0, 4), M = +today.slice(5, 7);
  const depan = ['Ayu', 'Budi', 'Citra', 'Dadang', 'Euis', 'Fitri', 'Gilang', 'Hani', 'Iwan', 'Jajang', 'Kiki', 'Lilis', 'Maman', 'Neneng', 'Oman', 'Pipit', 'Rani', 'Siti', 'Tati', 'Ujang', 'Yuyun', 'Asep', 'Dede', 'Rina'];
  const belakang = ['Sari', 'Hidayat', 'Rahmawati', 'Suryana', 'Kurniasih', 'Saputra', 'Lestari', 'Permana', 'Nurhayati', 'Mulyana'];
  const W = [], P = [];
  let nik = 3207010000000001;
  ctx.posyanduList_().forEach(pos => {
    const per = Math.max(14, Math.round((+process.env.DEV_WARGA || 0) / 31)), n = pos === 'Mawar 5' ? Math.max(40, per) : per;
    for (let i = 0; i < n; i++) {
      const kind = rnd(); const ageY = kind < .35 ? rnd() * 5.5 : kind < .5 ? 6 + rnd() * 11 : kind < .85 ? 18 + rnd() * 40 : 60 + rnd() * 20;
      const b = new Date(Date.UTC(Y, M - 1, 11) - ageY * 365.25 * 864e5); const lahir = b.toISOString().slice(0, 10);
      const jk = rnd() < .5 ? 'L' : 'P', hamil = jk === 'P' && ageY > 19 && ageY < 38 && rnd() < .25;
      const id = 'W' + (nik % 1e6);
      const w = { id, nik: String(nik++), nkk: '', nama: `${depan[Math.floor(rnd() * depan.length)]} ${belakang[Math.floor(rnd() * belakang.length)]}`, lahir, jk,
        alamat: `Dusun ${['Cibuntu', 'Sukamaju', 'Cikupa', 'Babakan'][i % 4]}`, rtrw: `0${1 + i % 4}/0${1 + i % 3}`, desa: 'Panumbangan', pos, hp: '', ortu: '',
        hamil: hamil ? 'Ya' : '', hpht: hamil ? new Date(Date.UTC(Y, M - 1 - Math.floor(2 + rnd() * 6), 1)).toISOString().slice(0, 10) : '', kn: '{}', kf: '{}', aktif: 'Ya', diubah: ctx.now_(), diubahOleh: 'seed' };
      if (ageY < 6) Object.assign(w, { ortu: `Ibu ${depan[(i * 7) % depan.length]}`, hp: i % 3 ? `0812000${String(10000 + i)}` : '', nikIbu: i % 4 ? String(3207019000000000 + (nik % 1e6)) : '', bukuKia: i % 6 ? 'Ya' : i % 12 ? 'Tidak' : '' });
      if (ageY < 6 || hamil) w.gakin = ['Ya', 'Tidak', 'Tidak', 'Tidak', ''][i % 5];
      W.push(w);
      const g = hamil ? 'bumil' : ageY < 6 ? 'balita' : ageY < 18 ? 'usek' : ageY < 60 ? 'uspro' : 'lansia';
      let bb = g === 'balita' ? 3 + ageY * 2.2 : g === 'usek' ? 18 + ageY * 2.5 : 50 + rnd() * 20, tb = g === 'balita' ? 50 + ageY * 11 : 150 + rnd() * 15;
      for (let m = 1; m < M; m++) {
        if (i >= 40) break; // data besar: hanya sebagian warga punya riwayat (seperti data asli, >80% kosong)
        if (rnd() < (g === 'balita' ? .2 : .45)) continue;
        const ym = `${Y}-${pad(m)}`, vec = { 1: 1 };
        bb = +(bb + (g === 'balita' ? .1 + rnd() * .3 : (rnd() - .5) * .8)).toFixed(1); tb = +(tb + (g === 'balita' ? .4 + rnd() * .6 : 0)).toFixed(1);
        const s = 100 + Math.round(rnd() * 60), d = 60 + Math.round(rnd() * 40), td = `${s}/${d}`;
        const m0 = ctx.ageMonths_(lahir, `${ym}-10`);
        if (g === 'balita') { vec[rnd() < .8 ? 5 : 6] = 1; vec[rnd() < .85 ? 7 : 8] = 1; vec[rnd() < .8 ? 9 : 10] = 1; vec[rnd() < .9 ? 11 : 12] = 1; vec[24] = 1; }
        if (g === 'bumil') { vec[rnd() < .8 ? 3 : 4] = 1; vec[rnd() < .85 ? 5 : 6] = 1; vec[s >= 140 ? 8 : 7] = 1; vec[10] = 1; vec[17] = 1; }
        if (g === 'usek') { vec[5] = 1; vec[9] = 1; vec[17] = 1; }
        if (g === 'uspro' || g === 'lansia') { vec[5] = 1; vec[s >= 140 || d >= 90 ? 12 : 11] = 1; vec[14] = 1; vec[g === 'uspro' ? 20 : 37] = 1; }
        P.push({ id: `P${id}${m}`, wargaId: id, pos, bulan: ym, tanggal: `${ym}-10`, kelompok: g, bb, tb: g === 'bumil' ? '' : tb, lila: g === 'bumil' ? +(22 + rnd() * 5).toFixed(1) : '', lk: '',
          td: g === 'balita' ? '' : td, gd: '', lp: '', hb: '', data: JSON.stringify({ bb, tb, ...(g === 'balita' ? { pmtb: i % 3 ? 'Tidak' : 'Ya', ...(m0 < 6 && i % 4 ? { lay: ['ASI eksklusif'] } : {}), ...(m0 < 10 ? { imun: [['BCG', 'Polio 1'], ['DPT-HB-Hib 1', 'Polio 2', 'PCV 1'], ['IPV 2', 'MR']][Math.min(2, Math.max(0, Math.floor(m0 / 3)))] } : {}) } : { tds: s, tdd: d, ...(g === 'bumil' ? { pmt: i % 2 ? 'Ya' : 'Tidak' } : {}) }), edu: 'Ya' }), hasil: '{}', rekap: JSON.stringify(vec), rujuk: 'Tidak', petugas: 'seed', diubah: ctx.now_() });
      }
      const mine = P.filter(p => p.wargaId === id);
      if (mine.length) Object.assign(w, ctx.summaryFrom_(mine));
    }
  });
  ctx.append_('Warga', W); ctx.append_('Pemeriksaan', P);
  ctx.posyanduList_().forEach((pos, i) => { for (let m = 1; m < M; m++) if ((i + m) % 5) ctx.append_('PMT', [{ id: `M${i}${m}`, pos, bulan: `${Y}-${pad(m)}`, jenis: 'Pangan Lokal Dengan Protein Hewani', nama: 'Bubur ayam sayur', biaya: 80000, porsi: 50, sumber: 'Dana Desa', petugas: 'seed', diubah: ctx.now_() }]); });
  ctx.rebuildRekap();
  console.log(`Data contoh: ${W.length} warga, ${P.length} pemeriksaan`);
}

/* ---------- HTTP ---------- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'POST' && url.pathname === '/api') {
    let body = ''; req.on('data', c => (body += c)); req.on('end', () => {
      let out; const t0 = Date.now();
      vm.runInContext('_DB = { ss: null, sh: {}, cols: {}, props: null, dirty: {}, t0: Date.now(), steps: [] }', ctx); // di GAS, tiap eksekusi mulai bersih
      try { out = ctx.doPost({ postData: { contents: body } }).s; saveSoon(); } catch (e) { console.error(e); out = JSON.stringify({ ok: false, error: 'SERVER_ERROR', message: String(e) }); }
      const a = (() => { try { return JSON.parse(body).action; } catch (e) { return '?'; } })(), o = JSON.parse(out);
      console.log(new Date().toISOString().slice(11, 19), a, o.ok ? 'ok' : `${o.error}: ${o.message}`, `${Date.now() - t0} ms`, `${(out.length / 1024).toFixed(0)} KB`);
      res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(out);
    });
    return;
  }
  if (url.pathname === '/config.js') {
    res.writeHead(200, { 'Content-Type': TYPES['.js'] });
    res.end(`window.CONFIG={API_URL:'/api',CLIENT_ID:'dev',DEV_EMAILS:['kader.mawar5@dev.local','bidan@dev.local','petugas@dev.local','admin@dev.local']};`);
    return;
  }
  const f = path.join(APP, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
  if (!f.startsWith(APP) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(res);
}).listen(PORT, () => console.log(`SIPUSPA (uji lokal) → http://localhost:${PORT}`));
