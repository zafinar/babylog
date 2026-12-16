/* Baby Log offline support: serve the app from cache, refresh the cache in the background.
   Bump VERSION whenever the app files change so phones pick up the new version. */
const VERSION = 'babylog-1.7';
const ASSETS = [
  './', './index.html', './style.css', './app.js', './sync-script.js', './qrcode.js', './manifest.webmanifest',
  './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/favicon-32.png'
];

self.addEventListener('install', (event) => {
  // cache: 'reload' skips the browser's HTTP cache, so a new version never stores old files
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  // Only same-origin GETs. Sync calls to Google go straight to the network.
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  // The update check must always ask the network
  if (url.pathname.endsWith('/version.json')) return;
  event.respondWith(
    caches.open(VERSION).then((cache) =>
      cache.match(req, { ignoreSearch: true }).then((hit) => {
        // no-cache: revalidate with the server instead of trusting the browser's HTTP cache.
        // (Page loads are fetched by URL: a navigation request can't take extra options.)
        const fresh = fetch(req.mode === 'navigate' ? req.url : req, { cache: 'no-cache' })
          .then((res) => { if (res && res.ok) cache.put(req, res.clone()); return res; })
          .catch(() => hit || cache.match('./index.html'));
        return hit || fresh;
      })
    )
  );
});
