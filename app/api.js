/* Tolak ditampilkan di dalam iframe situs lain (clickjacking). GitHub Pages tidak bisa memasang header frame-ancestors. */
if (window.top !== window.self) { document.documentElement.style.display = 'none'; try { window.top.location = window.location.href; } catch (e) {} }
/* Panggilan ke backend Apps Script. Content-Type text/plain agar browser tidak mengirim preflight CORS. */
const API = { session: null };
const SKEY = 'psh_session';
function loadSession(){ try { const x = JSON.parse(localStorage.getItem(SKEY) || 'null'); return x && x.exp > Date.now() ? x : null; } catch (e) { return null; } }
function loadSessionRaw(){ try { return JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { return null; } }
function saveSession(x){ try { x ? localStorage.setItem(SKEY, JSON.stringify(x)) : localStorage.removeItem(SKEY); } catch (e) {} }
function apiError(code, message){ const e = new Error(message); e.code = code; return e; }
async function api(action, payload = {}){
  if (!CONFIG.API_URL) throw apiError('CONFIG', 'API_URL belum diisi di config.js');
  const body = action === 'login' ? { action, idToken: payload.idToken } : { action, session: API.session, payload };
  let res;
  try {
    res = await fetch(CONFIG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow' });
  } catch (e) { throw apiError('NETWORK', 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'); }
  let j;
  try { j = await res.json(); } catch (e) { throw apiError('SERVER_ERROR', 'Jawaban server tidak terbaca (HTTP ' + res.status + '). Pastikan Web App sudah di-deploy dengan akses "Anyone".'); }
  if (!j.ok) throw apiError(j.error || 'SERVER_ERROR', j.message || 'Terjadi kesalahan');
  return j.data;
}
