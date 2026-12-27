/**
 * Lembar "Hasil Kegiatan Pelaksanaan Posyandu" (template hasil_posyandu.xlsx).
 * Server mengirim baris mentah per Posyandu; status gizi (tabel Permenkes) dan file Excel disusun di aplikasi (hasil.js).
 *
 * Umur tiap balita dihitung pada tanggal pemeriksaannya, atau akhir bulan bila tidak datang, dan dipakai untuk semua baris
 * (S, K, D, N, T), jadi D tidak pernah melebihi S di kolom umur yang sama.
 */
function hasilPosyandu_(u, p) {
  const ym = String(p.bulan || '');
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(ym) || ym > today_().slice(0, 7)) throw apiErr_('INVALID', 'Bulan tidak valid');
  const sc = scope_(u), pos = p.pos && p.pos !== 'Semua' ? String(p.pos) : '';
  if (pos) assertScope_(u, pos);
  const daftar = pos ? [pos] : (sc === null ? posyanduList_() : sc), ada = {}, end = lastDay_(ym);
  daftar.forEach((n, i) => { ada[n] = i; });

  const per = readCols_('Pemeriksaan', ['wargaId', 'pos', 'bulan', 'tanggal', 'kelompok', 'bb', 'tb', 'lila', 'td', 'data', 'rekap'])
    .filter(r => r.kelompok !== 'awal'); // pengukuran awal dari impor bukan kedatangan
  const cur = {}, wm = {};
  per.forEach(r => { if (r.bulan === ym) cur[r.wargaId] = r; });
  const semua = wargaInScope_(u, pos);
  semua.forEach(w => { wm[w.id] = w; });
  // diperiksa bulan itu di Posyandu ini, tetapi sekarang pindah Posyandu atau dinonaktifkan
  const hilang = {};
  Object.keys(cur).forEach(id => { if (!wm[id] && ada[cur[id].pos] !== undefined) hilang[id] = 1; });
  if (Object.keys(hilang).length) readCols_('Warga', WARGA_KEYS).forEach(w => { if (hilang[w.id]) wm[w.id] = compact_(toClientWarga_(w)); });
  step_('baca warga & pemeriksaan');

  const balita = [], bumil = [], imun = [], bayi = {};
  Object.keys(wm).forEach(id => {
    const w = wm[id], r = cur[id], i = ada[r ? r.pos : w.pos];
    if (i === undefined || !DATE_RE.test(w.lahir || '')) return;
    const d = r ? json_(r.data, {}) : {};
    const alamat = [w.alamat, w.rtrw && 'RT/RW ' + w.rtrw].filter(Boolean).join(' ');
    if (r && r.kelompok === 'bumil') {
      const mg = DATE_RE.test(w.hpht || '') ? Math.floor((Date.parse(r.tanggal) - Date.parse(w.hpht)) / 6048e5) : -1;
      bumil.push({ p: i, nama: w.nama, umur: Math.floor(ageMonths_(w.lahir, r.tanggal) / 12), alamat: alamat, mg: mg >= 0 && mg <= 44 ? mg : '',
        td: r.td, lila: num_(r.lila), bb: num_(r.bb), tb: num_(d.tbibu) || num_(w.tbIbu), pmt: yaTidak_(d.pmt), g: w.gakin || '' });
      return;
    }
    if (r && r.kelompok === 'balita') {
      const im = cleanImun_(d.imun);
      if (im.length) { const ibu = ibuDari_(w, semua); imun.push({ p: i, nama: w.nama, jk: w.jk, lahir: w.lahir, ibu: ibu.nama, nikIbu: ibu.nik, alamat: alamat, hp: w.hp || ibu.hp, jenis: im.join(', ') }); }
    }
    if (!r && w.lahir > end) return;
    let m = ageMonths_(w.lahir, r ? r.tanggal : end);
    if (m < 0) m = Math.max(0, ageMonths_(w.lahir, end)); // tanggal ukur sebelum lahir: salah ketik, tetap dihitung
    if (m > 59) return;
    const kia = w.bukuKia || (Object.keys(w.imun || {}).some(k => w.imun[k] === 'Buku KIA') ? 'Ya' : ''); // imunisasi disalin dari Buku KIA = punya
    const b = { p: i, jk: w.jk === 'P' ? 'P' : 'L', m: m, g: w.gakin || '', k: kia };
    if (r) {
      const v = json_(r.rekap, {}), lay = Array.isArray(d.lay) ? d.lay : [];
      Object.assign(b, { d: 1, n: v[5] ? 1 : 0, t: v[6] ? 1 : 0, nama: w.nama, ortu: w.ortu || '', lahir: w.lahir, bb: num_(r.bb), tb: num_(r.tb),
        cara: d.cara || '', alamat: alamat, pmt: yaTidak_(d.pmtb) || (lay.indexOf('PMT pangan lokal') >= 0 ? 'Ya' : '') });
      if (m >= 1 && m <= 6) bayi[id] = b;
    }
    balita.push(b);
  });

  // ASI eksklusif sampai umur m: semua catatan umur 0-5 bulan bertanda ASI eksklusif (sekali putus, tidak dihitung lagi)
  const asi = {};
  per.forEach(r => {
    if (!bayi[r.wargaId] || r.tanggal > cur[r.wargaId].tanggal) return;
    const m = ageMonths_(wm[r.wargaId].lahir, r.tanggal);
    if (m < 0 || m > 5) return;
    const ok = (json_(r.data, {}).lay || []).indexOf('ASI eksklusif') >= 0;
    asi[r.wargaId] = asi[r.wargaId] === undefined ? ok : asi[r.wargaId] && ok;
  });
  Object.keys(bayi).forEach(id => { if (asi[id]) bayi[id].e = 1; });

  const info = {}, users = usersAll_().filter(x => x.status === 'Aktif'), gizi = setting_('PETUGAS_GIZI');
  readAll_('Posyandu').forEach(x => { info[x.nama] = x; });
  const nama = (peran, n) => users.filter(x => x.peran === peran && x.nama && x.posList.indexOf(n) >= 0).map(x => x.nama);
  const out = daftar.map(n => {
    const ws = semua.filter(w => w.pos === n), x = info[n] || {};
    return { nama: n, desa: x.desa || terbanyak_(ws.map(w => w.desa)),
      dusun: x.dusun || terbanyak_(ws.map(w => String(w.alamat || '').replace(/^\s*(dusun|dsn\.?|kp\.?|kampung)\s+/i, '').replace(/[\s,]*rt\b.*$/i, '').trim())),
      gizi: gizi ? [gizi] : nama('petugas', n), bidan: nama('bidan', n), kader: nama('kader', n) };
  });
  const urut = (a, b) => a.p - b.p || String(a.nama || '').localeCompare(String(b.nama || ''), 'id');
  log_(u, 'ekspor hasil posyandu', { bulan: ym, pos: pos || 'semua' });
  return { bulan: ym, pos: out, balita: balita.sort(urut), bumil: bumil.sort(urut), imun: imun.sort(urut) };
}

