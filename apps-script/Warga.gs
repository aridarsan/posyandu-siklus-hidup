/** Data warga (master sasaran). */

const NIK_RE = /^\d{16}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Tanggal yang benar-benar ada di kalender (menolak 2025-02-31, 2025-99-99). */
function isDate_(s) {
  if (!DATE_RE.test(String(s || ''))) return false;
  const a = String(s).split('-').map(Number), d = new Date(Date.UTC(a[0], a[1] - 1, a[2]));
  return d.getUTCFullYear() === a[0] && d.getUTCMonth() === a[1] - 1 && d.getUTCDate() === a[2];
}

/** Selalu daftar teks, apa pun yang dikirim. */
function arr_(v) { return Array.isArray(v) ? v.slice(0, 30).map(x => String(x).slice(0, 200)) : []; }

function num_(v) {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(String(v).replace(',', '.'));
  return isNaN(n) ? null : n;
}

function yaTidak_(v) { return v === 'Ya' || v === 'Tidak' ? v : ''; }

function toClientWarga_(w, rujukMap) {
  const r = rujukMap && rujukMap[w.id];
  return {
    id: w.id, nik: w.nik, nkk: w.nkk, nama: w.nama, jk: w.jk, lahir: w.lahir, alamat: w.alamat, rtrw: w.rtrw,
    desa: w.desa, pos: w.pos, hp: w.hp, ortu: w.ortu, hamil: w.hamil === 'Ya', hpht: w.hpht,
    bbPra: num_(w.bbPra), tbIbu: num_(w.tbIbu), nifas: w.nifas, bbLahir: num_(w.bbLahir), pbLahir: num_(w.pbLahir),
    kn: json_(w.kn, {}), kf: json_(w.kf, {}), imun: json_(w.imun, {}), periksaTerakhir: w.periksaTerakhir,
    last: json_(w.ukurTerakhir, null), flags: json_(w.flags, []),
    gakin: w.gakin, bukuKia: w.bukuKia, nikIbu: w.nikIbu,
    rujuk: r ? r.tanggal : '', rujukId: r ? r.id : '', rujukAlasan: r ? r.alasan : '',
  };
}

/** Tempelkan status rujukan terbuka ke warga (dari cache indeks, yang tidak menyimpan rujukan). */
function withRujuk_(list, rm) {
  list.forEach(w => { const r = rm[w.id]; if (r) { w.rujuk = r.tanggal; w.rujukId = r.id; w.rujukAlasan = r.alasan; } });
  return list;
}

function openRujukMap_(u) {
  const s = scope_(u), m = {};
  readAll_('Rujukan').forEach(r => {
    if (r.status !== 'Baru' || (s !== null && s.indexOf(r.pos) < 0)) return;
    if (!m[r.wargaId] || r.tanggal > m[r.wargaId].tanggal) m[r.wargaId] = r;
  });
  return m;
}

function posyanduList_() {
  if (_DB.posList) return _DB.posList;
  return (_DB.posList = cached_('pl:' + ver_('data'), () =>
    readAll_('Posyandu').filter(p => p.nama && p.aktif !== 'Tidak').map(p => p.nama), 3600));
}

function boot_(u) {
  const out = {
    user: publicUser_(u),
    puskesmas: setting_('NAMA_PUSKESMAS') || 'Puskesmas',
    kontak: setting_('KONTAK_ADMIN'),
    posyandu: posyanduList_(),
    today: today_(),
    fitur: 2, // aplikasi hanya menampilkan ubah/hapus kunjungan bila server sudah mendukung
    targets: targets_(),
  };
  if (u.peran === 'admin') {
    // admin tidak memuat 17 ribu warga saat masuk: cukup jumlah per kelompok (cache), daftar dibuka per halaman (listWarga)
    out.counts = cached_('cnt:' + ver_('data') + ':' + today_(), () => {
      const cnt = { balita: 0, bumil: 0, usek: 0, uspro: 0, lansia: 0 }, d = today_();
      readCols_('Warga', ['lahir', 'hamil', 'hpht', 'nifas', 'aktif']).forEach(w => {
        if (w.aktif !== 'Tidak' && DATE_RE.test(w.lahir)) cnt[groupAt_(w, d, d)]++;
      });
      return cnt;
    });
    out.warga = [];
  } else {
    out.warga = withRujuk_(wargaInScope_(u), openRujukMap_(u)); // kader/bidan/petugas: warga Posyandunya dari cache
  }
  step_('boot selesai');
  return out;
}

