/** Pemeriksaan bulanan: satu catatan per warga per bulan. Klasifikasi dihitung di aplikasi, server menyimpan & menjumlahkan. */

const UKUR_KEYS = ['bb', 'tb', 'lila', 'lk', 'gd', 'lp', 'hb'];

function cleanVec_(vec, tab) {
  const out = {}, len = TAB_LEN[tab];
  Object.keys(vec || {}).forEach(k => {
    const i = Number(k);
    if (!Number.isInteger(i) || i < 0 || i >= len) return;
    const n = Number(vec[k]);
    if (tab === 'kr' && i >= 2 && i <= 7) { if (Number.isInteger(n) && n > 0 && n <= 20) out[i] = n; } // jumlah anggota keluarga per kategori
    else if (n === 1) out[i] = 1;
  });
  return out;
}

function summaryFrom_(recs) {
  if (!recs.length) return { periksaTerakhir: '', ukurTerakhir: '', flags: '[]' };
  const last = recs.slice().sort((a, b) => a.bulan < b.bulan ? 1 : -1)[0];
  const h = json_(last.hasil, {});
  const ukur = { ym: last.bulan };
  UKUR_KEYS.forEach(k => { if (num_(last[k]) !== null) ukur[k] = num_(last[k]); });
  if (last.td) ukur.td = last.td;
  const hadir = recs.filter(r => r.kelompok !== 'awal').map(r => r.bulan).sort().pop() || ''; // pengukuran awal bukan kedatangan
  return { periksaTerakhir: hadir, ukurTerakhir: JSON.stringify(ukur), flags: JSON.stringify(h._flags || []) };
}

/** Batas wajar pengukuran awal dari impor (sama dengan AWAL di app.js). */
const AWAL_BATAS = { bb: [0.5, 300], tb: [30, 250], lila: [5, 70], lk: [20, 70], lp: [20, 200], gd: [20, 800], hb: [3, 25] };

/** Tanggal perkiraan bila Tgl Ukur dikosongkan: akhir bulan lalu, atau hari ini untuk bayi yang lahir bulan ini. */
function tglAwal_(lahir) {
  const t = today_().split('-').map(Number), d = new Date(Date.UTC(t[0], t[1] - 1, 0)).toISOString().slice(0, 10);
  return d < lahir ? today_() : d;
}

/** Pengukuran awal dari satu baris impor → { row: isian Pemeriksaan | null, err: [] }. */
function cleanAwal_(p) {
  const o = {}, err = [];
  Object.keys(AWAL_BATAS).forEach(k => {
    if (p[k] === undefined || p[k] === null || p[k] === '') return;
    const n = num_(p[k]);
    if (n === null || n < AWAL_BATAS[k][0] || n > AWAL_BATAS[k][1]) err.push(k.toUpperCase() + ' di luar batas'); else o[k] = n;
  });
  if (p.td) {
    const m = /^(\d{2,3})\/(\d{2,3})$/.exec(String(p.td));
    if (!m || +m[1] < 60 || +m[1] > 260 || +m[2] < 30 || +m[2] > 160) err.push('Tekanan darah harus seperti 120/80'); else o.td = p.td;
  }
  if (!Object.keys(o).length) return { row: null, err: err };
  const kira = !p.tglUkur, tgl = kira ? tglAwal_(p.lahir || '') : String(p.tglUkur);
  if (!isDate_(tgl) || tgl > today_() || tgl < p.lahir) err.push('Tanggal ukur tidak valid');
  return { row: Object.assign({ tanggal: tgl, bulan: tgl.slice(0, 7), kira: kira }, o), err: err };
}

