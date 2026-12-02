/* Permite abrir el sistema sin internet. Solo entrega lo que offline.js ya
 * guardó en el teléfono; si un archivo no está guardado, lo pide a internet. */
self.addEventListener('install', (e) => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  // offline.js usa esa marca para traer siempre la versión nueva de internet.
  if (req.method !== 'GET' || req.headers.has('X-ASA-Directo') || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !req.url.startsWith(self.registration.scope)) return;
  // Las direcciones terminadas en / son la primera página.
  const buscar = url.pathname.endsWith('/') ? new URL('index.html', self.registration.scope).href : req.url;
  e.respondWith((async () => {
    const hit = await caches.match(buscar, { ignoreSearch: true });
    return hit || fetch(req);
  })());
});
