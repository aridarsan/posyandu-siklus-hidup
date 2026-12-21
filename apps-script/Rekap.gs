/**
 * Rekap bulanan. Sheet "Rekap" menyimpan jumlah per (Bulan, Posyandu, Tab) yang diperbarui setiap kali
 * pemeriksaan/kunjungan disimpan, diubah, atau dihapus. Kolom Sasaran & Tidak datang dihitung dari sheet Warga.
 */

function applyRekap_(bulan, pos, tab, vec, sign) {
  if (!vec || !Object.keys(vec).length) return;
  const rows = readAll_('Rekap');
  let r = rows.find(x => x.bulan === bulan && x.pos === pos && x.tab === tab);
  const cur = r ? json_(r.nilai, {}) : {};
  Object.keys(vec).forEach(k => { cur[k] = Math.max(0, (Number(cur[k]) || 0) + sign * Number(vec[k])); });
  if (r) { r.nilai = JSON.stringify(cur); r.diubah = now_(); update_('Rekap', r); }
  else append_('Rekap', [{ bulan: bulan, pos: pos, tab: tab, nilai: JSON.stringify(cur), diubah: now_() }]);
}

function lastDay_(ym) {
  const [y, m] = ym.split('-').map(Number);
  return ym + '-' + String(new Date(y, m, 0).getDate()).padStart(2, '0');
}

/** Rekap satu tahun untuk semua Posyandu (hanya angka, tanpa data pribadi). */
function rekapTahun_(u, p) {
  const today = today_(), year = /^\d{4}$/.test(String(p.year)) ? String(p.year) : today.slice(0, 4);
  // hasilnya sama untuk semua pengguna (angka saja) → disimpan di cache sampai ada data berubah
  return cached_('rt:' + year + ':' + ver_('data') + ':' + today, () => rekapTahunHitung_(year, today));
}

function rekapTahunHitung_(year, today) {
  const lastMonth = year === today.slice(0, 4) ? Number(today.slice(5, 7)) : year < today.slice(0, 4) ? 12 : 0;
  const posList = posyanduList_();
  const months = [];
  for (let m = 1; m <= lastMonth; m++) months.push(year + '-' + String(m).padStart(2, '0'));

  // sasaran per bulan × posyandu × kelompok
  const sas = {};
  months.forEach(ym => { sas[ym] = {}; posList.forEach(pp => { sas[ym][pp] = { balita: 0, bumil: 0, usek: 0, uspro: 0, lansia: 0 }; }); });
  readCols_('Warga', ['pos', 'lahir', 'hamil', 'hpht', 'nifas', 'aktif']).forEach(w => { // 6 dari 28 kolom
    if (w.aktif === 'Tidak' || !w.lahir || !DATE_RE.test(w.lahir)) return;
    months.forEach(ym => {
      const end = lastDay_(ym);
      if (w.lahir > end || !sas[ym][w.pos]) return;
      sas[ym][w.pos][groupAt_(w, ym + '-01', end)]++;
    });
  });

  const stored = {}, years = {};
  years[today.slice(0, 4)] = 1;
  readAll_('Rekap').forEach(r => {
    if (/^\d{4}-\d{2}$/.test(r.bulan)) years[r.bulan.slice(0, 4)] = 1;
    if (r.bulan.slice(0, 4) === year) stored[r.bulan + '|' + r.pos + '|' + r.tab] = json_(r.nilai, {});
  });
  const pmtSet = {};
  readAll_('PMT').forEach(r => { pmtSet[r.bulan + '|' + r.pos] = 1; });

  const out = {};
  months.forEach(ym => {
    out[ym] = {};
    ['balita', 'bumil', 'usek', 'uspro', 'lansia', 'kr'].forEach(tab => {
      out[ym][tab] = posList.map(pp => {
        const v = new Array(TAB_LEN[tab]).fill(0), st = stored[ym + '|' + pp + '|' + tab] || {};
        Object.keys(st).forEach(k => { v[k] = Number(st[k]) || 0; });
        if (tab === 'kr') {
          v[0] = GROUP_TABS.reduce((a, g) => a + Math.max(0, sas[ym][pp][g] - (Number((stored[ym + '|' + pp + '|' + g] || {})[1]) || 0)), 0);
        } else {
          v[0] = sas[ym][pp][tab];
          v[2] = Math.max(0, v[0] - v[1]);
        }
        return { p: pp, v: v };
      });
    });
    out[ym].input = {};
    posList.forEach(pp => {
      const ada = GROUP_TABS.some(g => (Number((stored[ym + '|' + pp + '|' + g] || {})[1]) || 0) > 0);
      out[ym].input[pp] = !ada ? 'none' : pmtSet[ym + '|' + pp] ? 'done' : 'part';
    });
  });
  return { year: year, months: out, posyandu: posList, years: Object.keys(years).sort().reverse() };
}