/**
 * Menyiapkan pengukuran awal sebagai baris Pemeriksaan berkelompok 'awal': muncul di riwayat dan menjadi pembanding,
 * tetapi tidak menambah rekap, sasaran datang, ekspor SIGIZI, atau lembar Hasil Posyandu.
 * list: [{ w: {id, pos}, row }]. Bulan yang sudah punya pemeriksaan sungguhan tidak ditimpa.
 * Tanpa Tgl Ukur, data awal yang sudah ada diperbarui di bulannya semula. x.jadi = baris yang akan disimpan.
 * Hasil: { ukur, lewat, simpan() }; simpan() dipanggil setelah sheet Warga ditulis.
 */
function siapAwal_(u, list) {
  const ada = {}, awalWarga = {}, adds = [], ubah = [], res = { ukur: 0, lewat: 0 };
  if (list.length) readCols_('Pemeriksaan', ['id', 'wargaId', 'bulan', 'kelompok']).forEach(r => {
    ada[r.wargaId + '|' + r.bulan] = r;
    if (r.kelompok === 'awal' && !(awalWarga[r.wargaId] && awalWarga[r.wargaId].bulan > r.bulan)) awalWarga[r.wargaId] = r;
  });
  list.forEach((x, i) => {
    const kira = x.row.kira, lama = (kira && awalWarga[x.w.id]) || ada[x.w.id + '|' + x.row.bulan];
    if (lama && lama.kelompok !== 'awal') { res.lewat++; return; }
    const rl = lama && findBy_('Pemeriksaan', 'id', lama.id)[0]; // impor ulang: sel kosong tidak menghapus isian lama
    const data = rl ? json_(rl.data, {}) : {};
    ['bb', 'tb', 'lila', 'lk', 'lp', 'gd', 'hb'].forEach(q => { if (x.row[q] !== undefined) data[q] = x.row[q]; });
    if (x.row.td) { data.tds = Number(x.row.td.split('/')[0]); data.tdd = Number(x.row.td.split('/')[1]); }
    const tgl = kira && rl ? { tanggal: rl.tanggal, bulan: rl.bulan } : {};
    if (!kira) delete data.tglKira; else if (!rl) data.tglKira = 1; // penanda "tanggal perkiraan" di riwayat
    const o = Object.assign({}, x.row, tgl, { wargaId: x.w.id, pos: x.w.pos, kelompok: 'awal', data: JSON.stringify(data), hasil: '{}', rekap: '{}', rujuk: 'Tidak', petugas: u.email, diubah: now_() }, periksaCols_(data, {}));
    delete o.kira;
    if (rl) ubah.push(Object.assign({ _row: rl._row, id: rl.id }, o));
    else adds.push(Object.assign({ id: newId_('P') + i }, o));
    x.jadi = rl ? Object.assign({}, rl, o) : o;
    res.ukur++;
  });
  res.simpan = () => { ubah.forEach(o => update_('Pemeriksaan', o)); append_('Pemeriksaan', adds); };
  return res;
}

/** Angka pengukuran di luar batas wajar ditolak, dari mana pun kirimannya. */
function cekUkur_(uk) {
  const err = [];
  Object.keys(AWAL_BATAS).forEach(k => {
    const v = uk[k];
    if (v === undefined || v === null || v === '') return;
    const n = num_(v), b = AWAL_BATAS[k];
    if (n === null || n < b[0] || n > b[1]) err.push(k.toUpperCase() + ' ' + String(v).slice(0, 12) + ' di luar batas ' + b[0] + '–' + b[1]);
  });
  if (uk.td) {
    const m = /^(\d{2,3})\/(\d{2,3})$/.exec(String(uk.td));
    if (!m || +m[1] < 60 || +m[1] > 260 || +m[2] < 30 || +m[2] > 160 || +m[1] <= +m[2]) err.push('Tekanan darah tidak wajar');
  }
  if (err.length) throw apiErr_('INVALID', err.join('; '));
}

