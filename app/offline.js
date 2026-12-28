/* Mode offline: simpan dulu di perangkat, kirim otomatis saat internet kembali.
   - Data baca (daftar warga, riwayat, rekap) disalin ke IndexedDB tiap kali berhasil dimuat,
     dipakai bila koneksi putus. Salinan dihapus saat pengguna menekan Keluar.
   - Pemeriksaan dan kunjungan rumah yang disimpan saat offline masuk antrean (IndexedDB),
     lalu dikirim berurutan begitu online. Status antrean tampil di kanan atas. */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  const had = !!navigator.serviceWorker.controller; // false = kunjungan pertama, belum perlu kabar pembaruan
  let reg = null, last = Date.now();
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { reg = r; }).catch(() => {}));
  // Aplikasi terpasang bisa terbuka berhari-hari: cek versi baru saat dibuka lagi, paling sering tiap 30 menit
  document.addEventListener('visibilitychange', () => { if (!document.hidden && reg && navigator.onLine && Date.now() - last > 18e5) { last = Date.now(); reg.update().catch(() => {}); } });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) pwaUpdateBar(); });
}

/* ---------- Pasang sebagai aplikasi (PWA) ---------- */
const PWA = { ev: null, done: false };
const pwaOn = () => PWA.done || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); PWA.ev = e; });
window.addEventListener('appinstalled', () => { PWA.ev = null; PWA.done = true; document.querySelectorAll('[data-act="pwa"]').forEach(b => b.remove()); toast('SIPUSPA sudah terpasang di perangkat ini'); });
function pwaBtn(cls, tag = 'button') {
  if (pwaOn()) return '';
  return tag === 'a' ? `<a role="button" tabindex="0" data-act="pwa">${ic('appdl')}Pasang aplikasi</a>` : `<button class="${cls}" data-act="pwa">${ic('appdl')}Pasang aplikasi</button>`;
}
async function pwaInstall() {
  if (PWA.ev) { const e = PWA.ev; PWA.ev = null; closeModal(); await e.prompt(); await e.userChoice; return; }
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const safariMac = !ios && /Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua);
  const steps = ios ? [`Ketuk tombol <b>Bagikan</b> ${ic('share')} di browser.`, 'Pilih <b>Tambahkan ke Layar Utama</b>.', 'Ketuk <b>Tambah</b>. Ikon SIPUSPA muncul di layar utama.']
    : /Android/.test(ua) ? ['Buka halaman ini di <b>Google Chrome</b>.', 'Ketuk menu <b>⋮</b> di kanan atas.', 'Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.']
    : safariMac ? ['Buka menu <b>File</b> di Safari.', 'Pilih <b>Tambahkan ke Dock</b>.', 'Klik <b>Tambah</b>.']
    : ['Buka halaman ini di <b>Google Chrome</b> atau <b>Microsoft Edge</b>.', 'Klik ikon pasang di ujung kanan kolom alamat.', 'Klik <b>Instal</b>. SIPUSPA terbuka di jendela sendiri.'];
  openModal(`<h2>Pasang SIPUSPA</h2><p class="sub">Buka langsung dari ikon, tanpa mengetik alamat website.</p><ol class="pwa-s">${steps.map(s => `<li><span>${s}</span></li>`).join('')}</ol><p class="sub">Bila ikon SIPUSPA sudah ada, buka aplikasinya dari sana.</p><div class="mact"><button class="btn" data-act="mclose">Tutup</button></div>`);
}
/* Tidak memuat ulang sendiri supaya isian formulir tidak hilang */
function pwaUpdateBar() {
  if (document.getElementById('upbar')) return;
  const b = document.createElement('div'); b.id = 'upbar'; b.className = 'upbar'; b.setAttribute('role', 'status');
  b.innerHTML = '<span>Versi baru SIPUSPA sudah siap.</span><button data-act="uplater">Nanti</button><button class="y" data-act="upnow">Muat ulang</button>';
  document.body.append(b);
}