function getWarga_(u, id) {
  const w = findBy_('Warga', 'id', id)[0];
  if (!w || w.aktif === 'Tidak') throw apiErr_('NOT_FOUND', 'Warga tidak ditemukan');
  assertScope_(u, w.pos);
  return w;
}

function toClientPeriksa_(r) {
  return { id: r.id, ym: r.bulan, tanggal: r.tanggal, kelompok: r.kelompok, bb: num_(r.bb), tb: num_(r.tb),
    lila: num_(r.lila), lk: num_(r.lk), td: r.td || null, gd: num_(r.gd), lp: num_(r.lp), hb: num_(r.hb),
    data: json_(r.data, {}), hasil: json_(r.hasil, {}), rujuk: r.rujuk === 'Ya', petugas: r.petugas, ver: r.diubah };
}

function wargaDetail_(u, p) {
  const w = getWarga_(u, p.id);
  const hist = findBy_('Pemeriksaan', 'wargaId', w.id).map(toClientPeriksa_).sort((a, b) => a.ym < b.ym ? -1 : 1);
  const kv = findBy_('KunjunganRumah', 'wargaId', w.id).map(toClientKunjungan_).sort((a, b) => a.tanggal < b.tanggal ? 1 : -1);
  return { warga: toClientWarga_(w, openRujukMap_(u)), hist: hist, kunjungan: kv };
}

function cleanWarga_(p, u) {
  const o = {
    nik: String(p.nik || '').replace(/\D/g, ''), nkk: String(p.nkk || '').replace(/\D/g, ''),
    nama: String(p.nama || '').trim().replace(/\s+/g, ' '), lahir: String(p.lahir || ''), jk: String(p.jk || '').toUpperCase(),
    alamat: String(p.alamat || '').trim(), rtrw: String(p.rtrw || '').trim(), desa: String(p.desa || '').trim(),
    pos: String(p.pos || '').trim(), hp: String(p.hp || '').replace(/[^\d+]/g, ''), ortu: String(p.ortu || '').trim(),
  };
  if (p.bbLahir !== undefined) o.bbLahir = num_(p.bbLahir) === null ? '' : num_(p.bbLahir);
  if (p.pbLahir !== undefined) o.pbLahir = num_(p.pbLahir) === null ? '' : num_(p.pbLahir);
  // opsional: hanya diubah bila dikirim (aplikasi/file lama tidak mengosongkan isian ini)
  if (p.gakin !== undefined) o.gakin = yaTidak_(p.gakin);
  if (p.bukuKia !== undefined) o.bukuKia = yaTidak_(p.bukuKia);
  if (p.nikIbu !== undefined) o.nikIbu = String(p.nikIbu || '').replace(/\D/g, '');
  const err = [];
  if (o.nikIbu && !NIK_RE.test(o.nikIbu)) err.push('NIK ibu harus 16 digit');
  if (!NIK_RE.test(o.nik)) err.push('NIK harus 16 digit');
  if (o.nkk && o.nkk.length !== 16) err.push('No KK harus 16 digit');
  if (o.nama.length < 2) err.push('Nama kosong');
  if (!isDate_(o.lahir) || o.lahir > today_() || o.lahir < '1900-01-01') err.push('Tanggal lahir tidak valid');
  if (['L', 'P'].indexOf(o.jk) < 0) err.push('Jenis kelamin harus L atau P');
  if (posyanduList_().indexOf(o.pos) < 0) err.push('Posyandu "' + o.pos + '" tidak ada di daftar');
  else if (u && !inScope_(u, o.pos)) err.push('Posyandu ' + o.pos + ' di luar wilayah akun Anda');
  return { o: o, err: err };
}