/* ---------- PMT ---------- */
function listPmt_(u, p) {
  const s = scope_(u), from = /^\d{4}-\d{2}$/.test(p.from || '') ? p.from : today_().slice(0, 4) + '-01';
  return readAll_('PMT').filter(r => r.bulan >= from && (s === null || s.indexOf(r.pos) >= 0))
    .map(r => ({ id: r.id, pos: r.pos, bulan: r.bulan, jenis: r.jenis, nama: r.nama, biaya: num_(r.biaya) || 0, porsi: num_(r.porsi) || 0, sumber: r.sumber }));
}

function savePmt_(u, p) {
  if (!/^\d{4}-\d{2}$/.test(p.bulan || '')) throw apiErr_('INVALID', 'Bulan tidak valid');
  const pos = u.peran === 'kader' ? u.posList[0] : p.pos;
  assertScope_(u, pos);
  if (!p.jenis) throw apiErr_('INVALID', 'Jenis PMT wajib');
  if (p.jenis !== 'Tidak ada' && !String(p.nama || '').trim()) throw apiErr_('INVALID', 'Nama PMT wajib');
  return withLock_(() => {
    const all = readAll_('PMT');
    const clash = all.find(r => r.pos === pos && r.bulan === p.bulan && r.id !== p.id);
    let row = p.id ? all.find(r => r.id === p.id) : clash;
    if (p.id && !row) throw apiErr_('NOT_FOUND', 'Data PMT tidak ditemukan');
    if (p.id && clash) throw apiErr_('INVALID', 'PMT bulan ' + p.bulan + ' sudah ada');
    const data = { pos: pos, bulan: p.bulan, jenis: p.jenis, nama: String(p.nama || '').trim(), biaya: Math.max(0, num_(p.biaya) || 0),
      porsi: Math.max(0, Math.round(num_(p.porsi) || 0)), sumber: p.sumber || '', petugas: u.email, diubah: now_() };
    if (row) { Object.assign(row, data); update_('PMT', row); }
    else { row = Object.assign({ id: newId_('M') }, data); append_('PMT', [row]); }
    log_(u, 'simpan PMT', { id: row.id, bulan: p.bulan, pos: pos });
    return { id: row.id, pos: row.pos, bulan: row.bulan, jenis: row.jenis, nama: row.nama, biaya: row.biaya, porsi: row.porsi, sumber: row.sumber, replaced: !!(clash && !p.id) };
  });
}

function deletePmt_(u, p) {
  return withLock_(() => {
    const r = findBy_('PMT', 'id', p.id)[0];
    if (!r) throw apiErr_('NOT_FOUND', 'Data PMT tidak ditemukan');
    assertScope_(u, r.pos);
    deleteRow_('PMT', r._row);
    log_(u, 'hapus PMT', { id: r.id, bulan: r.bulan, pos: r.pos });
    return true;
  });
}