const idb = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('psh', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = (mode, fn) => open().then(db => new Promise((res, rej) => {
    const t = db.transaction('kv', mode), q = fn(t.objectStore('kv'));
    t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  }));
  /* Isi dikunci (AES-GCM) dengan kunci yang hanya bisa dipakai browser ini dan tidak bisa disalin keluar. Ini mencegah data terbaca
     dari salinan file browser; siapa pun yang bisa membuka kunci HP tetap bisa membuka aplikasi selama belum Keluar. */
  let kp = null;
  const kunci = () => kp || (kp = (async () => {
    if (!self.crypto || !crypto.subtle) return null; // hanya di alamat tidak aman (http)
    const ada = await tx('readonly', s => s.get('kunci'));
    if (ada) return ada;
    const baru = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    const db = await open();
    return new Promise((res, rej) => { // dua tab bersamaan: yang pertama menyimpan yang dipakai
      const t = db.transaction('kv', 'readwrite'), s = t.objectStore('kv'), g = s.get('kunci'); let k = baru;
      g.onsuccess = () => { if (g.result) k = g.result; else s.put(baru, 'kunci'); };
      t.oncomplete = () => res(k); t.onerror = t.onabort = () => rej(t.error);
    });
  })().catch(e => { kp = null; console.warn('kunci', e); return null; }));
  const tutup = async v => { const k = await kunci(); if (!k) return v; const iv = crypto.getRandomValues(new Uint8Array(12));
    return { e: 1, t: (v && v.t) || Date.now(), iv, c: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(JSON.stringify(v))) }; };
  const buka = async x => { if (!x || x.e !== 1) return x; const k = await kunci(); if (!k) return undefined;
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: x.iv }, k, x.c))); };
  let urut = Promise.resolve(); // penulisan berurutan supaya simpanan lama tidak menimpa yang baru
  const set = (k, v) => { const isi = v === undefined ? v : JSON.parse(JSON.stringify(v)); return (urut = urut.then(async () => { const x = await tutup(isi); await tx('readwrite', s => s.put(x, k)); }).catch(() => {})); };
  /** Hapus salinan lebih dari 7 hari dan kunci data lama yang masih terbuka. */
  const rapikan = async () => { for (const k of await tx('readonly', s => s.getAllKeys())) {
    if (k === 'kunci') continue; const x = await tx('readonly', s => s.get(k)); if (!x) continue;
    if (/^c\|/.test(k) && (x.t || 0) < Date.now() - 7 * 864e5) await tx('readwrite', s => s.delete(k));
    else if (x.e !== 1 && await kunci()) await set(k, x); } };
  return {
    rapikan: () => rapikan().catch(e => console.warn('rapikan', e)),
    get: k => urut.then(() => tx('readonly', s => s.get(k))).then(buka).catch(() => undefined),
    set,
    del: k => tx('readwrite', s => s.delete(k)).catch(() => {}),
    keys: () => tx('readonly', s => s.getAllKeys()).catch(() => []),
  };
})();

const OFF = { online: navigator.onLine, q: [], busy: false, user: '', stale: false };
const OFF_READ = ['boot', 'wargaDetail', 'rekapTahun', 'listPmt', 'listKunjungan', 'listRujukan', 'listWarga'];
const offUserLS = () => { try { return localStorage.getItem('psh_user') || ''; } catch (e) { return ''; } };
const localISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

/* api() dibungkus: simpan salinan data baca, pakai salinan bila offline. */
const _apiNet = api;
api = async function (action, payload = {}) {
  try {
    const d = await _apiNet(action, payload);
    offSetOnline(true);
    if (OFF_READ.includes(action)) {
      const u = action === 'boot' ? (d && d.user && d.user.email) : (OFF.user || offUserLS());
      if (u) idb.set('c|' + u + '|' + action + '|' + JSON.stringify(payload), { t: Date.now(), d });
    }
    return d;
  } catch (e) {
    if (e.code !== 'NETWORK') throw e;
    offSetOnline(false);
    if (OFF_READ.includes(action)) {
      const u = OFF.user || offUserLS();
      const c = u && await idb.get('c|' + u + '|' + action + '|' + JSON.stringify(payload));
      if (c) { OFF.stale = true; return action === 'boot' ? Object.assign({}, c.d, { today: localISO(), _offline: true, _t: c.t }) : c.d; }
    }
    throw e;
  }
};

function offSetOnline(v) {
  if (OFF.online === v) return;
  OFF.online = v;
  if (typeof toast === 'function' && OFF.user) {
    const n = offPending();
    toast(v ? (n ? `Terhubung kembali · mengirim ${n} data…` : 'Terhubung kembali ke internet')
            : 'Koneksi terputus · data yang disimpan menunggu di perangkat');
  }
  offRender();
  if (v) { if (typeof offOnlineHook === 'function') offOnlineHook(); offFlush(); }
}
window.addEventListener('online', () => offSetOnline(true));
window.addEventListener('offline', () => offSetOnline(false));