function saveWarga_(u, p) {
  if (u.peran === 'kader' && !p.pos) p.pos = u.posList[0];
  const c = cleanWarga_(p, u);
  if (c.err.length) throw apiErr_('INVALID', c.err.join('; '));
  return withLock_(() => {
    const dup = findBy_('Warga', 'nik', c.o.nik).find(w => w.id !== p.id && w.aktif !== 'Tidak');
    // pendaftaran offline yang terkirim dua kali: ID dari perangkat sama → sudah tersimpan
    const baru = !p.id && /^WL[a-z0-9]{10,24}$/.test(String(p.baru || '')) ? String(p.baru) : '';
    if (baru && dup && dup.id === baru && inScope_(u, dup.pos)) return toClientWarga_(dup, openRujukMap_(u));
    // nama dan Posyandu pemilik NIK hanya ditampilkan bila warga itu memang di wilayah akun ini
    if (dup && inScope_(u, dup.pos)) throw apiErr_('DUP', 'NIK sudah terdaftar atas nama ' + dup.nama + ' (Posyandu ' + dup.pos + ')', { id: dup.id });
    if (dup) throw apiErr_('INVALID', 'NIK sudah terdaftar di Posyandu lain. Hubungi admin Puskesmas untuk memindahkan datanya.');
    if (baru && findBy_('Warga', 'id', baru).length) throw apiErr_('INVALID', 'Data warga ini sudah pernah dikirim dengan NIK lain. Muat ulang aplikasi.');
    let w;
    if (p.id) {
      w = getWarga_(u, p.id);
      dirty_('Warga', [{ pos: w.pos }]); // Posyandu lama ikut diperbarui bila warga pindah Posyandu
      Object.assign(w, c.o, { diubah: now_(), diubahOleh: u.email });
      update_('Warga', w);
      log_(u, 'ubah warga', w.id);
    } else {
      w = Object.assign({ id: baru || newId_('W'), kn: '{}', kf: '{}', aktif: 'Ya', diubah: now_(), diubahOleh: u.email }, c.o);
      append_('Warga', [w]);
      log_(u, 'tambah warga', w.id);
    }
    return toClientWarga_(w, openRujukMap_(u));
  });
}

function setHamil_(u, p) {
  return withLock_(() => {
    const w = getWarga_(u, p.id);
    if (p.hamil) {
      if (!isDate_(p.hpht) || p.hpht > today_()) throw apiErr_('INVALID', 'HPHT tidak valid');
      w.hamil = 'Ya'; w.hpht = p.hpht;
      if (num_(p.bbPra) !== null) w.bbPra = num_(p.bbPra);
      if (num_(p.tbIbu) !== null) w.tbIbu = num_(p.tbIbu);
    } else { w.hamil = ''; }
    w.diubah = now_(); w.diubahOleh = u.email;
    update_('Warga', w);
    log_(u, p.hamil ? 'tandai hamil' : 'hapus status hamil', w.id);
    return toClientWarga_(w, openRujukMap_(u));
  });
}

function setMelahirkan_(u, p) {
  if (!isDate_(p.tanggal) || p.tanggal > today_()) throw apiErr_('INVALID', 'Tanggal melahirkan tidak valid');
  return withLock_(() => {
    const w = getWarga_(u, p.id);
    w.hamil = ''; w.nifas = p.tanggal; w.kf = '{}'; w.diubah = now_(); w.diubahOleh = u.email;
    update_('Warga', w);
    log_(u, 'tandai melahirkan', w.id);
    return toClientWarga_(w, openRujukMap_(u));
  });
}

