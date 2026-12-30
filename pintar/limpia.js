'use strict';
// «Limpia»: Mel ayuda a limpiar cosas muy sucias. Tres pasos: cepillo (quita los pegotes), esponja (quita la mancha y deja espuma) y ducha (aclara).
// Tres capas encima del dibujo limpio: mancha, pegotes y espuma; frotar es borrar la capa que toca. Todo son dibujos propios.
const PATO = p('M18 58 Q10 44 24 46 Q40 50 48 46 Q38 38 40 26 Q44 10 60 12 Q78 14 76 32 Q75 42 68 48 Q88 54 84 72 Q78 90 50 90 Q20 88 18 58 Z', AMAR) + p('M74 26 L94 30 L76 38 Z', '#ff8a2b') + ojo(62, 26, 4.5) + p('M36 66 Q50 78 62 64');
const RATON = p('M76 74 Q98 78 92 54') + e(30, 26, 15, 15, '#b9b4c9') + e(66, 26, 15, 15, '#b9b4c9') + e(30, 27, 8, 8, ROSA) + e(66, 27, 8, 8, ROSA) + e(48, 72, 30, 22, '#b9b4c9') + e(48, 46, 27, 24, '#cfcbdb') + ojo(38, 43, 4.5) + ojo(58, 43, 4.5) + e(48, 54, 5, 4, '#ff7fa8') + p('M40 60 Q48 68 56 60');
const RANA = e(28, 26, 15, 15, '#6fd35a') + e(72, 26, 15, 15, '#6fd35a') + e(50, 56, 40, 32, '#6fd35a') + ojo(28, 26, 6) + ojo(72, 26, 6) + p('M26 58 Q50 82 74 58');
const CALCETIN = p('M34 8 H68 V52 Q70 60 84 66 Q96 74 88 86 Q80 94 60 90 Q34 84 34 62 Z', '#8fd3ff') + p('M34 8 H68 V22 H34 Z', ROJO) + p('M34 36 H68 M34 48 H68');
const SORPRESAS = { patito: [PATO, '¡Anda! ¡Un patito!'], raton: [RATON, '¡Uy! ¡Un ratoncito!'], rana: [RANA, '¡Croac! ¡Una rana!'], calcetin: [CALCETIN, '¡Hala! ¡Un calcetín perdido!'] };

