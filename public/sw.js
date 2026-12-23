// Zatoor Fast Food POS — service worker.
// Rules:
//  - /_next/static (hashed assets) → cache-first.
//  - Page navigations → network-first; on failure serve the cached page,
//    otherwise the cached /login, otherwise a plain offline message.
//    Redirected responses are never cached under another page's name, so a
//    logged-out user can never be trapped by a stale cached page.
//  - /menu.json (the public menu, updated by pushing a new file) →
//    network-first; cache is only an offline fallback. Cache-first here
//    would pin returning visitors to the OLD menu forever.
//  - Everything else (logo, icons, manifest) → cache-first, fill from network.
//  - The app's data lives in localStorage, not in HTTP responses, so the SW
//    never touches it. Non-GET requests always go to the network.
// Bump CACHE whenever this file changes meaningfully.
const CACHE = 'zatoor-shell-v5';
const PRECACHE = ['/login', '/manifest.webmanifest', '/logo.png', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // addAll fails everything if one file fails — cache each file separately.
      await Promise.allSettled(PRECACHE.map((u) => cache.add(u)));
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return; // non-GET always network
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Hashed static assets — cache-first (the name carries a hash, old = valid).
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        const hit = await cache.match(request);
        if (hit) return hit;
        const res = await fetch(request);
        if (res && res.status === 200) cache.put(request, res.clone());
        return res;
      })()
    );
    return;
  }

  // Page navigations — network-first, cache fallback.
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        try {
          const res = await fetch(request);
          // Never cache a redirected response under another page's name.
          if (res && res.status === 200 && !res.redirected) {
            cache.put(url.pathname, res.clone());
          }
          return res;
        } catch {
          const hit = await cache.match(url.pathname);
          if (hit) return hit;
          const login = await cache.match('/login');
          if (login) return login;
          return new Response(
            '<!doctype html><html><body style="font-family:sans-serif;padding:24px"><h2>You are offline</h2><p>Zatoor POS could not load this page. Start the app server and reopen the app.</p></body></html>',
            { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        }
      })()
    );
    return;
  }

  // Public menu — network-first so a newly pushed menu.json shows up
  // immediately; the cached copy is only for offline use.
  if (url.pathname === '/menu.json') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        try {
          const res = await fetch(request);
          if (res && res.status === 200) {
            cache.put(request, res.clone());
          }
          return res;
        } catch {
          const hit = await cache.match(request);
          if (hit) return hit;
          throw new Error('menu.json unavailable offline');
        }
      })()
    );
    return;
  }

  // Remaining GETs (logo, icons, manifest) — cache-first, fill from network.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(request);
      if (hit) return hit;
      const res = await fetch(request);
      if (res && res.status === 200) cache.put(request, res.clone());
      return res;
    })()
  );
});
