/** Pintu masuk API. Aplikasi (GitHub Pages) mengirim POST berisi JSON {action, session, payload}. */

/** Dibuat saat dipanggil (bukan saat file dimuat) agar tidak bergantung pada urutan file .gs. */
function actions_() { return {
  boot: { fn: boot_ },
  wargaDetail: { fn: wargaDetail_ },
  saveWarga: { fn: saveWarga_ },
  setHamil: { fn: setHamil_ },
  setMelahirkan: { fn: setMelahirkan_ },
  nonaktifWarga: { fn: nonaktifWarga_ },
  savePemeriksaan: { fn: savePemeriksaan_ },
  deletePemeriksaan: { fn: deletePemeriksaan_ },
  saveKunjungan: { fn: saveKunjungan_ },
  deleteKunjungan: { fn: deleteKunjungan_ },
  listKunjungan: { fn: listKunjungan_ },
  rekapTahun: { fn: rekapTahun_ },
  listPmt: { fn: listPmt_ },
  sigizi: { fn: sigizi_ },
  hasilPosyandu: { fn: hasilPosyandu_ },
  rekapImun: { fn: rekapImun_ },
  savePmt: { fn: savePmt_, roles: ['kader', 'admin'] },
  deletePmt: { fn: deletePmt_, roles: ['kader', 'admin'] },
  listRujukan: { fn: listRujukan_ },
  updateRujukan: { fn: updateRujukan_, roles: ['bidan', 'petugas', 'admin'] },
  searchWarga: { fn: searchWarga_ },
  listWarga: { fn: listWarga_ },
  importWarga: { fn: importWarga_, roles: ['admin'] },
  listUsers: { fn: listUsers_, roles: ['admin'] },
  saveUser: { fn: saveUser_, roles: ['admin'] },
  deleteUser: { fn: deleteUser_, roles: ['admin'] },
  logout: { fn: logout_ },
  revokeSessions: { fn: revokeSessions_, roles: ['admin'] },
}; }

function doGet() {
  return out_({ ok: true, app: 'SIPUSPA API', waktu: now_() });
}

const MAX_BODY = 1500000; // ±1,5 MB per permintaan (impor 500 baris ±150 KB)

function doPost(e) {
  let req;
  const raw = e && e.postData && e.postData.contents || '';
  if (raw.length > MAX_BODY) return out_({ ok: false, error: 'BAD_REQUEST', message: 'Data terlalu besar. Impor dalam beberapa bagian.' });
  try { req = JSON.parse(raw); } catch (err) { return out_({ ok: false, error: 'BAD_REQUEST', message: 'Permintaan tidak valid' }); }
  if (!req || typeof req !== 'object' || typeof req.action !== 'string') return out_({ ok: false, error: 'BAD_REQUEST', message: 'Permintaan tidak valid' });
  try {
    if (req.action === 'login') return out_({ ok: true, data: login_(req.idToken) });
    const a = Object.prototype.hasOwnProperty.call(actions_(), req.action) ? actions_()[req.action] : null;
    if (!a) throw apiErr_('BAD_REQUEST', 'Aksi tidak dikenal');
    const user = sessionUser_(req.session);
    if (a.roles && a.roles.indexOf(user.peran) < 0) throw apiErr_('FORBIDDEN', 'Peran ' + user.peran + ' tidak boleh melakukan ini');
    const data = a.fn(user, req.payload || {});
    flushDirty_();
    return out_(perf_(req.action, { ok: true, data: data }));
  } catch (err) {
    try { flushDirty_(); } catch (e) { /* abaikan */ }
    if (err && err.code) return out_({ ok: false, error: err.code, message: err.message, data: err.data });
    // detail kesalahan hanya dicatat di server; pengguna menerima kode kejadian
    const ref = Utilities.getUuid().slice(0, 8).toUpperCase();
    console.error(ref, req.action, err && err.stack || err);
    if (rl_('logerr', 30, 60)) log_(null, 'error ' + ref, String(req.action) + ': ' + String(err && err.message || err).slice(0, 300));
    return out_({ ok: false, error: 'SERVER_ERROR', message: 'Terjadi kesalahan di server (kode ' + ref + '). Coba lagi; bila berulang, sampaikan kode ini ke admin.' });
  }
}

/** Catat durasi per tahap di log eksekusi; kirim ke aplikasi bila Script Property PERF = 1 (untuk uji). */
function perf_(action, obj) {
  const ms = Date.now() - _DB.t0;
  console.log('[perf] ' + action + ' ' + ms + ' ms ' + _DB.steps.map(s => s[0] + '@' + s[1]).join(' | '));
  if (props_()['PERF'] === '1') obj.perf = { ms: ms, steps: _DB.steps };
  return obj;
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function apiErr_(code, message, data) {
  const e = new Error(message);
  e.code = code;
  if (data) e.data = data;
  return e;
}