/* ---------- ekspor SIGIZI (template impor pengukuran balita, sheet "MDL") ---------- */
function sigizi_(u, p) {
  const ym = /^\d{4}-\d{2}$/.test(p.bulan || '') ? p.bulan : today_().slice(0, 7);
  const sc = scope_(u);
  const pos = p.pos && p.pos !== 'Semua' ? String(p.pos) : '';
  if (pos) assertScope_(u, pos);
  const wm = {};
  readCols_('Warga', ['id', 'nik', 'nama', 'lahir']).forEach(w => { wm[w.id] = w; });
  const byW = {};
  readCols_('Pemeriksaan', ['wargaId', 'pos', 'bulan', 'tanggal', 'kelompok', 'bb', 'tb', 'lila', 'lk', 'data']).forEach(r => {
    if (r.kelompok !== 'balita') return;
    (byW[r.wargaId] = byW[r.wargaId] || []).push(r);
  });
  const yn = b => b ? 'Ya' : 'Tidak';
  const out = [], salah = [];
  Object.keys(byW).forEach(id => {
    const w = wm[id], recs = byW[id];
    const cur = recs.find(r => r.bulan === ym);
    if (!w || !cur || !w.lahir || !DATE_RE.test(w.lahir)) return;
    if (sc !== null && sc.indexOf(cur.pos) < 0) return;
    if (pos && cur.pos !== pos) return;
    const d = json_(cur.data, {}), lay = Array.isArray(d.lay) ? d.lay : [];
    const umur = ageMonths_(w.lahir, cur.tanggal);
    if (umur < 0 || umur > 71) { salah.push({ pos: cur.pos, nama: w.nama, tanggal: cur.tanggal, lahir: w.lahir }); return; }
    // ASI eksklusif per bulan umur 0–5 dari riwayat; sekali tidak eksklusif, bulan sesudahnya juga tidak
    const asi = ['', '', '', '', '', '', ''];
    let putus = false;
    recs.filter(r => r.tanggal <= cur.tanggal).sort((a, b) => a.tanggal < b.tanggal ? -1 : 1).forEach(r => {
      const m = ageMonths_(w.lahir, r.tanggal);
      if (m < 0 || m > 5) return;
      const l = json_(r.data, {}).lay || [];
      const eks = !putus && l.indexOf('ASI eksklusif') >= 0;
      if (!eks) putus = true;
      asi[m] = yn(eks);
    });
    out.push({
      pos: cur.pos, nik: w.nik, nama: w.nama, tanggal: cur.tanggal, umur: umur,
      bb: cur.bb, tb: cur.tb, lila: cur.lila, lk: cur.lk,
      cara: cur.tb === '' ? '' : (d.cara === 'Berdiri' ? 'Berdiri' : d.cara === 'Telentang' ? 'Terlentang' : (umur < 24 ? 'Terlentang' : 'Berdiri')),
      vita: umur < 6 ? '' : yn(lay.indexOf('Vitamin A') >= 0),
      asi: asi,
      kelas: d.kib === 'Ya' || d.kib === 'Tidak' ? d.kib : '',
      mbg: d.mbg === 'Ya' || d.mbg === 'Tidak' ? d.mbg : '',
    });
  });
  out.sort((a, b) => a.pos === b.pos ? String(a.nama).localeCompare(String(b.nama)) : (a.pos < b.pos ? -1 : 1));
  log_(u, 'ekspor sigizi', { bulan: ym, pos: pos || 'semua', baris: out.length });
  return { bulan: ym, rows: out, salah: salah };
}

/* ---------- rekap imunisasi per antigen ---------- */
function rekapImun_(u, p) {
  const y = /^\d{4}$/.test(String(p.tahun || '')) ? String(p.tahun) : today_().slice(0, 4);
  const sc = scope_(u);
  const pos = p.pos && p.pos !== 'Semua' ? String(p.pos) : '';
  if (pos) assertScope_(u, pos);
  const jk = {}, months = {}, anak = {};
  const inPos = pp => (sc === null || sc.indexOf(pp) >= 0) && (!pos || pp === pos);
  const add = (ym, k, s) => { const m = months[ym] = months[ym] || {}; m[k] = m[k] || { L: 0, P: 0 }; m[k][s]++; };
  // IDL: dihitung sekali per anak, pada bulan antigen IDL terakhir diberikan (bukan dari Buku KIA saja)
  readCols_('Warga', ['id', 'pos', 'jk', 'imun']).forEach(w => {
    const s = jk[w.id] = w.jk === 'P' ? 'P' : 'L';
    if (!inPos(w.pos)) return;
    const H = json_(w.imun, {});
    if (!IDL.every(k => H[k])) return;
    const tgl = IDL.map(k => String(H[k])).filter(t => /^\d{4}-\d{2}-\d{2}/.test(t)).sort().pop();
    if (tgl && tgl.slice(0, 4) === y) add(tgl.slice(0, 7), '_idl', s);
  });
  // dosis per antigen; balita diimunisasi dihitung per anak (bukan per antigen)
  readCols_('Pemeriksaan', ['wargaId', 'pos', 'bulan', 'kelompok', 'data']).forEach(r => {
    if (r.kelompok !== 'balita' || String(r.bulan).slice(0, 4) !== y || !inPos(r.pos)) return;
    const d = json_(r.data, {}), im = cleanImun_(d.imun), s = jk[r.wargaId] || 'L', ym = r.bulan;
    im.forEach(k => add(ym, k, s));
    if (im.length || (Array.isArray(d.lay) && d.lay.indexOf('Imunisasi') >= 0)) {
      const A = anak[ym] = anak[ym] || {};
      if (!A[r.wargaId]) { A[r.wargaId] = s; add(ym, '_anak', s); }
    }
  });
  // kumulatif balita diimunisasi: anak unik sejak Januari
  const seen = {}, z = () => ({ L: 0, P: 0 });
  let kum = z();
  for (let i = 1; i <= 12; i++) {
    const ym = y + '-' + String(i).padStart(2, '0');
    Object.keys(anak[ym] || {}).forEach(id => { if (!seen[id]) { seen[id] = 1; kum[anak[ym][id]]++; } });
    if (kum.L + kum.P) { months[ym] = months[ym] || {}; months[ym]._anakKum = { L: kum.L, P: kum.P }; }
  }
  return { tahun: y, antigen: ANTIGEN, idl: IDL, months: months };
}