// Cosas para limpiar (lienzo de 900×1100, como los dibujos). s: sorpresas posibles · x, y: dónde se esconde · barro: suciedad marrón en vez de verde
const SUCIAS = [
  { id: 'mel', nombre: 'a Mel', voz: '¡Mel se ha revolcado en el barro!', barro: 1, svg: MEL, s: ['rana', 'patito'], x: 450, y: 800 },
  { id: 'vater', nombre: 'el váter', voz: '¡Puaj! ¡Qué váter más sucio!', s: ['patito', 'rana'], x: 450, y: 645, svg:
    r(280, 90, 340, 260, 34, '#ffffff') + r(250, 60, 400, 66, 28, '#d9f1ff') + e(450, 60, 44, 20, AMAR) + p('M250 440 Q250 230 450 230 Q650 230 650 440 Q650 630 450 640 Q250 630 250 440 Z', '#bfe6ff') +
    p('M170 650 Q180 850 330 910 Q330 970 290 1035 H610 Q570 970 570 910 Q720 850 730 650 Z', '#ffffff') + e(450, 645, 290, 112, '#ffffff') + e(450, 645, 200, 66, '#6fcdf5') + ojo(385, 830, 20) + ojo(515, 830, 20) + boca(450, 855, .9) },
  { id: 'banera', nombre: 'la bañera', voz: '¡Qué bañera más pringosa!', s: ['patito', 'calcetin'], x: 330, y: 700, svg:
    p('M620 520 V300 Q620 190 520 190 Q420 190 420 290 H480 Q480 250 520 250 Q560 250 560 300 V520 Z', '#c3d2e6') + p('M390 290 H510 L540 350 H360 Z', '#c3d2e6') + espejo(p('M250 900 Q180 940 200 1000 Q250 1030 290 980 L320 910 Z', AMAR)) +
    p('M100 540 H800 Q810 900 640 930 H260 Q90 900 100 540 Z', '#ff9ec7') + r(60, 490, 780, 84, 42, '#ffffff') + ojo(380, 700, 24) + ojo(520, 700, 24) + boca(450, 740, 1.1) },
  { id: 'nevera', nombre: 'la nevera', voz: '¡Uf! ¡Qué mal huele la nevera!', s: ['raton', 'calcetin'], x: 450, y: 860, svg:
    r(250, 980, 90, 70, 14, '#5a5370') + r(560, 980, 90, 70, 14, '#5a5370') + r(190, 60, 520, 960, 56, '#7fdccb') + p('M190 400 H710') + r(235, 200, 34, 150, 17, '#ffffff') + r(235, 450, 34, 210, 17, '#ffffff') +
    ojo(390, 215, 24) + ojo(530, 215, 24) + boca(460, 255) + estrella(600, 500, 48, AMAR) + `<g transform="translate(420 500) scale(1)" >${e(50, 50, 44, 44, ROSA)}</g>` + r(480, 640, 150, 120, 12, '#fff6e6') + p('M510 690 H600 M510 720 H570') },
  { id: 'ventilador', nombre: 'el ventilador', voz: '¡Cuánta porquería tiene el ventilador!', s: ['raton', 'rana'], x: 450, y: 620, svg:
    r(415, 680, 70, 300, 20, '#c3d2e6') + p('M240 1040 Q250 950 450 950 Q650 950 660 1040 Z', ROJO) + e(450, 400, 345, 335, '#ffffff') + e(450, 400, 300, 292, '#d9f1ff') +
    [0, 120, 240].map(g => giro(p('M450 380 Q330 300 380 160 Q450 90 520 160 Q560 280 450 380 Z', '#ff8a2b'), g, 450, 400)).join('') + e(450, 400, 92, 90, AMAR) + ojo(418, 390, 15) + ojo(482, 390, 15) + boca(450, 412, .7) + e(450, 850, 20, 20, AMAR) },
  { id: 'coche', nombre: 'el coche', voz: '¡El coche está lleno de barro!', barro: 1, s: ['rana', 'patito'], x: 450, y: 660, svg:
    p('M60 760 Q50 590 170 560 L230 540 Q300 340 420 340 H560 Q660 340 730 540 Q850 560 850 700 V760 Q850 800 810 800 H100 Q60 800 60 760 Z', AZUL) + p('M290 540 Q340 400 420 400 H450 V540 Z', '#d9f1ff') + p('M500 400 H555 Q620 400 665 540 H500 Z', '#d9f1ff') +
    p('M475 560 V790') + r(500, 600, 70, 24, 12, '#ffffff') + e(810, 650, 34, 40, AMAR) + p('M60 660 H110 V720 H62 Z', ROJO) + [250, 660].map(x => e(x, 800, 108, 108, '#5a5370') + e(x, 800, 54, 54, '#ffffff')).join('') + ojo(345, 480, 17) + ojo(415, 480, 17) + boca(330, 640, .8) },
  { id: 'zapatilla', nombre: 'la zapatilla', voz: '¡Has pisado un charco!', barro: 1, s: ['calcetin', 'raton'], x: 330, y: 680, svg:
    p('M150 330 Q250 380 380 320 Q430 470 560 560 Q800 590 820 760 Q820 800 800 820 H130 Q90 560 150 330 Z', ROSA) + p('M600 580 Q800 600 820 760 Q820 800 800 820 H620 Q570 700 600 580 Z', '#ffffff') + r(90, 800, 750, 90, 44, '#ffffff') + p('M150 330 Q250 380 380 320 L395 375 Q270 440 140 392 Z', AZUL) +
    p('M400 440 L500 400 M440 500 L540 450 M500 550 L590 500') + estrella(280, 580, 70, AMAR) + ojo(680, 710, 17) + ojo(755, 710, 17) + p('M695 755 Q718 780 742 755') },
  { id: 'lana', nombre: 'a Lana', voz: '¡Lana ha metido las patas en un charco!', barro: 1, svg: dib('lana').svg, s: ['patito', 'rana'], x: 450, y: 800 },
];
const svgSucia = d => svgColor(d);
const UTIL = [
  { n: 'el cepillo', voz: 'Frota con el cepillo.', r: 82, svg: giro(r(38, 2, 24, 56, 10, AMAR) + r(20, 52, 60, 20, 8, '#ff8a2b') + p('M24 72 L20 95 H80 L76 72 Z', '#ffffff') + p('M36 74 L34 94 M50 74 V94 M64 74 L66 94'), 20, 50, 50) },
  { n: 'la esponja', voz: '¡Ahora la esponja, con mucho jabón!', r: 92, svg: r(10, 36, 80, 50, 16, AMAR) + e(30, 54, 7, 6, '#e8a200') + e(56, 70, 8, 6, '#e8a200') + e(72, 52, 6, 5, '#e8a200') + e(34, 28, 14, 14, '#ffffff') + e(56, 20, 16, 16, '#dff4ff') + e(74, 30, 10, 10, '#ffffff') },
  { n: 'la ducha', voz: '¡Y ahora, agua con la ducha!', r: 104, svg: p('M54 40 Q58 12 88 10 V26 Q72 26 70 44 Z', '#c3d2e6') + p('M18 58 Q22 34 52 36 Q82 38 84 58 Z', '#8fa6c4') + p('M28 68 L24 78 M44 68 L42 80 M60 68 L60 80 M75 68 L79 78 M34 86 L32 94 M52 88 V96 M70 86 L72 94').replace(/<path/, '<path stroke-opacity="1" style="stroke:#2f9bff"') },
];
const uUtil = UTIL.map(q => aUrl(HEAD(100, 100, 4.5) + q.svg + '</g></svg>'));