function nonaktifWarga_(u, p) {
  return withLock_(() => {
    const w = getWarga_(u, p.id);
    w.aktif = 'Tidak'; w.diubah = now_(); w.diubahOleh = u.email;
    update_('Warga', w);
    log_(u, 'hapus warga (nonaktif)', { id: w.id, pos: w.pos, alasan: String(p.alasan || '').slice(0, 60) });
    return true;
  });
}

/** (lama) Pencarian tanpa halaman — dipertahankan untuk aplikasi versi lama. */
function searchWarga_(u, p) {
  return listWarga_(u, { q: p.q, pos: p.pos, page: 1, size: 60, full: true }).rows;
}

/**
 * Daftar warga dengan pencarian, filter, dan halaman di server.
 * payload: { q, pos, desa, kel: 'balita'|'bumil'|..., input: 'sudah'|'belum', page (mulai 1), size (10–100) }
 * hasil:   { rows, total, page, size, pages, desa: [daftar desa untuk filter] }
 * rows hanya berisi { id, nama, jk, kel } (±60 byte per warga). Data lengkap diambil lewat wargaDetail saat nama diklik.
 */
function listWarga_(u, p) {
  const pos = p.pos ? String(p.pos) : '';
  if (pos) assertScope_(u, pos);
  const size = Math.min(100, Math.max(10, Number(p.size) || 25));
  const q = String(p.q || '').toLowerCase().replace(/\s/g, '').slice(0, 60);
  const ym = today_().slice(0, 7), d = today_();
  let list = wargaInScope_(u, pos);
  const desa = {};
  list.forEach(w => { if (w.desa) desa[w.desa] = 1; });
  list = list.filter(w =>
    (!p.desa || w.desa === p.desa) &&
    (!q || String(w.nik || '').indexOf(q) >= 0 || String(w.nama || '').toLowerCase().replace(/\s/g, '').indexOf(q) >= 0) &&
    (!p.input || (p.input === 'sudah') === (w.periksaTerakhir === ym)) &&
    (!p.kel || (DATE_RE.test(w.lahir || '') && groupAt_({ lahir: w.lahir, hpht: w.hpht, nifas: w.nifas, hamil: w.hamil ? 'Ya' : '' }, d, d) === p.kel)));
  list.sort((a, b) => String(a.nama).localeCompare(String(b.nama), 'id', { sensitivity: 'base' }));
  const total = list.length, pages = Math.max(1, Math.ceil(total / size)), page = Math.min(pages, Math.max(1, Number(p.page) || 1));
  const slice = list.slice((page - 1) * size, page * size);
  const rows = p.full ? withRujuk_(slice, openRujukMap_(u))
    : slice.map(w => ({ id: w.id, nama: w.nama, jk: w.jk, kel: DATE_RE.test(w.lahir || '') ? groupAt_({ lahir: w.lahir, hpht: w.hpht, nifas: w.nifas, hamil: w.hamil ? 'Ya' : '' }, d, d) : '' }));
  step_('filter & halaman');
  return { rows: rows, total: total, page: page, size: size, pages: pages, desa: Object.keys(desa).sort() };
}

function ukurAwal_(r) {
  const o = { ym: r.bulan };
  UKUR_KEYS.forEach(k => { if (r[k] !== undefined && r[k] !== '') o[k] = r[k]; });
  if (r.td) o.td = r.td;
  return JSON.stringify(o);
}

