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
  listKunjungan: { fn: listKunjungan_ },
  rekapTahun: { fn: rekapTahun_ },
  listPmt: { fn: listPmt_ },
  savePmt: { fn: savePmt_, roles: ['kader', 'admin'] },
  deletePmt: { fn: deletePmt_, roles: ['kader', 'admin'] },
  listRujukan: { fn: listRujukan_ },
  updateRujukan: { fn: updateRujukan_, roles: ['bidan', 'admin'] },
  searchWarga: { fn: searchWarga_ },
  importWarga: { fn: importWarga_, roles: ['admin'] },
  listUsers: { fn: listUsers_, roles: ['admin'] },
  saveUser: { fn: saveUser_, roles: ['admin'] },
  deleteUser: { fn: deleteUser_, roles: ['admin'] },
  logout: { fn: logout_ },
}; }

function doGet() {
  return out_({ ok: true, app: 'Posyandu Siklus Hidup API', waktu: now_() });
}

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: 'BAD_REQUEST', message: 'Permintaan tidak valid' }); }
  try {
    if (req.action === 'login') return out_({ ok: true, data: login_(req.idToken) });
    const a = actions_()[req.action];
    if (!a) throw apiErr_('BAD_REQUEST', 'Aksi tidak dikenal: ' + req.action);
    const user = sessionUser_(req.session);
    if (a.roles && a.roles.indexOf(user.peran) < 0) throw apiErr_('FORBIDDEN', 'Peran ' + user.peran + ' tidak boleh melakukan ini');
    return out_({ ok: true, data: a.fn(user, req.payload || {}) });
  } catch (err) {
    if (err && err.code) return out_({ ok: false, error: err.code, message: err.message });
    console.error(err && err.stack || err);
    return out_({ ok: false, error: 'SERVER_ERROR', message: 'Terjadi kesalahan di server: ' + (err && err.message || err) });
  }
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function apiErr_(code, message) {
  const e = new Error(message);
  e.code = code;
  return e;
}
