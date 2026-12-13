const CACHE_NAME = 'chemistry-pwa-v8';
const ROUTE_TO_HTML = {
  '/': './index.html',
  '/index': './index.html',
  '/index.html': './index.html',
  '/intro': './intro.html',
  '/intro.html': './intro.html',
  '/home': './home.html',
  '/home.html': './home.html',
  '/lesson-1': './lesson-1.html',
  '/lesson-1.html': './lesson-1.html',
  '/lesson-2': './lesson-2.html',
  '/lesson-2.html': './lesson-2.html',
  '/lesson-3': './lesson-3.html',
  '/lesson-3.html': './lesson-3.html',
  '/lesson-4': './lesson-4.html',
  '/lesson-4.html': './lesson-4.html'
};
const OFFLINE_ASSETS = [
  './',
  './index.html',
  './intro.html',
  './home.html',
  './lesson-1.html',
  './lesson-2.html',
  './lesson-3.html',
  './lesson-4.html',
  './css/entrance.css',
  './css/intro.css',
  './css/style.css',
  './js/entrance.js',
  './js/app.js',
  './js/pwa.js',
  './manifest.webmanifest',
  './icons/chemistry-icon-192.png',
  './icons/chemistry-icon-512.png',
  './media/moe-logo.png',
  './media/vision2030-logo.svg',
  './media/lesson-ozone.svg',
  './media/lesson-matter.svg',
  './media/lesson-experiment.svg',
  './media/lesson-researcher.svg',
  './media/lesson1.mp4'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(OFFLINE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith((async () => {
    const cached = await caches.match(event.request, { ignoreSearch: true });
    if (cached) return cached;

    try {
      const response = await fetch(event.request);
      if (!response || response.status !== 200 || response.type === 'opaque') return response;
      const copy = response.clone();
      const cache = await caches.open(CACHE_NAME);
      await cache.put(event.request, copy);
      return response;
    } catch {
      if (event.request.mode !== 'navigate') return Response.error();

      const url = new URL(event.request.url);
      const pathname = url.pathname.replace(/\/+$/, '') || '/';
      const htmlPath = ROUTE_TO_HTML[pathname] || './index.html';
      const offlineUrl = new URL(htmlPath, self.registration.scope).href;
      const offlinePage = await caches.match(offlineUrl, { ignoreSearch: true });
      if (offlinePage) return offlinePage;

      return caches.match(new URL('./index.html', self.registration.scope).href, { ignoreSearch: true });
    }
  })());
});