/** Kelompok sasaran harus sesuai umur pada tanggal periksa (longgar 12 bulan untuk pergantian kelompok). */
function cekKelompok_(w, kel, tgl) {
  const m = ageMonths_(w.lahir, tgl), r = { balita: [0, 72], usek: [72, 216], uspro: [216, 720], lansia: [720, 1800], bumil: [120, 720] }[kel];
  if (tgl < w.lahir) throw apiErr_('INVALID', 'Tanggal pemeriksaan sebelum tanggal lahir');
  if (kel === 'bumil' && w.jk !== 'P') throw apiErr_('INVALID', 'Kelompok ibu hamil hanya untuk perempuan');
  if (m < r[0] - 12 || m > r[1] + 12) throw apiErr_('INVALID', 'Kelompok sasaran tidak sesuai umur warga pada tanggal itu');
}

function savePemeriksaan_(u, p) {
  if (!isDate_(p.tanggal) || p.tanggal > today_()) throw apiErr_('INVALID', 'Tanggal pemeriksaan tidak valid atau di masa depan');
  if (GROUP_TABS.indexOf(p.kelompok) < 0) throw apiErr_('INVALID', 'Kelompok sasaran tidak dikenal');
  const ym = p.tanggal.slice(0, 7), vec = cleanVec_(p.rekap, p.kelompok);
  vec[1] = 1; // datang
  const uk = p.ukur || {}, cid = /^[a-z0-9]{6,24}$/i.test(String(p.cid || '')) ? String(p.cid) : '';
  cekUkur_(uk);
  return withLock_(() => {
    const w = getWarga_(u, p.wargaId);
    cekKelompok_(w, p.kelompok, p.tanggal);
    const recs = findBy_('Pemeriksaan', 'wargaId', w.id);
    let target = p.editId ? recs.find(r => r.id === p.editId) : recs.find(r => r.bulan === ym);
    if (p.editId && !target) throw apiErr_('NOT_FOUND', 'Data pemeriksaan yang diubah tidak ditemukan');
    const lama = target ? { tanggal: target.tanggal, imun: cleanImun_(json_(target.data, {}).imun) } : null;
    // dua HP mengisi warga dan bulan yang sama: jangan menimpa diam-diam. Kiriman ulang yang sama (cid) tetap diterima.
    if (target && target.kelompok !== 'awal' && !(cid && json_(target.data, {})._cid === cid)
      && (p.editId ? p.ver && p.ver !== target.diubah : true)) {
      throw apiErr_('CONFLICT', 'Pemeriksaan bulan ' + ym + ' sudah diisi ' + (target.petugas === u.email ? 'dari perangkat lain' : 'oleh ' + target.petugas) + '. Data itu tidak ditimpa.', { id: target.id, ym: target.bulan });
    }
    const clash = recs.find(r => r.bulan === ym && (!target || r.id !== target.id));
    if (clash) throw apiErr_('INVALID', 'Sudah ada pemeriksaan bulan ' + ym + '. Ubah data bulan itu dari riwayat.');

    const row = {
      wargaId: w.id, pos: w.pos, bulan: ym, tanggal: p.tanggal, kelompok: p.kelompok,
      bb: num_(uk.bb) ?? '', tb: num_(uk.tb) ?? '', lila: num_(uk.lila) ?? '', lk: num_(uk.lk) ?? '',
      td: /^\d{2,3}\/\d{2,3}$/.test(uk.td || '') ? uk.td : '', gd: num_(uk.gd) ?? '', lp: num_(uk.lp) ?? '', hb: num_(uk.hb) ?? '',
      data: JSON.stringify(Object.assign({}, p.data, { _cid: cid || undefined })), hasil: JSON.stringify(p.hasil || {}), rekap: JSON.stringify(vec),
      rujuk: p.rujuk ? 'Ya' : 'Tidak', petugas: u.email, diubah: now_(),
    };
    Object.assign(row, periksaCols_(p.data, p.hasil));
    if (target) {
      applyRekap_(target.bulan, target.pos, target.kelompok, json_(target.rekap, {}), -1);
      row.id = target.id; row._row = target._row;
      update_('Pemeriksaan', row);
      Object.assign(target, row);
    } else {
      row.id = newId_('P');
      append_('Pemeriksaan', [row]);
      recs.push(row);
    }
    applyRekap_(ym, w.pos, p.kelompok, vec, 1);

    // ringkasan di sheet Warga
    Object.assign(w, summaryFrom_(recs));
    if (p.kn && typeof p.kn === 'object') w.kn = JSON.stringify(Object.assign(json_(w.kn, {}), pickVisit_(p.kn, 3)));
    if (p.kf && typeof p.kf === 'object') w.kf = JSON.stringify(Object.assign(json_(w.kf, {}), pickVisit_(p.kf, 4)));
    if (p.kelompok === 'balita' || lama) {
      const im = json_(w.imun, {}), d = p.data || {};
      if (lama) lama.imun.forEach(k => { if (im[k] === lama.tanggal) delete im[k]; }); // pemeriksaan diubah: catatan lama diganti
      cleanImun_(d.imun).forEach(k => { im[k] = row.tanggal; });
      cleanImun_(d.imunLalu).forEach(k => { if (!im[k]) im[k] = 'Buku KIA'; });
      w.imun = JSON.stringify(im);
    }
    if (num_(p.bbPra) !== null) w.bbPra = num_(p.bbPra);
    if (num_(p.tbIbu) !== null) w.tbIbu = num_(p.tbIbu);
    if (yaTidak_(p.gakin)) w.gakin = p.gakin;
    if (yaTidak_(p.bukuKia)) w.bukuKia = p.bukuKia;
    w.diubah = now_(); w.diubahOleh = u.email;
    update_('Warga', w);

    syncRujukan_(u, row, w, p);
    log_(u, target && p.editId ? 'ubah pemeriksaan' : 'simpan pemeriksaan', { id: row.id, warga: w.id, bulan: ym });
    return { periksa: toClientPeriksa_(row), warga: toClientWarga_(w, openRujukMap_(u)) };
  });
}

