/* Squad Surge service worker ss-5e54292-202612131843 */
const VERSION = "ss-5e54292-202612131843";
const ASSET_CACHE = 'ss-assets-' + VERSION;

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(ASSET_CACHE).then(() => undefined));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== ASSET_CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function networkFirst(request) {
  try {
    const fresh = await fetch(request, { cache: 'no-store' });
    return fresh;
  } catch (err) {
    const cached = await caches.match(request);
    if (cached) return cached;
    throw err;
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const fresh = await fetch(request);
  if (fresh.ok) {
    const cache = await caches.open(ASSET_CACHE);
    cache.put(request, fresh.clone());
  }
  return fresh;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const path = url.pathname;
  const isNav = req.mode === 'navigate';
  const isHtml = path.endsWith('.html') || path.endsWith('/') || /\/squad-surge-play\/?$/.test(path);
  const isManifest = path.endsWith('manifest.webmanifest') || path.endsWith('sw.js');

  if (isNav || isHtml || isManifest) {
    event.respondWith(networkFirst(req));
    return;
  }
  if (path.includes('/assets/') || path.endsWith('.glb')) {
    event.respondWith(cacheFirst(req));
  }
});
