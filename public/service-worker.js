// Network first, falling back to the cache, so a new deploy is always picked up when online.
// Only same-origin GET requests are handled, so the share sheet, uploads and any third-party
// requests are never intercepted.
//
// The very first visit is not controlled by the worker, so the bundle and fonts it loaded are
// never seen by the fetch handler. The page sends their URLs in a CACHE_URLS message after the
// worker is ready, which makes the app work offline straight after it is installed.
const CACHE_NAME = 'review-stories-v2';
const SHELL = ['/', '/manifest.json', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('message', event => {
  const data = event.data;
  if (!data || data.type !== 'CACHE_URLS' || !Array.isArray(data.urls)) return;

  const prefix = self.location.origin + '/';
  const urls = data.urls.filter(url => typeof url === 'string' && url.startsWith(prefix));

  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(cache => Promise.all(urls.map(url => cache.add(url).catch(() => {}))))
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      } catch (err) {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
          const shell = await caches.match('/');
          if (shell) return shell;
        }
        return Response.error();
      }
    })()
  );
});