function pickVisit_(obj, max) {
  const out = {};
  Object.keys(obj).forEach(k => { const n = Number(k); if (n >= 1 && n <= max && isDate_(obj[k])) out[n] = obj[k]; });
  return out;
}

function syncRujukan_(u, row, w, p) {
  const ex = findBy_('Rujukan', 'pemeriksaanId', row.id)[0];
  if (row.rujuk === 'Ya') {
    const alasan = String(p.alasan || 'Dirujuk kader').slice(0, 500);
    if (ex) { if (ex.status === 'Baru') { ex.alasan = alasan; ex.tanggal = row.tanggal; update_('Rujukan', ex); } }
    else append_('Rujukan', [{ id: newId_('R'), pemeriksaanId: row.id, wargaId: w.id, pos: w.pos, tanggal: row.tanggal,
      alasan: alasan, status: 'Baru', tindakLanjut: '', oleh: '', tglTl: '' }]);
  } else if (ex && ex.status === 'Baru') {
    deleteRow_('Rujukan', ex._row);
  }
}

function deletePemeriksaan_(u, p) {
  return withLock_(() => {
    const r = findBy_('Pemeriksaan', 'id', p.id)[0];
    if (!r) throw apiErr_('NOT_FOUND', 'Data pemeriksaan tidak ditemukan');
    const w = getWarga_(u, r.wargaId);
    applyRekap_(r.bulan, r.pos, r.kelompok, json_(r.rekap, {}), -1);
    const rj = findBy_('Rujukan', 'pemeriksaanId', r.id)[0];
    if (rj && rj.status === 'Baru') deleteRow_('Rujukan', rj._row);
    deleteRow_('Pemeriksaan', findBy_('Pemeriksaan', 'id', p.id)[0]._row);
    Object.assign(w, summaryFrom_(findBy_('Pemeriksaan', 'wargaId', w.id)), { diubah: now_(), diubahOleh: u.email });
    update_('Warga', w);
    log_(u, 'hapus pemeriksaan', { id: r.id, warga: w.id, bulan: r.bulan, data: r.data });
    return { warga: toClientWarga_(w, openRujukMap_(u)) };
  });
}

