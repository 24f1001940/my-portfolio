const CACHE_NAME = 'mohd-saqib-portfolio-v2027-01-01b';
const ASSETS = [
  '/',
  '/index.html',
  '/style.css?v=20261219f',
  '/effects.css?v=20261219f',
  '/ui-polish.css?v=20261219f',
  '/portfolio-v3.css?v=20261219f',
  '/app.js?v=20261219g',
  '/portfolio-v3.js?v=20261219g',
  '/chatbot.js?v=20261219f',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-First Strategy so UI & content updates appear immediately
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.pathname.startsWith('/api/') || reqUrl.pathname.startsWith('/courses/')) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
