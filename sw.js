// Permite abrir la app sin conexión. Solo guarda los archivos de la app, nunca la lista.
const C = 'app-1', F = ['./', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (u.pathname.endsWith('/version.json')) return;
  // La página se pide siempre al servidor, para recibir las versiones nuevas.
  e.respondWith(fetch(e.request.mode === 'navigate' ? new Request(u.href, { cache: 'no-cache' }) : e.request).then(r => {
    if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