pantalla('limpias', '#6fd6e0', 'Limpia', '<div class="rueda"><div class="rejilla" id="liLista"></div></div>');
pantalla('limpia', '#bfeaf5', '', `<div class="zona" id="liZona"><div id="liHoja"><img id="liImg" alt=""><canvas id="liB"></canvas><img id="liSor" alt=""><canvas id="liA"></canvas><canvas id="liF"></canvas></div>
<div id="liPie"><img id="liMel" alt=""><div id="liUtil">${UTIL.map((q, i) => `<button data-i="${i}" aria-label="${q.n}"><img alt="" src="${uUtil[i]}"></button>`).join('')}</div></div><img id="liDedo" alt=""><div id="liChis"></div></div>`, '<div id="liBar"><b></b></div>');

// La suciedad se dibuja al azar, siempre dentro de la silueta. k: escala del lienzo.
function ensucia(d, im, k) {
  const w = W * k, h = H * k, capa_ = () => { const c = lienzo(w, h), x = c.getContext('2d'); x.scale(k, k); return [c, x]; }, [sil, sx] = capa_(); sx.drawImage(im, 0, 0, W, H);
  const mini = lienzo(90, 110), mx = mini.getContext('2d', { willReadFrequently: true }); mx.drawImage(im, 0, 0, 90, 110); const px = mx.getImageData(0, 0, 90, 110).data, mask = new Uint8Array(9900), puntos = [];
  for (let i = 0; i < 9900; i++) if (px[i * 4 + 3] > 120) { mask[i] = 1; puntos.push([(i % 90) * 10 + 5, (i / 90 | 0) * 10 + 5]); }
  const tonos = d.barro ? ['#7a4f2c', '#8f6238', '#69421f'] : ['#9bbf2e', '#a8952f', '#7aa52f'], [B, b] = capa_(), [A, a] = capa_();
  const mancha = (x, cx, cy, R, col) => { const n = 11, f = Array.from({ length: n }, () => azar(.72, 1.12)); x.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n * 6.2832, t2 = (i - .5) / n * 6.2832, q = R * f[i % n]; i ? x.quadraticCurveTo(cx + Math.cos(t2) * R * 1.22, cy + Math.sin(t2) * R * 1.22, cx + Math.cos(t) * q, cy + Math.sin(t) * q) : x.moveTo(cx + q, cy); } x.fillStyle = col; x.fill(); };
  b.globalAlpha = .5; b.fillStyle = tonos[0]; b.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { const q = una(puntos); mancha(b, q[0], q[1], azar(30, 80), tonos[i % 3]); }
  b.globalAlpha = 1; b.globalCompositeOperation = 'destination-in'; b.drawImage(im, 0, 0, W, H);
  // pegotes repartidos (el último, encima de la sorpresa), con goterones y burbujas
  const sitios = []; for (let i = 0; i < 400 && sitios.length < 17; i++) { const q = una(puntos); if (sitios.every(s => Math.hypot(s[0] - q[0], s[1] - q[1]) > 125)) sitios.push(q); }
  sitios.push([d.x, d.y]);
  // Cada pegote es una sola mancha pringosa: cuerpo blando y chorretones del mismo color (primero todo el borde y luego todo el relleno, para que se fundan)
  sitios.forEach(([x, y], i) => {
    const R = i === sitios.length - 1 ? 112 : azar(66, 98), c = tonos[i % 3], g = Array.from({ length: 5 }, (_, n) => [x + (n - 2) * R * .4, y + R * azar(.75, 1.45) * (n % 4 ? 1 : .6), R * azar(.17, .21)]);
    for (const [col, m] of [['#3a3348', 9], [c, 0]]) { a.fillStyle = a.strokeStyle = col; a.lineCap = 'round'; a.beginPath(); a.ellipse(x, y, R + m, R * .62 + m, 0, 0, 7); a.fill(); a.beginPath(); a.ellipse(x - R * .3, y - R * .28, R * .5 + m, R * .48 + m, 0, 0, 7); a.fill(); a.beginPath(); a.ellipse(x + R * .4, y - R * .2, R * .42 + m, R * .4 + m, 0, 0, 7); a.fill(); for (const [gx, gy, gr] of g) { a.lineWidth = (gr + m) * 2; a.beginPath(); a.moveTo(gx, y); a.lineTo(gx, gy); a.stroke(); } }
    a.fillStyle = 'rgba(255,255,255,.4)'; a.beginPath(); a.ellipse(x - R * .42, y - R * .4, R * .2, R * .1, -.5, 0, 7); a.fill(); for (const [gx, gy, gr] of g) { a.beginPath(); a.arc(gx - gr * .3, gy, gr * .28, 0, 7); a.fill(); }
    a.fillStyle = 'rgba(43,33,64,.22)'; for (let n = 0; n < 3; n++) { a.beginPath(); a.arc(x + azar(-R * .5, R * .5), y + azar(-R * .1, R * .35), azar(6, 12), 0, 7); a.fill(); }
  });
  a.globalCompositeOperation = 'destination-in'; a.drawImage(im, 0, 0, W, H);
  return { A, B, mask };
}

