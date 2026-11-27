// Isi service worker EksplorLab. Dibuat saat build oleh plugin di vite.config.ts
// (daftar file precache & versi disisipkan otomatis, tanpa dependency tambahan).
export const buildServiceWorker = (version: string, precache: string[]) => `/* EksplorLab service worker — versi ${version} (dibuat otomatis saat build) */
const VERSION = '${version}';
const CACHE = 'eksplorlab-' + VERSION;
const FONT_CACHE = 'eksplorlab-fonts';
const PRECACHE = ${JSON.stringify(precache)};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)));
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('eksplorlab-') && k !== CACHE && k !== FONT_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Halaman: coba jaringan dulu, kalau offline pakai index.html dari cache (aplikasi satu halaman)
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(() => caches.match('/index.html', { ignoreVary: true }).then((r) => r || caches.match('/', { ignoreVary: true }))));
    return;
  }

  // Huruf Google Fonts: pakai cache, perbarui di latar belakang
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(caches.open(FONT_CACHE).then(async (c) => {
      const hit = await c.match(req);
      const net = fetch(req).then((res) => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }

  // File aplikasi (JS, CSS, ikon): cache dulu, jaringan sebagai cadangan
  if (url.origin === self.location.origin) {
    // ignoreVary: permintaan modul membawa header Origin, sedangkan precache tidak
    event.respondWith(caches.match(req, { ignoreVary: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })));
  }
});
`;