/* ---------- antrean ---------- */
const offKey = () => 'q|' + OFF.user;
const offPending = () => OFF.q.filter(x => x.st === 'wait').length;
const offFailed = () => OFF.q.filter(x => x.st === 'fail').length;
async function offInit(email) {
  const prev = offUserLS();
  OFF.user = email;
  try { localStorage.setItem('psh_user', email); } catch (e) {}
  if (prev && prev !== email) await offClearCache(prev); // akun lain di perangkat yang sama: hapus salinan datanya
  OFF.q = (await idb.get(offKey())) || [];
  if (typeof DR !== 'undefined') await DR.load(email);
  if (!OFF.rapi) { OFF.rapi = true; setTimeout(() => idb.rapikan(), 5000); }
  offRender();
  offFlush();
}
async function offQueue(action, payload, label, replaceId) {
  const it = { id: 'q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), action, payload, label, ts: Date.now(), st: 'wait' };
  const i = replaceId ? OFF.q.findIndex(x => x.id === replaceId) : -1;
  if (i >= 0) { it.id = replaceId; OFF.q[i] = it; } else OFF.q.push(it);
  await idb.set(offKey(), OFF.q);
  offRender();
  return it;
}
async function offFlush() {
  // isian milik warga yang pendaftarannya belum terkirim menunggu warganya dulu
  const siap = x => x.st === 'wait' && !(x.payload.wargaId && OFF.q.some(y => y.action === 'saveWarga' && y.payload.baru === x.payload.wargaId));
  if (OFF.busy || !OFF.user || !API.session || !OFF.q.some(siap)) return;
  OFF.busy = true; offRender();
  let ok = 0, auth = false;
  for (const it of OFF.q.filter(x => x.st === 'wait')) {
    if (!siap(it) || !OFF.q.includes(it)) continue;
    try {
      const r = await _apiNet(it.action, it.payload);
      OFF.q = OFF.q.filter(x => x !== it); ok++;
      await idb.set(offKey(), OFF.q);
      if (typeof offSyncedHook === 'function') { try { offSyncedHook(it, r); } catch (e) { console.error(e); } }
    } catch (e) {
      if (e.code === 'NETWORK') { OFF.busy = false; offSetOnline(false); break; }
      if (e.code === 'AUTH') { auth = true; break; }
      it.st = 'fail'; it.err = e.message; it.code = e.code; it.data = e.data; await idb.set(offKey(), OFF.q);
    }
  }
  if (ok) offSetOnline(true);
  OFF.busy = false; offRender();
  const f = offFailed();
  if (ok && typeof toast === 'function') toast(`${ok} data berhasil dikirim ke server` + (f ? ` · ${f} gagal, lihat status sinkron` : ''), f > 0);
  else if (f && typeof toast === 'function' && !auth) toast(`${f} data gagal dikirim · ketuk status sinkron untuk melihat`, 1);
  if (auth && typeof endSession === 'function') endSession(`Sesi berakhir. Masuk lagi untuk mengirim ${offPending()} data yang masih tersimpan di perangkat.`);
}
setInterval(() => { if (navigator.onLine && offPending()) offFlush(); }, 30000);

async function offClearCache(user) {
  const u = user || OFF.user;
  (await idb.keys()).forEach(k => { if (String(k).startsWith('c|' + u + '|')) idb.del(k); });
}

/* ---------- status di layar ---------- */
function offState() {
  const n = offPending(), f = offFailed();
  if (!OFF.online) return { c: 'off', i: 'cloudoff', t: n ? `Offline · ${n} menunggu` : 'Offline' };
  if (OFF.busy) return { c: 'busy', i: 'refresh', t: 'Mengirim…' };
  if (f) return { c: 'fail', i: 'alert', t: `${f} gagal kirim` };
  if (n) return { c: 'wait', i: 'refresh', t: `${n} menunggu` };
  return { c: 'ok', i: 'cloud', t: 'Tersinkron' };
}
function syncPill() {
  const s = offState();
  return `<button class="syncp ${s.c}" data-act="sync" aria-label="Status sinkronisasi: ${s.t}" title="Status sinkronisasi">${ic(s.i)}<span>${s.t}</span></button>`;
}
function offRender() {
  if (typeof ic !== 'function') return;
  document.querySelectorAll('.syncp').forEach(el => { el.outerHTML = syncPill(); });
  const bar = document.getElementById('offbar');
  if (bar) {
    const show = OFF.user && !OFF.online;
    bar.hidden = !show;
    if (show) bar.innerHTML = `${ic('cloudoff')}<span><b>Anda sedang offline.</b> Warga baru, pemeriksaan, dan kunjungan rumah tetap bisa disimpan; dikirim otomatis saat internet tersambung.</span>`;
  }
  if (document.getElementById('syncm')) document.getElementById('syncm').outerHTML = syncBody();
}
/** Tombol yang sesuai penyebab gagalnya. */
function offTombol(x) {
  const b = (a, t, p) => `<button class="btn sm ${p ? 'p' : ''}" data-act="${a}" data-qid="${x.id}">${t}</button>`;
  if (x.code === 'CONFLICT' && x.action === 'savePemeriksaan') return b('qmerge', 'Buka & gabungkan', 1);
  if (x.action === 'saveWarga') return (x.code === 'DUP' && x.data ? b('qpakai', 'Pakai data yang ada', 1) : '') + b('qfix', 'Perbaiki');
  return b('qretry', 'Coba lagi');
}
function syncBody() {
  const s = offState(), when = t => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const list = OFF.q.length ? `<div class="list mt12">${OFF.q.map(x => `<div class="li qli"><div class="qt"><div style="font-weight:600">${esc(x.label)}</div>
      <div class="muted" style="font-size:12.5px">Disimpan ${when(x.ts)}${x.st === 'fail' ? ` · <span style="color:var(--bad)">${esc(x.err || 'Gagal')}</span>` : ''}</div></div>
      ${x.st === 'fail' ? `${offTombol(x)}<button class="ibx del" data-act="qdel" data-qid="${x.id}" aria-label="Hapus">${ic('trash')}</button>` : `<span class="chip warn">Menunggu</span>`}</div>`).join('')}</div>`
    : `<p class="muted mt12">Semua data sudah terkirim ke server.</p>`;
  return `<div id="syncm"><h2>Status sinkronisasi</h2><p class="sub"><span class="syncp ${s.c}" style="pointer-events:none">${ic(s.i)}<span>${s.t}</span></span></p>${list}
    <p class="muted mt12" style="font-size:12.5px">Data offline tersimpan di perangkat ini dan dikirim otomatis saat internet tersambung (dicek tiap 30 detik). Jangan hapus data browser sebelum semua terkirim.</p>
    <div class="mact"><button class="btn" data-act="mclose">Tutup</button>${offPending() ? `<button class="btn p" data-act="qsend" ${OFF.online ? '' : 'disabled'}>${ic('refresh')}Kirim sekarang</button>` : ''}</div></div>`;
}
async function offAct(a, t) {
  if (a === 'pwa') { await pwaInstall(); return true; }
  if (a === 'upnow') { location.reload(); return true; }
  if (a === 'uplater') { document.getElementById('upbar')?.remove(); return true; }
  if (a === 'sync') { openModal(syncBody()); return true; }
  if (a === 'qsend') { await offFlush(); return true; }
  if (a === 'qretry') { const it = OFF.q.find(x => x.id === t.dataset.qid); if (it) { it.st = 'wait'; delete it.err; await idb.set(offKey(), OFF.q); offRender(); offFlush(); } return true; }
  if (a === 'qdel') { const it = OFF.q.find(x => x.id === t.dataset.qid), wl = it && it.action === 'saveWarga' ? it.payload.baru : null;
    const ikut = wl ? OFF.q.filter(x => x.payload.wargaId === wl).length : 0;
    if (!confirm(`Hapus data ini dari perangkat? ${it ? it.label : ''} belum masuk ke server dan tidak bisa dikembalikan.${ikut ? ` ${ikut} isian lain milik warga ini ikut terhapus.` : ''}`)) return true;
    OFF.q = OFF.q.filter(x => x.id !== t.dataset.qid && !(wl && x.payload.wargaId === wl)); if (wl) { W = W.filter(p => p.id !== wl); render(); } await idb.set(offKey(), OFF.q); offRender(); toast('Data dihapus dari antrean'); return true; }
  return false;
}