const LI = { d: null, paso: 0, util: 0, dedos: new Map(), ini: 1, t: 0, tv: 0, ts: 0, mask: null, visto: false, ocupado: false }, KL = .8;
let minisLi = false;
async function abreLimpia() {
  ir('limpias'); plop(); di('¿Qué limpiamos hoy?'); if (minisLi) return; minisLi = true;
  $('#liLista').innerHTML = SUCIAS.map(d => `<button class="carta" data-id="${d.id}" aria-label="Limpiar ${d.nombre}" style="background:#eafaff"><img alt="" src="${aUrl(svgSucia(d))}"></button>`).join('');
  for (const d of SUCIAS) { const im = await cargaImg(aUrl(svgSucia(d))), q = ensucia(d, im, .4), c = lienzo(W * .4, H * .4), x = c.getContext('2d'); for (const s of [im, q.B, q.A]) x.drawImage(s, 0, 0, c.width, c.height); $(`#liLista [data-id=${d.id}] img`).src = c.toDataURL(); }
}
$('#liLista').onclick = ev => { const b = ev.target.closest('.carta'); if (b) empiezaLimpia(SUCIAS.find(d => d.id === b.dataset.id)); };

async function empiezaLimpia(d) {
  ir('limpia'); plop(); const v = vez; LI.d = d; LI.ocupado = true; LI.dedos.clear(); LI.visto = false; $('#liDedo').style.display = 'none'; $('#liChis').textContent = ''; $('#liHoja').classList.remove('brilla');
  const u = aUrl(svgSucia(d)), im = await cargaImg(u); if (v !== vez) return;
  const q = ensucia(d, im, KL); LI.mask = q.mask; $('#liImg').src = u;
  for (const [id, s] of [['#liB', q.B], ['#liA', q.A], ['#liF', null]]) { const c = $(id); c.width = W * KL; c.height = H * KL; if (s) c.getContext('2d').drawImage(s, 0, 0); }
  LI.sor = una(d.s); const s = $('#liSor'); s.className = ''; s.src = aUrl(HEAD(100, 100, 4.5) + SORPRESAS[LI.sor][0] + '</g></svg>'); s.style.left = d.x / W * 100 + '%'; s.style.top = d.y / H * 100 + '%';
  $('#liMel').src = urlDib(dib(d.id === 'mel' ? 'lana' : 'mel')); mideLimpia(); LI.ocupado = false; ponPaso(0, d.voz + ' ');
}
function mideLimpia() {
  const z = $('#liZona'), ancho = z.clientWidth > z.clientHeight; z.classList.toggle('ancho', ancho); const pie = $('#liPie'), w = z.clientWidth - (ancho ? pie.offsetWidth : 0) - 16, h = z.clientHeight - (ancho ? 0 : pie.offsetHeight) - 12, k = Math.min(w / W, h / H), s = $('#liHoja').style;
  s.width = W * k + 'px'; s.height = H * k + 'px'; s.left = 8 + (w - W * k) / 2 + 'px'; s.top = 4 + (h - H * k) / 2 + 'px'; LI.k = k;
}
const capaLi = () => $(['#liA', '#liB', '#liF'][LI.paso]);
const cuentaC = lienzo(90, 110), cuentaX = cuentaC.getContext('2d', { willReadFrequently: true });
function queda() { cuentaX.clearRect(0, 0, 90, 110); cuentaX.drawImage(capaLi(), 0, 0, 90, 110); const q = cuentaX.getImageData(0, 0, 90, 110).data; let n = 0; for (let i = 3; i < q.length; i += 4) if (q[i] > 50) n++; return n; }
function verUtil() { [...$('#liUtil').children].forEach((b, i) => { b.classList.toggle('si', i === LI.util); b.classList.toggle('toca', i === LI.paso && LI.util !== i); b.classList.toggle('hecho', i < LI.paso); b.setAttribute('aria-pressed', i === LI.util); }); }
function verBarra(f) { $('#liBar b').style.width = Math.min(100, (LI.paso + f) / 3 * 100) + '%'; }
function ponPaso(n, antes = '') { LI.paso = n; if (!n) LI.util = 0; LI.ini = Math.max(1, queda()); verUtil(); verBarra(0); di(antes + UTIL[n].voz); }
$('#liUtil').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; LI.util = +b.dataset.i; plop(); verUtil(); if (LI.util !== LI.paso) di(`Primero, ${UTIL[LI.paso].n}.`); };

