/* مصروفي — Service Worker */
const CACHE = 'masrofi-v8';
const ASSETS = [
  './',
  './index.html',
  './tokens.css',
  './styles.css',
  './i18n.js',
  './ai.js',
  './app.js',
  './manifest.webmanifest',
  './icons/favicon-16.png',
  './icons/favicon-32.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];

function networkFirst(req, fallbackUrl) {
  return fetch(req, { cache: 'no-cache' })
    .then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy));
      }
      return res;
    })
    .catch(() => caches.match(req).then((hit) => hit || (fallbackUrl ? caches.match(fallbackUrl) : undefined)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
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

  const url = new URL(req.url);

  // Never cache Groq API calls
  if (url.origin === 'https://api.groq.com') return;

  // Google Fonts: stale-while-revalidate for offline typography
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    event.respondWith(
      caches.open(CACHE).then((cache) =>
        cache.match(req).then((hit) => {
          const networkFetch = fetch(req)
            .then((res) => {
              if (res.ok) cache.put(req, res.clone());
              return res;
            })
            .catch(() => hit);
          return hit || networkFetch;
        })
      )
    );
    return;
  }

  // Navigation requests: network-first with index fallback
  if (req.mode === 'navigate') {
    event.respondWith(networkFirst(req, './index.html'));
    return;
  }

  // Same-origin code/config files: network-first so updates land immediately
  if (url.origin === self.location.origin) {
    const isCodeOrManifest = /\.(html|css|js|webmanifest)$/.test(url.pathname) || url.pathname === '/';
    if (isCodeOrManifest) {
      event.respondWith(networkFirst(req));
      return;
    }

    // Icons & static media: cache-first
    event.respondWith(
      caches.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        });
      })
    );
  }
});