/** Isian yang dipakai sedikitnya 60% warga; selain itu kosong supaya tidak menebak. */
function terbanyak_(arr) {
  const n = {}, isi = arr.filter(Boolean);
  isi.forEach(v => { n[v] = (n[v] || 0) + 1; });
  const top = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
  return top && n[top] >= isi.length * 0.6 ? top : '';
}

/** Ibu dari anak: NIK Ibu yang diisi, lalu perempuan di KK yang sama (nama cocok, atau satu-satunya bila Orang Tua kosong). */
function ibuDari_(w, semua) {
  if (w.nikIbu) {
    const x = semua.find(o => o.nik === w.nikIbu);
    return { nama: x ? x.nama : w.ortu || '', nik: w.nikIbu, hp: x && x.hp || '' };
  }
  const ortu = String(w.ortu || '').toLowerCase();
  const calon = !w.nkk ? [] : semua.filter(o => o.nkk === w.nkk && o.jk === 'P' && o.id !== w.id && DATE_RE.test(o.lahir || '')
    && ageMonths_(o.lahir, w.lahir) >= 168 && ageMonths_(o.lahir, w.lahir) <= 600);
  const x = ortu ? calon.find(o => ortu.indexOf(String(o.nama).toLowerCase()) >= 0) : calon.length === 1 ? calon[0] : null;
  return x ? { nama: x.nama, nik: x.nik, hp: x.hp || '' } : { nama: w.ortu || '', nik: '', hp: '' };
}