// Ruidos de frotar y de agua (soplidos de ruido, sin archivos)
let bufR = null;
function ruido(f, dur, vol) { const a = audio(); if (!a) return; if (!bufR || bufR.sampleRate !== a.sampleRate) { bufR = a.createBuffer(1, a.sampleRate, a.sampleRate); const q = bufR.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; } const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; s.buffer = bufR; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = .8; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * .3); g.gain.linearRampToValueAtTime(.0001, t + dur); s.connect(b).connect(g).connect(salida); s.start(t, Math.random() * .5, dur + .02); }
function chispaLi(x, y, clase, css = '') { const c = $('#liChis'); if (CALMA || c.children.length > 40) return; const i = document.createElement('i'); i.className = clase; i.style.cssText = `left:${x}px;top:${y}px;--x:${azar(-60, 60)}px;${css}`; c.appendChild(i); setTimeout(() => i.remove(), 900); }

{ const z = $('#liZona'), sitio = ev => { const b = $('#liHoja').getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * W, (ev.clientY - b.top) / b.height * H]; };
  const frota = (ev, q) => {
    const [x, y] = sitio(ev), [x0, y0] = q, b = z.getBoundingClientRect(), dd = $('#liDedo'), X = ev.clientX - b.left, Y = ev.clientY - b.top, ahora = performance.now(); q[0] = x; q[1] = y;
    dd.style.display = 'block'; dd.style.transform = `translate(${X}px,${Y}px) translate(-50%,-50%) rotate(${Math.sin(ahora / 60) * 9}deg)`;
    if (LI.ocupado) return;
    if (LI.util !== LI.paso) { if (ahora - LI.tv > 3500) { LI.tv = ahora; di(`${LI.util < LI.paso ? 'Ahora' : 'Primero'}, ${UTIL[LI.paso].n}.`); } return; }
    const R = UTIL[LI.paso].r, c = capaLi().getContext('2d'); c.save(); c.scale(KL, KL); c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineWidth = R * 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x + .1, y); c.stroke(); c.restore();
    if (LI.paso === 1) { const f = $('#liF').getContext('2d'), n = 2 + Math.min(12, Math.hypot(x - x0, y - y0) / 14 | 0); f.save(); f.scale(KL, KL); for (let i = 0; i < n; i++) { const t = Math.random(), a = azar(0, 6.3), l = azar(0, R * .8), fx = x0 + (x - x0) * t + Math.cos(a) * l, fy = y0 + (y - y0) * t + Math.sin(a) * l; if (fx < 0 || fy < 0 || fx >= W || fy >= H || !LI.mask[(fy / 10 | 0) * 90 + (fx / 10 | 0)]) continue; f.beginPath(); f.arc(fx, fy, azar(16, 36), 0, 7); f.fillStyle = una(['#ffffff', '#f3fbff', '#e2f5ff']); f.fill(); f.lineWidth = 3; f.strokeStyle = 'rgba(80,150,200,.35)'; f.stroke(); } f.restore(); }
    if (ahora - LI.ts > 110) { LI.ts = ahora; ruido([1500, 700, 3600][LI.paso], [.12, .16, .24][LI.paso], [.3, .22, .16][LI.paso]); if (LI.paso === 1 && Math.random() < .4) nota(azar(700, 1400), 0, .08, .05); chispaLi(X, Y, ['mugre', 'burb', 'gota'][LI.paso], LI.paso ? '' : `background:${LI.d.barro ? '#7a4f2c' : '#9bbf2e'}`); }
    if (ahora - LI.t > 160) { LI.t = ahora; mira(); }
  };
  const mira = () => {
    if (LI.ocupado) return; const f = 1 - queda() / LI.ini; verBarra(f);
    if (!LI.visto && LI.paso === 0) { let n = 0; const q = cuentaX.getImageData(LI.d.x / 10 - 5 | 0, LI.d.y / 10 - 5 | 0, 10, 10).data; for (let i = 3; i < q.length; i += 4) if (q[i] > 50) n++; if (n < 25) { LI.visto = true; $('#liSor').className = 'sale'; [784, 988, 1175].forEach((h, i) => nota(h, i * .08, .2)); di(SORPRESAS[LI.sor][1]); saltaMel(); } }
    if (f < .91) return;
    capaLi().getContext('2d').clearRect(0, 0, W, H); bien(); saltaMel();
    if (LI.paso < 2) return ponPaso(LI.paso + 1, una(['¡Muy bien! ', '¡Genial! ', '¡Eso es! ']));
    LI.ocupado = true; LI.paso = 3; verUtil(); verBarra(0); LI.dedos.clear(); $('#liDedo').style.display = 'none'; $('#liHoja').classList.add('brilla'); const h = $('#liHoja'); for (let i = 0; i < 16; i++) chispaLi(h.offsetLeft + azar(.1, .9) * h.offsetWidth, h.offsetTop + azar(.1, .9) * h.offsetHeight, 'brillo', `animation-delay:${azar(0, .3)}s`);
    di('¡Qué limpio! ¡Está reluciente!'); const d = LI.d; luego(() => gana(() => empiezaLimpia(SUCIAS[(SUCIAS.indexOf(d) + 1) % SUCIAS.length])), 1900);
  };
  const saltaMel = () => { const m = $('#liMel'); m.classList.remove('salta'); void m.offsetWidth; m.classList.add('salta'); };
  z.addEventListener('pointerdown', ev => { if (ev.target.closest('#liPie') || ev.button > 0 || !LI.d) return; ev.preventDefault(); audio(); try { z.setPointerCapture(ev.pointerId); } catch (e) {} const q = sitio(ev); LI.dedos.set(ev.pointerId, q); $('#liDedo').src = uUtil[LI.util]; frota(ev, q); });
  z.addEventListener('pointermove', ev => { const q = LI.dedos.get(ev.pointerId); if (q) frota(ev, q); });
  for (const n of ['pointerup', 'pointercancel']) z.addEventListener(n, ev => { if (!LI.dedos.delete(ev.pointerId)) return; if (!LI.dedos.size) $('#liDedo').style.display = 'none'; if (LI.util === LI.paso) mira(); });
  z.addEventListener('touchmove', ev => ev.preventDefault(), { passive: false });
  addEventListener('resize', () => { if (donde === 'limpia') mideLimpia(); });
}
