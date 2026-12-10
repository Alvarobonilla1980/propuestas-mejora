// Guarda la app para que funcione sin conexión. Cambia VERSION al publicar cambios.
const VERSION = 'mejoras-v11';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png',
               './icon-maskable.png', './apple-touch-icon.png', './pre_antes.jpg', './pre_despues.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mejoras-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // La IA del móvil (modelos de Hugging Face, etc.) la guarda el propio navegador: no se toca aquí.
  const fuera = url.origin !== location.origin;
  if (fuera && !/(gstatic|googleapis|jsdelivr)\./.test(url.hostname)) return;
  // Página: primero la red (para tener la última versión), si no hay conexión, la copia guardada.
  if (e.request.mode === 'navigate') {
    // cache: 'no-cache' evita que el navegador enseñe una copia vieja de la página (GitHub la guarda 10 minutos).
    e.respondWith(fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put('./index.html', c)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // Resto (imágenes, iconos, fuentes): primero la copia guardada.
  e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => {
    if (r.ok && (url.origin === location.origin || url.hostname.endsWith('gstatic.com') || url.hostname.endsWith('googleapis.com') || url.hostname === 'cdn.jsdelivr.net')) {
      const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c));
    }
    return r;
  })));
});
