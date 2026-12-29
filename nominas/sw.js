// Guarda la app para que funcione sin conexión. Cambia VERSION al publicar cambios.
const VERSION = 'nominas-v13';
const FILES = ['./', './index.html', './manifest.webmanifest', './lector.js?v=10', './saber.js?v=10', './calendario.js?v=10', './pdf.js', './pdf.worker.js', './icon-192.png', './icon-512.png',
               './icon-maskable.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('nominas-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // Primero lo guardado: abre al momento. Las versiones nuevas llegan con el propio sw.js
    e.respondWith(caches.match('./index.html').then(m => m || fetch(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request).then(m => m || fetch(e.request)));
});