/* ---------- kunjungan rumah ---------- */
function toClientKunjungan_(k) {
  return { id: k.id, tanggal: k.tanggal, kader: k.kader, bertemu: k.bertemu, masalah: k.masalah, bahaya: k.bahaya, uraian: k.uraian,
    tindak: k.tindak, ket: k.ket, hp: k.hp, petugas: k.petugas,
    anggota: KV_KAT.reduce((o, [i, key]) => { const n = Number(k[key]) || 0; if (n) o[i] = n; return o; }, {}) };
}

/** Simpan kunjungan baru, atau ubah kunjungan yang ada bila p.editId diisi. */
function saveKunjungan_(u, p) {
  if (!isDate_(p.tanggal) || p.tanggal > today_()) throw apiErr_('INVALID', 'Tanggal kunjungan tidak valid');
  const kader = String(p.kader || '').replace(/\s+/g, ' ').trim().slice(0, 100);
  if (!kader) throw apiErr_('INVALID', 'Isi nama kader yang melakukan kunjungan');
  const vec = cleanVec_(p.rekap, 'kr'), masalah = arr_(p.masalah), bahaya = arr_(p.bahaya), tindak = arr_(p.tindak);
  vec[1] = 1;
  const cid = /^[a-z0-9]{6,24}$/i.test(String(p.cid || '')) ? String(p.cid) : '';
  return withLock_(() => {
    const w = getWarga_(u, p.wargaId);
    if (p.tanggal < w.lahir) throw apiErr_('INVALID', 'Tanggal kunjungan sebelum tanggal lahir');
    const lama = p.editId ? findBy_('KunjunganRumah', 'id', p.editId)[0] : null;
    if (p.editId && (!lama || lama.wargaId !== w.id)) throw apiErr_('NOT_FOUND', 'Data kunjungan tidak ditemukan');
    if (!lama && cid) { const dup = findBy_('KunjunganRumah', 'cid', cid)[0]; if (dup) return { id: dup.id }; } // kiriman ulang dari antrean offline
    const row = { id: lama ? lama.id : newId_('K'), cid: lama ? lama.cid : cid, wargaId: w.id, pos: lama ? lama.pos : w.pos, bulan: p.tanggal.slice(0, 7), tanggal: p.tanggal, kader: kader,
      bertemu: String(p.bertemu || ''), masalah: masalah.join('; '), bahaya: bahaya.join('; '),
      uraian: String(p.uraian || ''), tindak: tindak.join('; '), ket: String(p.ket || ''),
      hp: String(p.hp || '').replace(/[^\d+]/g, ''), rekap: JSON.stringify(vec), petugas: u.email, diubah: now_() };
    KV_KAT.forEach(([i, key]) => { row[key] = vec[i] || ''; });
    if (lama) {
      applyRekap_(lama.bulan, lama.pos, 'kr', json_(lama.rekap, {}), -1);
      update_('KunjunganRumah', Object.assign({ _row: lama._row }, row));
    } else append_('KunjunganRumah', [row]);
    applyRekap_(row.bulan, row.pos, 'kr', vec, 1);
    if (row.hp && row.hp !== w.hp) { w.hp = row.hp; update_('Warga', w); }
    const ex = lama ? findBy_('Rujukan', 'pemeriksaanId', row.id)[0] : null;
    if (bahaya.length || tindak.indexOf('Lapor nakes') >= 0) {
      const alasan = 'Kunjungan rumah: ' + [row.bahaya, row.masalah, row.uraian].filter(Boolean).join(' · ').slice(0, 450);
      if (ex) { if (ex.status === 'Baru') { ex.alasan = alasan; ex.tanggal = row.tanggal; update_('Rujukan', ex); } }
      else append_('Rujukan', [{ id: newId_('R'), pemeriksaanId: row.id, wargaId: w.id, pos: w.pos, tanggal: row.tanggal,
        alasan: alasan, status: 'Baru', tindakLanjut: '', oleh: '', tglTl: '' }]);
    } else if (ex && ex.status === 'Baru') deleteRow_('Rujukan', ex._row);
    log_(u, lama ? 'ubah kunjungan rumah' : 'kunjungan rumah', { id: row.id, warga: w.id });
    return { id: row.id };
  });
}

