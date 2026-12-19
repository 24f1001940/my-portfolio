const CACHE_NAME = 'mohd-saqib-portfolio-v2026-12-19c';
const ASSETS = [
  '/',
  '/index.html',
  '/style.css?v=20261219b',
  '/effects.css?v=20261219c',
  '/ui-polish.css?v=20261219c',
  '/portfolio-v3.css?v=20261219c',
  '/app.js?v=20261219c',
  '/effects.js?v=20261219c',
  '/portfolio-v3.js?v=20261219c',
  '/chatbot.js?v=20261219c',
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

// Network-First Strategy so UI & 3D updates appear immediately
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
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