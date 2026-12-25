/* Service worker for Игралочка · Playtime — offline support.
   - App shell (html, icons, manifest) is precached.
   - HTML is network-first (so updates show when online, cached copy offline).
   - Everything else (js, css, wav, images) is cache-first and cached on first
     use, so anything the child has opened once works offline afterwards.
   On every release set V to the same number as ?v= in index.html: it drops the
   old cache and precaches the new code, so even a first visit works offline. */
const V = '35';
const CACHE = 'igralochka-' + V;
const SHELL = [
  './',
  './index.html',
  './styles.css?v=' + V,
  './data.js?v=' + V,
  './monsters.js?v=' + V,
  './critters.js?v=' + V,
  './icons.js?v=' + V,
  './things.js?v=' + V,
  './moods.js?v=' + V,
  './gifts.js?v=' + V,
  './friends.js?v=' + V,
  './rides.js?v=' + V,
  './transport.js?v=' + V,
  './find.js?v=' + V,
  './pages.js?v=' + V,
  './dress.js?v=' + V,
  './mirror.js?v=' + V,
  './play.js?v=' + V,
  './scenes.js?v=' + V,
  './newyear.js?v=' + V,
  './winter.js?v=' + V,
  './app.js?v=' + V,
  './manifest.webmanifest',
  './assets/manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
];

// the family editor runs on this address: a saved picture must show at once
const EDITING = self.location.hostname === 'localhost';

// only this version's cache: an old worker may still be writing to its own while it is being replaced
const kept = (req) => caches.match(req, { cacheName: CACHE });

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())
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

  // the lists of pictures and of recorded words change after every save — network-first
  const { pathname } = new URL(req.url);
  if (pathname.endsWith('/assets/manifest.json') || pathname.endsWith('/words')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => kept(req))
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
          // only the game's own page: an error, or another page of the folder, must not wait here for the flight
          if (res.ok && pathname.replace(/index\.html$/, '') === new URL('./', self.location).pathname) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put('./index.html', copy));
          }
          return res;
        })
        .catch(() => kept('./index.html').then((r) => r || kept('./')))
    );
    return;
  }

  // cache-first for assets; cache successful same-origin responses on the way.
  // Media players ask for a part of a file: whole files are kept, the part is cut out.
  const range = req.headers.get('range');
  const whole = range ? new Request(req.url) : req;
  const give = (res) => (range ? partOf(res, range) : res);
  // a picture may be replaced under the same name: ask the server, not the browser's own cache
  const ask = () => fetch(whole, { cache: 'no-cache' }).then((res) => {
    if (res && res.ok && new URL(req.url).origin === self.location.origin) {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(whole, copy));
    }
    return res;
  });
  event.respondWith(
    (EDITING ? ask().catch(() => kept(whole)) : kept(whole).then((cached) => cached || ask())).then(give)
  );
});

async function partOf(res, range) {
  const m = /^bytes=(\d+)-(\d*)$/.exec(range);
  if (!m || res.status !== 200) return res;
  const body = await res.blob();
  const from = Number(m[1]);
  const to = Math.min(m[2] ? Number(m[2]) : Infinity, body.size - 1);
  if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${body.size}` } });
  return new Response(body.slice(from, to + 1), {
    status: 206,
    headers: {
      'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Range': `bytes ${from}-${to}/${body.size}`,
      'Content-Length': String(to - from + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}
