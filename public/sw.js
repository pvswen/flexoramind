const CACHE_NAME = 'flexoramind-pwa-0.56.0-61';
const SHELL_URLS = ['/', '/index.html', '/manifest.webmanifest', '/logo.svg', '/pwa-icon-192.png'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    fetch('/precache-manifest.json', { cache: 'no-store' }).then(response => {
      if (!response.ok) throw new Error('Precache unavailable');
      return response.json();
    }).then(assets => caches.open(CACHE_NAME).then(cache => cache.addAll([...SHELL_URLS, ...assets]))),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('flexoramind-pwa-') && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy)));
          }
          return response;
        })
        .catch(() => caches.match('/index.html')),
    );
    return;
  }

  const shouldRuntimeCache =
    url.pathname.startsWith('/assets/') ||
    url.pathname === '/manifest.webmanifest' ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.png');

  if (!shouldRuntimeCache) return;

  event.respondWith(
    // These same-origin static assets are identical for every Origin header.
    // Precache fetches and module/CSS requests otherwise differ under Vary: Origin.
    caches.match(request, { ignoreVary: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async clients => {
    const client = clients.find(item => new URL(item.url).origin === self.location.origin);
    if (client) return client.focus();
    return self.clients.openWindow('/');
  }));
});
