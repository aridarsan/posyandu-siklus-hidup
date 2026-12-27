/* Service worker: membuat SIPUSPA bisa dipasang dan tetap terbuka tanpa internet.
   Data warga TIDAK disimpan di sini (disimpan terpisah oleh offline.js dan dihapus saat keluar).
   - VERSI diisi otomatis saat terbit (pages.yml). Tiap terbitan memakai penyimpanan baru, jadi file lama tidak tercampur.
   - Halaman: jaringan dulu (maksimal 4 detik), lalu salinan. File berversi (?v=) dan gambar: salinan dulu, jadi tetap cepat di sinyal lemah.
   - Pustaka di vendor/: diunduh saat pertama dipakai, lalu selalu dari salinan.
   - Pustaka CDN & font: pakai salinan, perbarui di latar belakang; tidak ikut terhapus saat versi berganti.
   - Permintaan POST (API) tidak disentuh. */
const VERSI = '';
const CACHE = 'psh-app-' + (VERSI || 'dev'), CDN_CACHE = 'psh-cdn-v1';
const v = f => VERSI ? f + '?v=' + VERSI : f;
const SHELL = ['./', v('styles.css'), v('config.js'), v('api.js'), v('offline.js'), v('hasil.js'), v('app.js'), 'favicon.svg', 'manifest.webmanifest', 'icon-192.png',
  'img/sipuspa/sipuspa-logo-horizontal.svg', 'img/sipuspa/sipuspa-logo-bertumpuk.svg', 'img/sipuspa/sipuspa-logo-keterangan-putih.svg',
  ...['kelas', 'b_kejang', 'b_sesak', 'b_minum', 'b_biru', 'h_darah', 'h_pusing', 'h_ketuban', 'h_gerak'].map(k => 'img/kia/' + k + '.webp')];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('psh-') && k !== CACHE && k !== CDN_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const CDN = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
const simpan = (nama, req, res) => { const copy = res.clone(); return caches.open(nama).then(c => c.put(req, copy)).catch(() => {}); };

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin && url.pathname.includes('/vendor/')) { // nama file memuat versi pustaka, jadi salinan selalu berlaku
    e.respondWith(caches.match(req, { cacheName: CDN_CACHE }).then(hit => hit || fetch(req).then(res => { if (res.ok) e.waitUntil(simpan(CDN_CACHE, req, res)); return res; })));
    return;
  }
  if (url.origin === self.location.origin) {
    const net = fetch(req).then(res => { if (res.ok) e.waitUntil(simpan(CACHE, req, res)); return res; });
    if (req.mode === 'navigate') {
      const salinan = () => caches.match('./', { cacheName: CACHE });
      const lambat = new Promise(r => setTimeout(r, 4000)).then(salinan).then(r => r || net);
      net.catch(() => {});
      e.respondWith(Promise.race([net, lambat]).catch(() => salinan().then(r => r || Response.error())));
      return;
    }
    const ada = () => caches.match(req, { cacheName: CACHE });
    if (url.searchParams.has('v') || /\.(webp|png|svg|ico)$/.test(url.pathname)) { net.catch(() => {}); e.respondWith(ada().then(r => r || net)); return; }
    e.respondWith(net.catch(() => ada().then(r => r || caches.match(req, { ignoreSearch: true, cacheName: CACHE })).then(r => r || Response.error())));
    return;
  }
  if (CDN.test(req.url)) {
    e.respondWith(caches.match(req, { cacheName: CDN_CACHE }).then(hit => {
      const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') e.waitUntil(simpan(CDN_CACHE, req, res)); return res; }).catch(() => hit || Response.error());
      return hit || net;
    }));
  }
});