function deleteKunjungan_(u, p) {
  return withLock_(() => {
    const k = findBy_('KunjunganRumah', 'id', p.id)[0];
    if (!k) throw apiErr_('NOT_FOUND', 'Data kunjungan tidak ditemukan');
    getWarga_(u, k.wargaId); // cek wilayah
    applyRekap_(k.bulan, k.pos, 'kr', json_(k.rekap, {}), -1);
    const rj = findBy_('Rujukan', 'pemeriksaanId', k.id)[0];
    if (rj && rj.status === 'Baru') deleteRow_('Rujukan', rj._row);
    deleteRow_('KunjunganRumah', k._row);
    log_(u, 'hapus kunjungan rumah', { id: k.id, warga: k.wargaId, tanggal: k.tanggal, kader: k.kader });
    return true;
  });
}

function listKunjungan_(u, p) {
  const s = scope_(u), bulan = p.bulan || today_().slice(0, 7);
  return readAll_('KunjunganRumah').filter(k => k.bulan === bulan && (s === null || s.indexOf(k.pos) >= 0))
    .map(k => ({ id: k.id, wargaId: k.wargaId, pos: k.pos, tanggal: k.tanggal, kader: k.kader, masalah: k.masalah, bahaya: k.bahaya, tindak: k.tindak,
      anggota: KV_KAT.reduce((o, [i, key]) => { const n = Number(k[key]) || 0; if (n) o[i] = n; return o; }, {}) }));
}

/* ---------- rujukan ---------- */
function listRujukan_(u) {
  const s = scope_(u), wm = {};
  wargaInScope_(u).forEach(w => { wm[w.id] = w; }); // dari cache indeks, bukan baca seluruh sheet Warga
  return readAll_('Rujukan').filter(r => s === null || s.indexOf(r.pos) >= 0).map(r => {
    const w = wm[r.wargaId] || {};
    return { id: r.id, wargaId: r.wargaId, pos: r.pos, tanggal: r.tanggal, alasan: r.alasan, status: r.status,
      tindakLanjut: r.tindakLanjut, oleh: r.oleh, tglTl: r.tglTl,
      nama: w.nama || '(warga dihapus)', lahir: w.lahir || '', jk: w.jk || '', hamil: !!w.hamil, nifas: w.nifas || '' };
  }).sort((a, b) => a.tanggal < b.tanggal ? 1 : -1);
}

function updateRujukan_(u, p) {
  return withLock_(() => {
    const r = findBy_('Rujukan', 'id', p.id)[0];
    if (!r) throw apiErr_('NOT_FOUND', 'Rujukan tidak ditemukan');
    assertScope_(u, r.pos);
    if (p.status === 'Selesai') { r.status = 'Selesai'; r.tindakLanjut = String(p.tindakLanjut || '').slice(0, 1000); r.oleh = u.email; r.tglTl = today_(); }
    else { r.status = 'Baru'; r.tindakLanjut = ''; r.oleh = ''; r.tglTl = ''; }
    update_('Rujukan', r);
    log_(u, 'tindak lanjut rujukan', { id: r.id, status: r.status });
    return { id: r.id, status: r.status, tindakLanjut: r.tindakLanjut, oleh: r.oleh, tglTl: r.tglTl };
  });
}
