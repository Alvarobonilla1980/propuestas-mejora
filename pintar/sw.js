// Guarda la app para que funcione sin conexión. Al publicar cambios sube VERSION y el ?v= de los .js (aquí y en index.html).
const VERSION = 'pintar-v22';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png',
               './dibujos.js?v=20', './temporadas.js?v=20', './juegos.js?v=20', './limpia.js?v=20', './saltos.js?v=20', './cloe.js?v=20', './cloeanima.js?v=20', './cloejuegos.js?v=20', './cloebano.js?v=20', './amigos.js?v=20', './cocina.js?v=20', './peluqueria.js?v=20', './viaje.js?v=20', './melylana.js?v=20', './voces.js?v=20', './voces.mp3?v=ffbdaa7c', './baloo.woff2', './icon-maskable.png', './apple-touch-icon.png'];
// las fotos de Cloe y sus decorados
const CLOE = 'd-desayuno d-juego d-noche d-paseo e-agua e-aguacate e-ajo e-arroz e-bus e-cafe e-calcetines e-caramelo e-cebolla e-cepillo e-chocolate e-coche e-corazon e-cubo e-donut e-espuma e-estrella e-fonendo e-fresa e-galleta e-huella e-huellas e-huevo e-jeringa e-manzana e-medalla e-mochila e-pepino e-piruleta e-platano e-sandia e-termometro e-tirita e-uvas e-zanahoria f-calle f-cocina f-parque f-salon f-vet lengua m-cloe m-comer m-cuerpo m-dia m-dice m-donde m-medico m-paseo m-puzle o-bol o-caja o-mesa o-papelera o-pelota o-planta o-sillon p-besito p-depie p-sentada p-tumbada perfil tumba z-1 z-2 z-3 z-4 z-5';
FILES.push(...CLOE.split(' ').map(n => `./cloe/${n}.webp`));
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
