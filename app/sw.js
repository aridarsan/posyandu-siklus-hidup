/* Service worker: menyimpan tampilan aplikasi agar tetap bisa dibuka tanpa internet.
   Data warga TIDAK disimpan di sini (disimpan terpisah oleh offline.js dan dihapus saat keluar).
   - File aplikasi (HTML/JS/CSS/gambar): ambil dari jaringan dulu, pakai salinan bila offline.
   - Pustaka CDN & font: pakai salinan, perbarui di latar belakang.
   - Permintaan POST (API) tidak disentuh. */
const CACHE = 'psh-app-v2';
const SHELL = ['./', 'index.html', 'styles.css', 'config.js', 'api.js', 'offline.js', 'app.js', 'favicon.svg', 'manifest.webmanifest', 'icon-192.png',
  'img/sipuspa/sipuspa-logo-horizontal.svg', 'img/sipuspa/sipuspa-logo-bertumpuk.svg', 'img/sipuspa/sipuspa-logo-keterangan-putih.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('psh-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const CDN = /^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })
      .then(r => r || (req.mode === 'navigate' ? caches.match('index.html', { ignoreSearch: true }) : Response.error()))));
    return;
  }
  if (CDN.test(req.url)) {
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; }).catch(() => hit || Response.error());
      return hit || net;
    }));
  }
});
