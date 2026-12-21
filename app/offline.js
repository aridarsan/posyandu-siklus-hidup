/* Mode offline: simpan dulu di perangkat, kirim otomatis saat internet kembali.
   - Data baca (daftar warga, riwayat, rekap) disalin ke IndexedDB tiap kali berhasil dimuat,
     dipakai bila koneksi putus. Salinan dihapus saat pengguna menekan Keluar.
   - Pemeriksaan dan kunjungan rumah yang disimpan saat offline masuk antrean (IndexedDB),
     lalu dikirim berurutan begitu online. Status antrean tampil di kanan atas. */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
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
  return {
    get: k => tx('readonly', s => s.get(k)).catch(() => undefined),
    set: (k, v) => tx('readwrite', s => s.put(v, k)).catch(() => {}),
    del: k => tx('readwrite', s => s.delete(k)).catch(() => {}),
    keys: () => tx('readonly', s => s.getAllKeys()).catch(() => []),
  };
})();

const OFF = { online: navigator.onLine, q: [], busy: false, user: '', stale: false };
const OFF_READ = ['boot', 'wargaDetail', 'rekapTahun', 'listPmt', 'listKunjungan', 'listRujukan', 'listWarga'];
const OFF_QUEUE = ['savePemeriksaan', 'saveKunjungan'];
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
  if (OFF.busy || !OFF.user || !API.session || !offPending()) return;
  OFF.busy = true; offRender();
  let ok = 0, auth = false;
  for (const it of OFF.q.filter(x => x.st === 'wait')) {
    try {
      const r = await _apiNet(it.action, it.payload);
      OFF.q = OFF.q.filter(x => x !== it); ok++;
      await idb.set(offKey(), OFF.q);
      if (typeof offSyncedHook === 'function') { try { offSyncedHook(it, r); } catch (e) { console.error(e); } }
    } catch (e) {
      if (e.code === 'NETWORK') { OFF.busy = false; offSetOnline(false); break; }
      if (e.code === 'AUTH') { auth = true; break; }
      it.st = 'fail'; it.err = e.message; await idb.set(offKey(), OFF.q);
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
    if (show) bar.innerHTML = `${ic('cloudoff')}<span><b>Anda sedang offline.</b> Pemeriksaan dan kunjungan rumah tetap bisa disimpan; dikirim otomatis saat internet tersambung.</span>`;
  }
  if (document.getElementById('syncm')) document.getElementById('syncm').outerHTML = syncBody();
}
function syncBody() {
  const s = offState(), when = t => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const list = OFF.q.length ? `<div class="list mt12">${OFF.q.map(x => `<div class="li"><div style="min-width:0;flex:1"><div style="font-weight:600">${esc(x.label)}</div>
      <div class="muted" style="font-size:12.5px">Disimpan ${when(x.ts)}${x.st === 'fail' ? ` · <span style="color:var(--bad)">${esc(x.err || 'Gagal')}</span>` : ''}</div></div>
      ${x.st === 'fail' ? `<button class="btn sm" data-act="qretry" data-qid="${x.id}">Coba lagi</button><button class="ibx del" data-act="qdel" data-qid="${x.id}" aria-label="Hapus">${ic('trash')}</button>` : `<span class="chip warn">Menunggu</span>`}</div>`).join('')}</div>`
    : `<p class="muted mt12">Semua data sudah terkirim ke server.</p>`;
  return `<div id="syncm"><h2>Status sinkronisasi</h2><p class="sub"><span class="syncp ${s.c}" style="pointer-events:none">${ic(s.i)}<span>${s.t}</span></span></p>${list}
    <p class="muted mt12" style="font-size:12.5px">Data offline tersimpan di perangkat ini dan dikirim otomatis saat internet tersambung (dicek tiap 30 detik). Jangan hapus data browser sebelum semua terkirim.</p>
    <div class="mact"><button class="btn" data-act="mclose">Tutup</button>${offPending() ? `<button class="btn p" data-act="qsend" ${OFF.online ? '' : 'disabled'}>${ic('refresh')}Kirim sekarang</button>` : ''}</div></div>`;
}
async function offAct(a, t) {
  if (a === 'sync') { openModal(syncBody()); return true; }
  if (a === 'qsend') { await offFlush(); return true; }
  if (a === 'qretry') { const it = OFF.q.find(x => x.id === t.dataset.qid); if (it) { it.st = 'wait'; delete it.err; await idb.set(offKey(), OFF.q); offRender(); offFlush(); } return true; }
  if (a === 'qdel') { OFF.q = OFF.q.filter(x => x.id !== t.dataset.qid); await idb.set(offKey(), OFF.q); offRender(); toast('Data dihapus dari antrean'); return true; }
  return false;
}