/** Impor massal dari Excel/CSV (admin). Kunci: NIK. NIK yang sudah ada diperbarui. Maks 1.000 baris per panggilan. */
function importWarga_(u, p) {
  const rows = Array.isArray(p.rows) ? p.rows : [];
  if (rows.length > 1000) throw apiErr_('INVALID', 'Maksimal 1.000 baris per kiriman');
  return withLock_(() => {
    const s = sh_('Warga'), c = cols_('Warga'), n = s.getLastRow();
    const vals = n > 1 ? s.getRange(2, 1, n - 1, c._width).getValues() : [];
    const byNik = {};
    vals.forEach((r, i) => { const k = String(r[c.nik - 1]); if (k) byNik[k] = i; });
    const errors = [], adds = [], awal = [];
    let updated = 0;
    const seen = {};
    rows.forEach((raw, i) => {
      const cl = cleanWarga_(raw, u);
      ['ortu', 'gakin', 'bukuKia', 'nikIbu'].forEach(k => { if (!cl.o[k]) delete cl.o[k]; }); // sel kosong tidak menghapus isian yang sudah ada
      const aw = cleanAwal_(raw);
      ['bbLahir', 'pbLahir'].forEach(k => { if (cl.o[k] === '') delete cl.o[k]; });
      cl.err.push.apply(cl.err, aw.err);
      if (cl.err.length) { errors.push({ i: raw._i != null ? raw._i : i, msg: cl.err.join('; ') }); return; }
      if (seen[cl.o.nik]) { errors.push({ i: raw._i != null ? raw._i : i, msg: 'NIK ganda di file' }); return; }
      seen[cl.o.nik] = 1;
      const idx = byNik[cl.o.nik];
      if (idx !== undefined) {
        const o = Object.assign({}, cl.o, { aktif: 'Ya', diubah: now_(), diubahOleh: u.email });
        vals[idx] = objToRow_('Warga', o, c, vals[idx]);
        if (aw.row) {
          awal.push({ w: { id: String(vals[idx][c.id - 1]), pos: cl.o.pos }, row: aw.row, idx: idx });
        }
        updated++;
      } else {
        const w = Object.assign({ id: newId_('W') + i, kn: '{}', kf: '{}', aktif: 'Ya', diubah: now_(), diubahOleh: u.email }, cl.o);
        if (aw.row) awal.push({ w: w, row: aw.row });
        adds.push(w);
      }
    });
    const uk = siapAwal_(u, awal);
    awal.forEach(x => { // ringkasan di Warga = pengukuran terbaru
      if (!x.jadi) return;
      if (x.idx === undefined) { x.w.ukurTerakhir = ukurAwal_(x.jadi); return; }
      const kini = json_(vals[x.idx][c.ukurTerakhir - 1], {});
      if (!kini.ym || kini.ym <= x.jadi.bulan) vals[x.idx][c.ukurTerakhir - 1] = ukurAwal_(x.jadi);
    });
    if (updated) { s.getRange(2, 1, vals.length, c._width).setValues(vals); dirty_('Warga', null); }
    append_('Warga', adds);
    uk.simpan();
    log_(u, 'impor warga', { baru: adds.length, diperbarui: updated, gagal: errors.length, pengukuranAwal: uk.ukur });
    return { added: adds.length, updated: updated, errors: errors, ukur: uk.ukur, lewat: uk.lewat };
  });
}

/* ---------- umur & kelompok sasaran (sama dengan app.js) ---------- */
function ageMonths_(lahir, at) {
  const b = lahir.split('-').map(Number), d = at.split('-').map(Number);
  return (d[0] - b[0]) * 12 + (d[1] - b[1]) - (d[2] < b[2] ? 1 : 0);
}

/** Kelompok sasaran warga pada rentang bulan [start, end] (yyyy-mm-dd). */
function groupAt_(w, start, end) {
  if (w.hpht && w.hpht <= end) {
    const lahirSesudahHpht = w.nifas && w.nifas > w.hpht;
    if (lahirSesudahHpht ? w.nifas >= start : w.hamil === 'Ya') return 'bumil';
  }
  const m = ageMonths_(w.lahir, end);
  return m < 72 ? 'balita' : m < 216 ? 'usek' : m < 720 ? 'uspro' : 'lansia';
}
