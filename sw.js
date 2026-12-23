/* Service worker for Игралочка · Playtime — offline support.
   - App shell (html, icons, manifest) is precached.
   - HTML is network-first (so updates show when online, cached copy offline).
   - Everything else (js, css, wav, images) is cache-first and cached on first
     use, so anything the child has opened once works offline afterwards.
   On every release set V to the same number as ?v= in index.html: it drops the
   old cache and precaches the new code, so even a first visit works offline. */
const V = '19';
const CACHE = 'igralochka-' + V;
const SHELL = [
  './',
  './index.html',
  './styles.css?v=' + V,
  './data.js?v=' + V,
  './monsters.js?v=' + V,
  './app.js?v=' + V,
  './manifest.webmanifest',
  './assets/manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // the image manifest changes after every editor save — network-first
  if (new URL(req.url).pathname.endsWith('/assets/manifest.json')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  const isHTML = req.mode === 'navigate' ||
    (req.headers.get('accept') || '').includes('text/html');

  if (isHTML) {
    // network-first for the page itself
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // cache-first for assets; cache successful same-origin responses on the way
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok && new URL(req.url).origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
    })
  );
});
