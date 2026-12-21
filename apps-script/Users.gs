/** Kelola pengguna (khusus admin). Hanya email di sheet Pengguna yang bisa masuk. */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function listUsers_() {
  return usersAll_().map(u => ({ email: u.email, nama: u.nama, peran: u.peran, posyandu: u.posList, status: u.status,
    loginTerakhir: u.loginTerakhir }));
}

function saveUser_(u, p) {
  const email = String(p.email || '').toLowerCase().trim();
  if (!EMAIL_RE.test(email)) throw apiErr_('INVALID', 'Email tidak valid');
  const peran = String(p.peran || '').toLowerCase();
  if (PERAN.indexOf(peran) < 0) throw apiErr_('INVALID', 'Peran harus kader, bidan, petugas, atau admin');
  const all = posyanduList_();
  const pos = peran === 'admin' ? [] : (p.posyandu || []).filter(x => all.indexOf(x) >= 0);
  if (peran === 'kader' && pos.length !== 1) throw apiErr_('INVALID', 'Kader harus memilih tepat satu Posyandu');
  if ((peran === 'bidan' || peran === 'petugas') && !pos.length) throw apiErr_('INVALID', (peran === 'bidan' ? 'Bidan desa' : 'Petugas') + ' harus memilih minimal satu Posyandu');
  const status = p.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif';
  if (email === u.email && (peran !== 'admin' || status !== 'Aktif')) throw apiErr_('INVALID', 'Anda tidak bisa menurunkan atau menonaktifkan akun sendiri');
  return withLock_(() => {
    const ex = usersAll_(true).find(x => x.email === (p.oldEmail || email).toLowerCase());
    if (!p.oldEmail && ex) throw apiErr_('INVALID', 'Email sudah terdaftar');
    if (p.oldEmail && p.oldEmail !== email && usersAll_(true).find(x => x.email === email)) throw apiErr_('INVALID', 'Email sudah terdaftar');
    const row = { email: email, nama: String(p.nama || '').trim(), peran: peran, posyandu: peran === 'admin' ? 'Semua' : pos.join(', '), status: status };
    if (ex) {
      row._row = ex._row; update_('Pengguna', row);
      // hak akses berubah → sesi lama harus masuk ulang dengan hak yang baru
      if (ex.email !== email || ex.peran !== peran || ex.status !== status || ex.posList.join(', ') !== pos.join(', ')) revoke_(ex.email);
    }
    else { row.dibuat = now_(); append_('Pengguna', [row]); }
    log_(u, ex ? 'ubah pengguna' : 'tambah pengguna', row);
    return true;
  });
}

function deleteUser_(u, p) {
  const email = String(p.email || '').toLowerCase();
  if (email === u.email) throw apiErr_('INVALID', 'Anda tidak bisa menghapus akun sendiri');
  return withLock_(() => {
    const ex = usersAll_(true).find(x => x.email === email);
    if (!ex) throw apiErr_('NOT_FOUND', 'Pengguna tidak ditemukan');
    deleteRow_('Pengguna', ex._row);
    revoke_(email);
    log_(u, 'hapus pengguna', email);
    return true;
  });
}
