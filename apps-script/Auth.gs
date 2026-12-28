/** Login Google: token ID dari Google Sign-In diverifikasi, lalu dicocokkan dengan sheet Pengguna. */

const SESSION_IDLE = 3600;            // sesi berakhir setelah 60 menit tanpa aktivitas
const SESSION_MAX_MS = 10 * 3600e3;   // dan paling lama 10 jam sejak masuk
const LOGIN_PER_MIN = 60;             // batas percobaan login seluruh aplikasi per menit
const LOGIN_PER_EMAIL = 10;           // batas percobaan login per email per 10 menit
const REQ_PER_MIN = 120;              // batas permintaan per sesi per menit

/** Penghitung sederhana per jendela waktu (CacheService). true = masih di bawah batas. */
function rl_(key, max, windowSec) {
  const c = CacheService.getScriptCache(), k = 'rl:' + key + ':' + Math.floor(Date.now() / 1000 / windowSec);
  const n = Number(c.get(k) || 0) + 1;
  c.put(k, String(n), windowSec + 5);
  return n <= max;
}

/** Baca isi token JWT tanpa memverifikasi tanda tangan (verifikasi tetap oleh Google). Untuk menolak token palsu sebelum memakai kuota. */
function jwtPayload_(t) {
  if (typeof t !== 'string' || t.length > 4096 || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(t)) return null;
  try {
    let b = t.split('.')[1];
    b += '='.repeat((4 - b.length % 4) % 4);
    return JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(b)).getDataAsString());
  } catch (e) { return null; }
}

/** Kunci publik Google (JWKS), disimpan di cache 1 jam. null = tidak bisa diambil. */
function googleKeys_(fresh) {
  const c = CacheService.getScriptCache(), raw = fresh ? null : c.get('gjwks');
  if (raw) return json_(raw, null);
  try {
    const res = UrlFetchApp.fetch('https://www.googleapis.com/oauth2/v3/certs', { muteHttpExceptions: true });
    const keys = res.getResponseCode() === 200 ? JSON.parse(res.getContentText()).keys : null;
    if (!keys || !keys.length) return null;
    c.put('gjwks', JSON.stringify(keys), 3600);
    return keys;
  } catch (e) { return null; }
}

/**
 * Saringan awal: apakah token benar ditandatangani Google (RS256)? true / false / null (tidak bisa diperiksa).
 * Dengan ini login palsu ditolak tanpa menghitung batas percobaan milik email orang lain dan tanpa memakai kuota.
 * Keputusan akhir tetap dari tokeninfo Google di loginVerified_.
 */
function jwtSigned_(t) {
  try {
    const hex = b => b.map(x => ('0' + (x & 255).toString(16)).slice(-2)).join('');
    const dec = s => Utilities.base64DecodeWebSafe(s + '='.repeat((4 - s.length % 4) % 4));
    const part = t.split('.'), head = JSON.parse(Utilities.newBlob(dec(part[0])).getDataAsString());
    let keys = googleKeys_(false);
    if (!keys) return null;
    if (head.alg !== 'RS256' || !head.kid) return false;
    let k = keys.find(x => x.kid === head.kid);
    if (!k && rl_('jwks', 3, 300)) { keys = googleKeys_(true); if (!keys) return null; k = keys.find(x => x.kid === head.kid); }
    if (!k || k.kty !== 'RSA') return false;
    const nHex = hex(dec(k.n)), n = BigInt('0x' + nHex), sig = BigInt('0x' + hex(dec(part[2])));
    if (sig >= n) return false;
    let e = BigInt('0x' + hex(dec(k.e))), base = sig, out = BigInt(1);
    const nol = BigInt(0), satu = BigInt(1);
    while (e > nol) { if ((e & satu) === satu) out = out * base % n; base = base * base % n; e >>= satu; }
    const hash = hex(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, part[0] + '.' + part[1], Utilities.Charset.US_ASCII));
    const akhir = '003031300d060960864801650304020105000420' + hash; // PKCS#1 v1.5 + SHA-256
    const harus = '0001' + 'f'.repeat(nHex.length - 4 - akhir.length) + akhir;
    return out.toString(16).padStart(nHex.length, '0') === harus;
  } catch (err) { console.warn('jwtSigned_', err && err.message); return null; }
}

function login_(idToken) {
  const clientId = setting_('GOOGLE_CLIENT_ID');
  if (!clientId) throw apiErr_('CONFIG', 'GOOGLE_CLIENT_ID belum diisi di sheet Pengaturan');
  const pre = jwtPayload_(idToken);
  if (!pre || pre.aud !== clientId || !(Number(pre.exp) * 1000 > Date.now())) throw apiErr_('AUTH', 'Token Google tidak valid atau kedaluwarsa');
  const preEmail = String(pre.email || '').toLowerCase().trim();
  // token palsu ditolak di sini, sebelum penghitung apa pun: orang lain tidak bisa mengunci akun atau menghabiskan kuota
  if (jwtSigned_(idToken) === false) throw apiErr_('AUTH', 'Token Google tidak valid atau kedaluwarsa');
  if (!rl_('login', LOGIN_PER_MIN, 60)) throw apiErr_('BUSY', 'Terlalu banyak percobaan masuk. Tunggu 1 menit lalu coba lagi.');
  try {
    return loginVerified_(idToken, clientId);
  } catch (err) {
    if (err && (err.code === 'AUTH' || err.code === 'FORBIDDEN') && rl_('loglogin', 20, 60)) log_({ email: preEmail }, 'login gagal', err.message);
    throw err;
  }
}

