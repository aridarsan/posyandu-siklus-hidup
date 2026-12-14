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
  const lastMonth = year === today.slice(0, 4) ? Number(today.slice(5, 7)) : year < today.slice(0, 4) ? 12 : 0;
  const posList = posyanduList_();
  const months = [];
  for (let m = 1; m <= lastMonth; m++) months.push(year + '-' + String(m).padStart(2, '0'));

  // sasaran per bulan × posyandu × kelompok
  const sas = {};
  months.forEach(ym => { sas[ym] = {}; posList.forEach(pp => { sas[ym][pp] = { balita: 0, bumil: 0, usek: 0, uspro: 0, lansia: 0 }; }); });
  readAll_('Warga').forEach(w => {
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
