/** Login Google: token ID dari Google Sign-In diverifikasi, lalu dicocokkan dengan sheet Pengguna. */

const SESSION_TTL = 21600; // 6 jam (batas maksimal CacheService)

function login_(idToken) {
  if (!idToken) throw apiErr_('AUTH', 'Token Google kosong');
  const clientId = setting_('GOOGLE_CLIENT_ID');
  if (!clientId) throw apiErr_('CONFIG', 'GOOGLE_CLIENT_ID belum diisi di sheet Pengaturan');
  const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw apiErr_('AUTH', 'Token Google tidak valid atau kedaluwarsa');
  const info = JSON.parse(res.getContentText());
  if (info.aud !== clientId) throw apiErr_('AUTH', 'Token bukan untuk aplikasi ini');
  if (['accounts.google.com', 'https://accounts.google.com'].indexOf(info.iss) < 0) throw apiErr_('AUTH', 'Penerbit token tidak dikenal');
  if (String(info.email_verified) !== 'true') throw apiErr_('AUTH', 'Email Google belum terverifikasi');
  if (Number(info.exp) * 1000 < Date.now()) throw apiErr_('AUTH', 'Token kedaluwarsa, silakan masuk lagi');

  const email = String(info.email).toLowerCase().trim();
  const u = findUser_(email);
  if (!u) throw apiErr_('FORBIDDEN', 'Email ' + email + ' belum terdaftar. Minta admin Puskesmas menambahkan email ini di menu Pengguna.');
  if (u.status !== 'Aktif') throw apiErr_('FORBIDDEN', 'Akun ' + email + ' sedang nonaktif. Hubungi admin Puskesmas.');

  const sid = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  CacheService.getScriptCache().put('s:' + sid, email, SESSION_TTL);
  try { withLock_(() => update_('Pengguna', { _row: u._row, loginTerakhir: now_() })); } catch (e) { /* tidak penting */ }
  log_(u, 'login', '');
  return { session: sid, ttl: SESSION_TTL, user: publicUser_(u, info) };
}

function sessionUser_(sid) {
  if (!sid || typeof sid !== 'string') throw apiErr_('AUTH', 'Silakan masuk dulu');
  const email = CacheService.getScriptCache().get('s:' + sid);
  if (!email) throw apiErr_('AUTH', 'Sesi habis, silakan masuk lagi');
  const u = findUser_(email);
  if (!u || u.status !== 'Aktif') throw apiErr_('FORBIDDEN', 'Akun tidak aktif');
  u.sid = sid;
  return u;
}

function logout_(user) {
  CacheService.getScriptCache().remove('s:' + user.sid);
  return true;
}

function usersAll_() {
  return readAll_('Pengguna').map(u => {
    u.email = String(u.email).toLowerCase().trim();
    u.peran = String(u.peran).toLowerCase().trim();
    u.status = u.status || 'Aktif';
    u.posList = u.peran === 'admin' ? [] : String(u.posyandu).split(',').map(s => s.trim()).filter(Boolean);
    return u;
  }).filter(u => u.email);
}

function findUser_(email) {
  return usersAll_().find(u => u.email === String(email).toLowerCase().trim()) || null;
}

function publicUser_(u, info) {
  return { email: u.email, nama: u.nama || (info && info.name) || u.email, peran: u.peran, posyandu: u.posList,
    foto: info && info.picture || '' };
}

/** null = semua Posyandu (admin). */
function scope_(u) { return u.peran === 'admin' ? null : u.posList; }

function inScope_(u, pos) {
  const s = scope_(u);
  return s === null || s.indexOf(pos) >= 0;
}

function assertScope_(u, pos) {
  if (!inScope_(u, pos)) throw apiErr_('FORBIDDEN', 'Posyandu ' + pos + ' di luar wilayah akun Anda');
}