function loginVerified_(idToken, clientId) {
  const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw apiErr_('AUTH', 'Token Google tidak valid atau kedaluwarsa');
  const info = JSON.parse(res.getContentText());
  if (info.aud !== clientId) throw apiErr_('AUTH', 'Token bukan untuk aplikasi ini');
  if (['accounts.google.com', 'https://accounts.google.com'].indexOf(info.iss) < 0) throw apiErr_('AUTH', 'Penerbit token tidak dikenal');
  if (String(info.email_verified) !== 'true') throw apiErr_('AUTH', 'Email Google belum terverifikasi');
  if (Number(info.exp) * 1000 < Date.now()) throw apiErr_('AUTH', 'Token kedaluwarsa, silakan masuk lagi');

  const email = String(info.email).toLowerCase().trim();
  // batas per email hanya dihitung untuk token yang sudah dipastikan milik email itu
  if (!rl_('login:' + email, LOGIN_PER_EMAIL, 600)) throw apiErr_('BUSY', 'Terlalu banyak percobaan masuk untuk akun ini. Tunggu 10 menit lalu coba lagi.');
  const u = findUser_(email);
  if (!u) throw apiErr_('FORBIDDEN', 'Email ' + email + ' belum terdaftar. Minta admin Puskesmas menambahkan email ini di menu Pengguna.');
  if (u.status !== 'Aktif') throw apiErr_('FORBIDDEN', 'Akun ' + email + ' sedang nonaktif. Hubungi admin Puskesmas.');

  const sid = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  CacheService.getScriptCache().put('s:' + sid, JSON.stringify({ e: email, t: Date.now() }), SESSION_IDLE);
  try { withLock_(() => { const f = usersAll_(true).find(x => x.email === u.email); if (f) update_('Pengguna', { _row: f._row, loginTerakhir: now_() }); }); } catch (e) { /* tidak penting */ }
  log_(u, 'login', '');
  return { session: sid, ttl: Math.floor(SESSION_MAX_MS / 1000), user: publicUser_(u, info) };
}

function sessionUser_(sid) {
  if (!sid || typeof sid !== 'string' || !/^[0-9a-f]{64}$/.test(sid)) throw apiErr_('AUTH', 'Silakan masuk dulu');
  const c = CacheService.getScriptCache(), raw = c.get('s:' + sid);
  const s = raw && raw.charAt(0) === '{' ? json_(raw, null) : null;
  if (!s || !s.e) throw apiErr_('AUTH', 'Sesi habis, silakan masuk lagi');
  if (Date.now() - s.t > SESSION_MAX_MS) { c.remove('s:' + sid); throw apiErr_('AUTH', 'Sesi sudah 10 jam, silakan masuk lagi'); }
  const rev = Number(PropertiesService.getScriptProperties().getProperty('rev:' + s.e) || 0);
  if (rev && s.t < rev) { c.remove('s:' + sid); throw apiErr_('AUTH', 'Sesi diakhiri oleh admin. Silakan masuk lagi.'); }
  if (!rl_('r:' + sid.slice(0, 20), REQ_PER_MIN, 60)) throw apiErr_('BUSY', 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.');
  const u = findUser_(s.e);
  if (!u || u.status !== 'Aktif') throw apiErr_('FORBIDDEN', 'Akun tidak aktif');
  c.put('s:' + sid, raw, SESSION_IDLE); // perpanjang selama masih aktif
  u.sid = sid;
  return u;
}

/** Akhiri semua sesi milik email ini (HP hilang, peran berubah, akun dinonaktifkan). */
function revoke_(email) {
  PropertiesService.getScriptProperties().setProperty('rev:' + String(email).toLowerCase().trim(), String(Date.now()));
}

function revokeSessions_(u, p) {
  const email = String(p.email || '').toLowerCase().trim();
  if (!findUser_(email)) throw apiErr_('NOT_FOUND', 'Pengguna tidak ditemukan');
  revoke_(email);
  log_(u, 'keluarkan dari semua perangkat', email);
  return true;
}

function logout_(user) {
  CacheService.getScriptCache().remove('s:' + user.sid);
  return true;
}

function usersAll_(fresh) {
  // dibaca di setiap permintaan (cek sesi) → simpan di cache sampai sheet Pengguna berubah.
  // fresh=true untuk operasi tulis: nomor baris (_row) harus dari sheet saat ini, bukan dari cache.
  const rows = fresh ? readAll_('Pengguna') : cached_('usr:' + ver_('u'), () => readAll_('Pengguna'), 600);
  return rows.map(u => {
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
