// Guarda la app para que funcione sin conexión. Al publicar cambios sube VERSION y el ?v= de los .js (aquí y en index.html).
const VERSION = 'pintar-v16';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png',
               './dibujos.js?v=14', './temporadas.js?v=14', './juegos.js?v=14', './limpia.js?v=14', './saltos.js?v=14', './voces.js?v=14', './voces.mp3?v=784b2d46', './baloo.woff2', './icon-maskable.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(async c => {
    // la voz pesa 6 MB: si no ha cambiado, se aprovecha la que ya estaba guardada
    const voz = FILES.find(f => f.includes('.mp3')), ya = await caches.match(voz); if (ya) await c.put(voz, ya);
    return c.addAll(ya ? FILES.filter(f => f !== voz) : FILES);
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('pintar-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }))
      .then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put('./index.html', c)); return r; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(m => m || fetch(e.request)));
});
