'use strict';
// «Saltos»: plataformas con Mel y Lana. La perrita corre sola y se salta tocando la pantalla (o con flechas, si se elige así).
// Nadie pierde nunca: si cae al agua, una burbuja la lleva al otro lado; los bichos solo dan un saltito. En la meta espera la otra perrita.
// Medidas del mundo: el suelo está en y = 0 y hacia arriba es negativo.
const CABEZA = {
  mel: [MEL, 'M150 0 H750 V570 H600 Q530 662 450 662 Q370 662 300 570 H150 Z'],
  lana: [LANITA, 'M100 0 H800 V645 H585 L505 695 Q450 722 395 695 L315 645 H100 Z'],
};
// Una perrita de lado (180×150). a: ángulo de las patas · cola: giro de la cola · capa: volando
function svgPerra(q, a, cola = 0, bote = 0) {
  const mel = q === 'mel', c1 = mel ? NATA : NEGRO, pata = (x, g, f) => giro(r(x - 8, 98, 16, 36, 8, f) + e(x + 2, 132, 11, 7, mel ? NATA : '#ecd9c0'), g, x, 100);
  return HEAD(180, 150, 4) + `<g transform="translate(0 ${-bote})">` + pata(50, -a, mel ? '#e9dfd0' : '#48415c') + pata(98, a, mel ? '#e9dfd0' : '#48415c') +
    giro(p('M32 88 Q12 78 20 48 L29 57 L37 44 L43 60 Q48 72 48 84 Z', mel ? CHOCO : NEGRO), cola, 36, 84) + p('M28 92 Q30 66 66 66 L112 66 Q128 74 122 98 Q116 118 74 118 Q30 118 28 92 Z', c1) +
    (mel ? p('M40 72 Q62 62 86 66 Q92 92 66 98 Q40 98 34 84 Z', CHOCO) : p('M46 116 L54 104 L62 116 L72 105 L80 117 L90 106 L98 116', CANELA)) + pata(60, a, c1) + pata(110, -a, mel ? CHOCO : NEGRO) +
    `<clipPath id="c"><path d="${CABEZA[q][1]}"/></clipPath><g transform="translate(43 -6) scale(.17)" stroke-width="22" clip-path="url(#c)">${CABEZA[q][0]}</g>` + p('M92 103 Q118 116 144 102 L142 112 Q118 126 96 113 Z', mel ? ROSA : '#3fc4d8') + e(119, 119, 7, 7, AMAR) + '</g></g></svg>';
}
const tronco = (x, y, w, h) => r(x, y, w, h, 6, MARRON);
const CARACOL = p('M8 88 Q4 74 20 74 H70 Q78 74 78 54 Q92 50 94 66 Q96 88 76 90 Z', '#ffe08a') + p('M82 54 L78 38 M90 56 L96 42') + e(42, 54, 30, 30, '#ff8fc0') + p('M42 54 Q52 46 54 58 Q50 72 36 68 Q22 58 34 42 Q50 34 62 46') + ojo(85, 66, 4.5) + p('M78 78 Q84 84 90 77');
const CANGREJO = p('M20 60 Q2 50 10 30 L20 38 L26 26 Q36 42 28 58 M80 60 Q98 50 90 30 L80 38 L74 26 Q64 42 72 58', '#ff7a5c') + p('M24 82 L14 94 M36 86 L30 97 M76 82 L86 94 M64 86 L70 97') + e(50, 68, 36, 24, '#ff6348') + ojo(38, 60, 6) + ojo(62, 60, 6) + p('M40 74 Q50 84 60 74');
const ERIZO = p('M8 88 L4 72 L14 72 L10 54 L22 58 L22 40 L34 48 L40 30 L50 44 L62 32 L66 50 Q92 60 96 82 Q90 90 80 90 H12 Z', '#8a6a55') + p('M62 88 Q52 62 70 56 Q92 62 97 81 Q90 90 80 90 Z', CREMA) + ojo(76, 70, 5) + e(96, 80, 5, 5, TINTA);
const FANTASMA = p('M16 92 V46 Q18 12 50 12 Q82 12 84 46 V92 L72 82 L61 92 L50 82 L39 92 L28 82 Z', '#ffffff') + ojo(38, 46, 7) + ojo(62, 46, 7) + p('M40 62 Q50 74 60 62 Z', '#ff6f7d') + e(28, 58, 6, 4, ROSA) + e(72, 58, 6, 4, ROSA);
const MARCIANO = p('M36 30 L28 10 M64 30 L72 10') + e(27, 9, 6, 6, AMAR) + e(73, 9, 6, 6, AMAR) + p('M14 90 Q10 28 50 26 Q90 28 86 90 Q50 98 14 90 Z', '#7be06a') + e(50, 52, 17, 17, '#ffffff') + ojo(51, 53, 8) + p('M36 76 Q50 86 64 76');
const CASETA = r(24, 88, 152, 104, 8, '#ffb35c') + p('M8 96 L100 18 L192 96 L176 108 L100 48 L24 108 Z', ROJO) + p('M66 192 V136 Q68 106 100 106 Q132 106 134 136 V192 Z', '#5a3a28') + r(66, 74, 68, 24, 8, '#fff6e6') + p('M100 94 L88 82 Q90 74 100 81 Q110 74 112 82 Z', ROJO);
const CAMA = e(50, 34, 46, 18, '#ff5a7a') + p('M14 52 Q26 62 14 74 Q26 82 14 94 M86 52 Q74 62 86 74 Q74 82 86 94') + e(50, 30, 34, 10, '#ff9fb2');
const CAJA = r(5, 5, 90, 90, 16, AMAR) + e(18, 18, 3, 3, TINTA) + e(82, 18, 3, 3, TINTA) + e(18, 82, 3, 3, TINTA) + e(82, 82, 3, 3, TINTA);
const cajaCon = k => CAJA + `<g transform="translate(20 20) scale(.6)" stroke-width="7">${k}</g>`;

// Los seis mundos. cielo (arriba y abajo) · monte: colores del fondo · hierba/tierra/agua · g: gravedad · m: camino, una letra por tramo:
// l llano · a arco de huesos · g hueco · G hueco con plataformas que suben y bajan · h colinas · t cama elástica · c cajas sorpresa · b bicho · p caja de la supercapa
const MUNDOS = [
  { id: 'prado', nombre: 'el prado', cielo: ['#6fcbff', '#d9f6ff'], monte: ['#a8e6a0', '#7fd67f'], hierba: '#5cc85a', tierra: '#b97a4a', agua: '#4fb4ff', nube: 1, m: 'llacalgabhalctlpaaaghbla', bicho: CARACOL, deco: [
    [170, 200, tronco(72, 120, 28, 78) + e(86, 84, 70, 66, '#4fb858') + e(60, 74, 8, 8, ROJO) + e(108, 90, 8, 8, ROJO) + e(84, 50, 8, 8, ROJO)], [70, 80, p('M35 78 V40 M35 66 Q18 66 16 52 Q32 50 35 66') + [0, 72, 144, 216, 288].map(g => giro(e(35, 14, 10, 13, ROSA), g, 35, 27)).join('') + e(35, 27, 8, 8, AMAR)]] },
  { id: 'playa', nombre: 'la playa', cielo: ['#3fc0f5', '#fff3c9'], monte: ['#7fe0e6', '#4fcbd8'], hierba: '#ffe08a', tierra: '#eab560', agua: '#2fa8e8', nube: 1, m: 'lahglcaGbltahpaaalgcbhla', bicho: CANGREJO, deco: [
    [190, 230, p('M88 226 Q82 150 100 84 L118 88 Q104 150 112 226 Z', MARRON) + [-70, -20, 30, 80, 200].map(g => giro(p('M106 84 Q130 40 176 58 Q150 92 106 84 Z', VERDE), g - 20, 106, 84)).join('') + e(98, 96, 11, 11, '#8a5a3c') + e(118, 98, 11, 11, '#8a5a3c')], [150, 160, p('M75 40 V158') + p('M10 74 Q16 14 75 12 Q134 14 140 74 Q118 60 97 74 Q75 60 53 74 Q32 60 10 74 Z', ROJO) + p('M53 74 Q56 30 75 12 Q94 30 97 74 Q75 60 53 74 Z', '#ffffff')]] },
  { id: 'nieve', nombre: 'la nieve', cielo: ['#7db4f0', '#eef8ff'], monte: ['#ffffff', '#d4e9fb'], hierba: '#ffffff', tierra: '#9cc3e6', agua: '#5a9ee0', nube: 1, cae: 1, m: 'lcaghtlbGapaaahcglbhtala', bicho: ERIZO, deco: [
    [150, 210, tronco(62, 170, 26, 38) + p('M75 8 L118 78 H98 L134 134 H108 L146 180 H4 L42 134 H16 L52 78 H32 Z', '#2f9a62') + p('M75 8 L97 44 Q86 54 75 44 Q64 54 53 44 Z', '#ffffff')], [110, 150, e(55, 108, 42, 38, '#ffffff') + e(55, 52, 29, 28, '#ffffff') + ojo(46, 46, 4.5) + ojo(66, 46, 4.5) + p('M56 54 L80 58 L56 63 Z', '#ff8a2b') + p('M28 74 Q55 90 82 74 L84 86 Q55 100 26 86 Z', ROJO) + r(34, 6, 42, 22, 5, '#5a5370') + p('M24 28 H86')]] },
  { id: 'noche', nombre: 'el bosque de noche', cielo: ['#2a2468', '#7a5bc0'], monte: ['#4b3a94', '#3a2c78'], hierba: '#5a9e78', tierra: '#4a3a70', agua: '#3558b8', astros: 1, m: 'lbacGhalpaaatgcbhGalcbla', bicho: FANTASMA, deco: [
    [170, 200, tronco(72, 120, 28, 78) + e(86, 80, 70, 64, '#6a4fc0') + e(66, 72, 9, 9, '#ffe27a') + e(104, 92, 9, 9, '#ffe27a') + e(96, 50, 7, 7, '#ffe27a')], [90, 100, tronco(34, 52, 22, 46) + p('M6 56 Q8 10 45 10 Q82 10 84 56 Q45 68 6 56 Z', '#ff5a7a') + e(30, 34, 8, 7, '#ffffff') + e(58, 28, 9, 8, '#ffffff') + e(62, 48, 6, 5, '#ffffff')]] },
  { id: 'chuches', nombre: 'el país de las chuches', cielo: ['#ff9fd0', '#fff0d9'], monte: ['#ffc4e2', '#ffa6d0'], hierba: '#ff7fb8', tierra: '#fff0d0', agua: '#8a5a3c', nube: 1, m: 'latcGabhcpaaagtabGlhcbla', bicho: CARACOL, deco: [
    [120, 200, p('M60 100 V198') + e(60, 58, 50, 50, '#ff5a7a') + p('M60 58 Q74 48 78 64 Q74 86 50 82 Q26 70 38 40 Q62 18 90 38')], [120, 130, p('M22 66 H98 L86 126 H34 Z', '#6fd6e0') + p('M42 70 L48 124 M60 70 V124 M78 70 L72 124') + p('M12 66 Q8 40 32 40 Q36 14 60 14 Q84 14 88 40 Q112 40 108 66 Q60 78 12 66 Z', '#fff6e6') + e(60, 14, 11, 11, ROJO)]] },
  { id: 'espacio', nombre: 'el espacio', cielo: ['#15113f', '#3b2f8a'], monte: ['#3f3a9a', '#2d2870'], hierba: '#b7a6ff', tierra: '#6a5bb8', agua: null, astros: 1, g: .55, m: 'laGbtacgapaaahGcbtlGhcla', bicho: MARCIANO, deco: [
    [120, 210, p('M34 150 L10 190 L38 180 Z M86 150 L110 190 L82 180 Z', ROJO) + p('M46 182 Q60 220 74 182 Z', '#ff8a2b') + p('M60 6 Q100 60 86 180 H34 Q20 60 60 6 Z', '#ffffff') + e(60, 82, 18, 18, '#8fd3ff') + p('M36 142 H84')], [110, 110, p('M30 106 L18 60 L38 24 L56 58 L52 106 Z', '#6fe0ff') + p('M52 106 L60 48 L80 14 L98 54 L86 106 Z', '#c5a3ff')]] },
];

/* ---------- Pantallas ---------- */
const FLECHAS = '<svg class="i" viewBox="0 0 24 24" style="stroke-width:2.6"><path d="M9 6L3 12l6 6M15 6l6 6-6 6M3 12h18"/></svg>', FLE = g => `<svg class="i" viewBox="0 0 24 24" style="stroke-width:3.6;transform:rotate(${g}deg)"><path d="M4 12h15M12 5l7 7-7 7"/></svg>`;
pantalla('saltos', '#9adf8a', 'Saltos', '<div class="rueda"><div class="rejilla" id="saLista"></div></div>', `<div class="niv" id="saPerra">${['mel', 'lana'].map(q => `<button data-q="${q}" aria-label="Jugar con ${q === 'mel' ? 'Mel' : 'Lana'}"><img alt="" src="${urlDib(dib(q))}"></button>`).join('')}</div><div class="niv"><button id="saModo" aria-label="Jugar con flechas">${FLECHAS}</button></div>`);
pantalla('salto', '#6fcbff', '', `<div class="zona" id="saZona"><canvas id="saC"></canvas><div id="saBot"><button data-d="-1" aria-label="Izquierda">${FLE(180)}</button><button data-d="1" aria-label="Derecha">${FLE(0)}</button><button data-d="0" aria-label="Saltar">${FLE(-90)}</button></div><img id="saDedo" alt="" src="${aUrl(HEAD(100, 100, 5) + p('M40 92 Q18 70 14 54 Q22 46 34 58 V16 Q42 6 50 16 V44 Q58 36 64 46 Q72 40 77 50 Q86 46 88 58 Q90 80 78 92 Z', '#ffd3b0') + '</g></svg>')}"></div>`, `<div class="barrita" id="saBar"><b></b></div><div id="saN"><img alt="" src="${urlCosa('hueso')}"><span>0</span></div>`);

let perra = leer('pin_perra', 'mel') === 'lana' ? 'lana' : 'mel', flechas = leer('pin_flechas', '0') === '1', SP = null, SA = null, animo = 0;
let hechos = new Set(leer('pin_saltos', '').split(',').filter(Boolean));
const otra = () => perra === 'mel' ? 'lana' : 'mel', nomP = q => q === 'mel' ? 'Mel' : 'Lana';

// Los dibujos se pasan una sola vez a lienzos, para que vaya fluido.
async function cargaSaltos() {
  const I = {}, pon = async (k, s, w, h, z = 2) => { const im = await cargaImg(aUrl(s)), c = lienzo(w * z, h * z); c.getContext('2d').drawImage(im, 0, 0, w * z, h * z); c.w = w; c.h = h; I[k] = c; };
  const cosa = (k, s, w = 100, h = 100, z = 1.5) => pon(k, HEAD(w, h, 4.5) + s + '</g></svg>', w, h, z), t = [];
  for (const q of ['mel', 'lana']) { for (let i = 0; i < 8; i++) { const f = i / 8 * 6.2832; t.push(pon(q + i, svgPerra(q, Math.sin(f) * 38, Math.sin(f * 2) * 9, Math.abs(Math.cos(f)) * 5), 180, 150)); } t.push(pon(q + 'q', svgPerra(q, 0), 180, 150), pon(q + 'r', svgPerra(q, 0, -22), 180, 150), pon(q + 's', svgPerra(q, -52, 24), 180, 150), pon(q + 'b', svgPerra(q, 24, -14), 180, 150)); }
  MUNDOS.forEach(m => { t.push(cosa('bi' + m.id, m.bicho)); m.deco.forEach(([w, h, s], i) => t.push(cosa(`de${i}${m.id}`, s, w, h))); });
  t.push(cosa('hueso', COSAS.hueso, 100, 100, 1), cosa('caja', cajaCon(PEGATINAS.regalo)), cosa('cajap', cajaCon(PEGATINAS.estrella)), cosa('vacia', CAJA.replace(AMAR, '#d9c9a8')), cosa('caseta', CASETA, 200, 200), cosa('cama', CAMA), cosa('corazon', PEGATINAS.corazon, 100, 100, 1), cosa('estrella', PEGATINAS.estrella, 100, 100, 1));
  await Promise.all(t); return I;
}
function verPerra() { document.querySelectorAll('#saPerra button').forEach(b => { b.classList.toggle('si', b.dataset.q === perra); b.setAttribute('aria-pressed', b.dataset.q === perra); }); $('#saModo').classList.toggle('si', flechas); $('#saModo').setAttribute('aria-pressed', flechas); }
$('#saPerra').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; perra = b.dataset.q; poner('pin_perra', perra); verPerra(); bien(); di(`¡Hola, soy ${nomP(perra)}!`); };
$('#saModo').onclick = () => { flechas = !flechas; poner('pin_flechas', flechas ? '1' : '0'); verPerra(); plop(); di(flechas ? 'Ahora la mueves tú, con las flechas.' : `Ahora ${nomP(perra)} corre sola.`); };
async function abreSaltos() {
  ir('saltos'); plop(); verPerra(); di('¡A saltar! Elige perrita y dónde quieres jugar.');
  const v = $('#saLista'); v.innerHTML = MUNDOS.map((m, i) => `<button class="carta mia mundo${hechos.has(m.id) ? ' hecha' : ''}" data-i="${i}" aria-label="Jugar en ${m.nombre}" style="background:${m.cielo[0]}"><img alt=""></button>`).join('');
  SP = SP || await cargaSaltos(); const ant = SA;
  MUNDOS.forEach((m, i) => { const c = lienzo(360, 360), n = creaNivel(m); n.x = 330; n.y = -150; n.aire = true; n.mini = true; pintaSalto(c.getContext('2d'), 360, 360, n); const im = v.querySelector(`[data-i="${i}"] img`); if (im) im.src = c.toDataURL('image/jpeg', .85); }); SA = ant;
}
$('#saLista').onclick = ev => { const b = ev.target.closest('.mundo'); if (b) empiezaSalto(+b.dataset.i); };

/* ---------- El camino ---------- */
function creaNivel(m) {
  let s = m.id.length * 77 + m.m.length; const al = (a, b) => { s = (s * 16807) % 2147483647; return a + (b - a) * (s / 2147483647); };
  const n = { m, x: 90, y: 0, vx: 0, vy: 0, aire: false, saltos: 0, t: 0, base: 0, paso: 0, huesos: [], cajas: [], plats: [], suelos: [], bichos: [], camas: [], deco: [], chispas: [], n: 0, vuela: 0, susto: 0, burbuja: null, fin: 0, camX: 0, camY: 0, dir: 1, mira: 1 };
  let x = -900, ini = -900; x = 420; const H_ = (hx, hy) => n.huesos.push({ x: hx, y: hy }), corta = w => { n.suelos.push([ini, x]); ini = x + w; };
  const deco = (a, b) => { for (let q = a + al(20, 120); q < b - 60; q += al(170, 380)) n.deco.push({ x: q, k: al(0, 1) < .55 ? 0 : 1, z: al(.85, 1.15) }); };
  deco(-600, 380); H_(300, -60); H_(360, -60);
  for (const c of m.m) {
    const x0 = x;
    if (c === 'l') { x += 340; for (let i = 0; i < 4; i++) H_(x0 + 90 + i * 55, -55); }
    if (c === 'a') { x += 400; for (let i = 0; i < 5; i++) H_(x0 + 90 + i * 55, -120 - Math.sin(i / 4 * Math.PI) * 95); }
    if (c === 'g') { x += 110; const w = 150; corta(w); for (let i = 0; i < 3; i++) H_(x + i * 75, -130 - (i === 1 ? 50 : 0)); x += w + 200; }
    if (c === 'G') { x += 110; corta(560); const mas = m.g ? 45 : 0; for (let i = 0; i < 2; i++) { n.plats.push({ x: x + 115 + mas + i * 220, y: -20, y0: -20, w: 150, mueve: 34, f: i * 2 }); H_(x + 165 + mas + i * 220, -100); H_(x + 215 + mas + i * 220, -100); } x += 560 + 200; }
    if (c === 'h') { x += 60; n.plats.push({ x: x + 170, y: -230, w: 230, monte: 1 }, { x, y: -115, w: 230, monte: 1 }); for (let i = 0; i < 3; i++) { H_(x + 50 + i * 50, -170); H_(x + 240 + i * 50, -285); } x += 520; }
    if (c === 't') { n.camas.push({ x: x + 130, t: 0 }); n.plats.push({ x: x + 250, y: -330, w: 420 }); for (let i = 0; i < 6; i++) H_(x + 290 + i * 60, -390); x += 800; }
    if (c === 'c') { x += 120; for (let i = 0; i < 2; i++) n.cajas.push({ x: x + i * 170, y: -190 }); x += 360; }
    if (c === 'p') { x += 140; n.cajas.push({ x, y: -165, p: 1 }); x += 260; }
    if (c === 'b') { x += 200; n.bichos.push({ x: x + 60, x0: x + 60, t: 0, v: -1 }); x += 300; }
    if (c !== 'g' && c !== 'G' && c !== 't') deco(x0, x);
  }
  n.meta = x + 260; x = n.meta + 1500; n.suelos.push([ini, x]); return n;
}

async function empiezaSalto(i) {
  ir('salto'); plop(); const v = vez, z = $('#saZona'); $('#saBot').className = flechas ? '' : 'no'; $('#saDedo').hidden = false; SP = SP || await cargaSaltos(); if (v !== vez) return;
  SA = creaNivel(MUNDOS[i]); SA.i = i; SA.espera = .5; SA.dir = flechas ? 0 : 1; SA.pulsa = false; mideSalto(); verHuesos(); $('#saBar b').style.width = 0; $('#salto').style.background = SA.m.cielo[0];
  di(flechas ? `¡Vamos, ${nomP(perra)}! ${nomP(otra())} te espera.` : `¡Toca la pantalla para saltar! ${nomP(otra())} te espera.`);
  let ant = performance.now(); cancelAnimationFrame(animo);
  const cada = t => { if (v !== vez) return; animo = requestAnimationFrame(cada); const c = $('#saC'); if (!SA.parado && !document.hidden) { let d = Math.min(.1, (t - ant) / 1000); for (; d > 0; d -= 1 / 60) mueveSalto(Math.min(d, 1 / 60)); melodia(); } ant = t; pintaSalto(c.getContext('2d'), c.width, c.height, SA); };
  animo = requestAnimationFrame(cada);
}
function mideSalto() { const z = $('#saZona'), c = $('#saC'), q = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1.6e6 / Math.max(1, z.clientWidth * z.clientHeight))); c.width = z.clientWidth * q; c.height = z.clientHeight * q; }
const verHuesos = () => $('#saN span').textContent = SA.n;

/* ---------- Moverse y saltar ---------- */
function saltaPerra() {
  const n = SA; if (!n || n.fin || n.burbuja) return; $('#saDedo').hidden = true; if (n.vuela > 0) return;
  if (n.espera > 0) n.espera = 0;
  if (n.y0ok > 0 || !n.aire) { n.saltos = 1; n.vy = -860 * (n.m.g ? .8 : 1); } else if (n.saltos < 2) { n.saltos = 2; n.vy = -740 * (n.m.g ? .8 : 1); chispasSalto(n.x, n.y, 'nube', 5); } else { n.ganas = .16; return; }
  n.aire = true; n.y0ok = 0; n.ganas = 0; nota(n.saltos === 1 ? 392 : 523, 0, .1, .1); nota(n.saltos === 1 ? 587 : 784, .05, .14, .1);
}
function chispasSalto(x, y, k, c) { if (SA.mini) return; for (let i = 0; i < c && SA.chispas.length < 60; i++) SA.chispas.push({ x, y, k, vx: azar(-170, 170), vy: azar(-330, -60), t: 0, d: azar(.5, .95), r: azar(7, 15) }); }
function cogeHueso(h) { h.fuera = true; SA.n++; verHuesos(); SA.racha = SA.t - (SA.tr || -9) < .9 ? Math.min(ESCALA.length - 1, SA.racha + 1) : 0; SA.tr = SA.t; nota(ESCALA[SA.racha] , 0, .22, .13); chispasSalto(h.x, h.y, 'estrella', 2); }
function mueveSalto(d) {
  const n = SA, m = n.m, g = m.g || 1; n.t += d;
  n.chispas = n.chispas.filter(c => (c.t += d) < c.d); for (const c of n.chispas) { c.x += c.vx * d; c.y += c.vy * d; c.vy += c.k === 'corazon' ? 0 : 500 * d; }
  for (const q of n.plats) if (q.mueve) { const y = q.y0 + Math.sin(n.t * 1.5 + q.f) * q.mueve; q.dy = y - q.y; q.y = y; }
  for (const b of n.bichos) { b.t += d; if (b.fuera) { b.x += 260 * d; b.vy += 1500 * d; b.y += b.vy * d; continue; } b.x += b.v * 28 * d; if (Math.abs(b.x - b.x0) > 60) b.v = b.x > b.x0 ? -1 : 1; }
  for (const c of n.camas) c.t = Math.max(0, c.t - d); for (const c of n.cajas) c.t = Math.max(0, (c.t || 0) - d);
  if (n.espera > 0) { n.espera -= d; camara(d); return; }
  if (n.burbuja) { const b = n.burbuja; b.t += d; const f = Math.min(1, b.t / 1.5), s = f * f * (3 - 2 * f); n.x = b.x0 + (b.x1 - b.x0) * s; n.y = b.y0 + (-130 - b.y0) * Math.sin(Math.min(1, f * 1.4) * Math.PI / 2); if (f >= 1) { n.burbuja = null; n.vy = 0; n.aire = true; n.saltos = 0; chispasSalto(n.x, n.y - 50, 'gota', 10); nota(988, 0, .1); } camara(d); return; }
  if (n.fin) { n.fin += d; n.y += n.vy * d; n.vy += 2000 * d; if (n.y >= 0) { n.y = 0; n.vy = -430; } n.aire = true; if (Math.random() < d * 7) chispasSalto(n.meta + azar(-60, 150), -110, 'corazon', 1); camara(d); return; }
  // correr
  const v = n.dir * (n.vuela > 0 ? 330 : 255); n.vx += (v - n.vx) * Math.min(1, d * 9); n.x = Math.max(30, n.x + n.vx * d); if (n.dir) n.mira = n.dir; n.paso += Math.abs(n.vx) * d;
  const ya = n.y;
  if (n.vuela > 0) { n.vuela -= d; n.vy += ((n.pulsa ? -330 : 190) - n.vy) * Math.min(1, d * 5); n.y = Math.min(-8, Math.max(-420, n.y + n.vy * d)); n.aire = true; n.saltos = 0; if (Math.random() < d * 16) chispasSalto(n.x - 40, n.y - 40, 'estrella', 1); if (n.vuela <= 0) nota(330, 0, .3); }
  else { n.vy = Math.min(900, n.vy + 2000 * g * d); if (n.pulsa && n.vy > 260) n.vy = 260; n.y += n.vy * d; }
  n.susto = Math.max(0, n.susto - d); n.ganas = Math.max(0, (n.ganas || 0) - d); n.y0ok = Math.max(0, (n.y0ok || 0) - d);
  // suelo, plataformas y cajas: solo se pisan cayendo desde arriba
  if (n.vy >= 0 && !(n.vuela > 0)) {
    let pisa = null; const pie = 20, baja = (y, dy = 0) => ya - dy <= y + 9 + Math.abs(dy) && n.y >= y - 1;
    if (n.suelos.some(([a, b]) => n.x > a - pie && n.x < b + pie) && ya <= 24 && n.y >= 0) pisa = 0;
    for (const q of n.plats) if (n.x > q.x - pie && n.x < q.x + q.w + pie && (baja(q.y, q.dy) || (n.sobre === q && Math.abs(n.y - q.y) < 30)) && (pisa === null || q.y < pisa)) { pisa = q.y; n.nueva = q; }
    if (pisa !== null) { if (n.aire && n.vy > 420) chispasSalto(n.x, pisa, 'nube', 3); n.y = pisa; n.vy = 0; n.aire = false; n.saltos = 0; n.y0ok = .11; n.sobre = pisa ? n.nueva : null; if (n.ganas > 0) saltaPerra(); }
    else { n.aire = true; n.sobre = null; }
  }
  for (const c of n.camas) if (Math.abs(n.x - c.x) < 48 && n.y > -44 && n.y <= 5 && n.vy >= 0 && !(n.vuela > 0)) { c.t = .4; n.vy = -1290 * (g < 1 ? .76 : 1); n.y = -45; n.aire = true; n.saltos = 1; n.ganas = 0; [330, 494, 740].forEach((f, i) => nota(f, i * .05, .16, .14)); chispasSalto(c.x, -40, 'estrella', 4); }
  for (const c of n.cajas) if (!c.fuera && Math.abs(n.x - c.x) < 62 && n.y > c.y - 6 && n.y - 96 < c.y + 64) {
    c.fuera = true; c.t = .3; if (n.vy < 0) n.vy = 40; chispasSalto(c.x, c.y, 'estrella', 8);
    if (c.p) { n.vuela = 6.5; n.vy = -330; di('¡Supercapa! ¡A volar!'); bien(); } else { for (let i = 0; i < 3; i++) n.huesos.push({ x: c.x + 40 + i * 50, y: c.y - 30, iman: 1 }); nota(659, 0, .12); nota(988, .08, .2); }
  }
  for (const h of n.huesos) { if (h.fuera) continue; const dx = n.x + 20 - h.x, dy = n.y - 50 - h.y, l = Math.hypot(dx, dy); if (l < 62) cogeHueso(h); else if ((h.iman && n.t > (h.t0 = h.t0 || n.t + .35)) || (n.vuela > 0 && l < 260)) { h.x += dx / l * 720 * d; h.y += dy / l * 720 * d; } }
  for (const b of n.bichos) if (!b.fuera && Math.abs(n.x - b.x) < 55 && n.y > -62 && !(n.vuela > 0)) {
    if (n.vy > 120) { b.fuera = true; b.y = 0; b.vy = -520; n.vy = -780 * (g < 1 ? .8 : 1); n.aire = true; n.saltos = 1; n.n += 2; verHuesos(); [784, 523, 988].forEach((f, i) => nota(f, i * .06, .14)); chispasSalto(b.x, -50, 'estrella', 8); }
    else if (!n.susto) { n.susto = 1.4; n.vy = -620 * (g < 1 ? .8 : 1); n.aire = true; n.saltos = 1; mal(); di('¡Uy!'); }
  }
  if (n.y > 230) { const s = n.suelos.find(([a]) => a > n.x - 30); n.burbuja = { t: 0, x0: n.x, y0: 200, x1: s[0] + 70 }; chispasSalto(n.x, 60, m.agua ? 'gota' : 'estrella', 12); [262, 330, 440].forEach((f, i) => nota(f, i * .1, .2)); if (n.t - (n.tb || -9) > 6) { n.tb = n.t; di(m.agua ? '¡Chof! ¡Una burbuja te ayuda!' : '¡Una burbuja te ayuda!'); } }
  if (n.x > n.meta - 95) llegaSalto(); camara(d); $('#saBar b').style.width = Math.min(100, n.x / n.meta * 100) + '%';
}
function camara(d) { const n = SA, sube = Math.min(0, n.y + (n.alto || 500) - 230); n.camY += (sube - n.camY) * Math.min(1, d * 5); n.camX = n.x; }
function llegaSalto() {
  const n = SA; n.fin = .01; n.x = n.meta - 95; n.vy = -430; n.y = Math.min(0, n.y); n.vuela = 0; n.mira = 1; hechos.add(n.m.id); poner('pin_saltos', [...hechos].join(',')); { const b = $(`#saLista [data-i="${n.i}"]`); if (b) b.classList.add('hecha'); } $('#saBar b').style.width = '100%';
  chispasSalto(n.meta, -110, 'corazon', 14); bien(); di(`¡Has encontrado a ${nomP(otra())}! ¡Y tienes ${n.n} huesos!`); const i = (n.i + 1) % MUNDOS.length; luego(() => gana(() => empiezaSalto(i)), 2800);
}
// Musiquilla suave de fondo, inventada para el juego
const TONADA = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 988, 784, 659, 587], BAJOS = [131, 175, 131, 196];
function melodia() { const n = SA; if (!son || n.fin || n.espera > 0) return; const q = Math.floor(n.t / .25); if (q === n.q) return; n.q = q; const v = n.m.astros ? .75 : 1; if (q % 4 !== 3) nota(TONADA[(q + (q >> 4) * 4) % 16] * v / 1, 0, .2, .028); if (q % 4 === 0) nota(BAJOS[(q >> 2) % 4] * v, 0, .5, .06); }

/* ---------- Dibujar ---------- */
function pintaSalto(x, w, h, n) {
  const m = n.m, k = Math.min(w / 620, h / 620), vw = w / k, vh = h / k, base = vh - Math.min(330, vh * .3); n.alto = base; const cx = n.camX || n.x, izq = cx - vw * (n.mini ? .42 : flechas ? .4 : .27), I = SP;
  const caja = (a, b, r_) => a + r_ > izq - 20 && a < izq + vw + 20;
  x.setTransform(k, 0, 0, k, 0, 0); const ci = x.createLinearGradient(0, 0, 0, base); ci.addColorStop(0, m.cielo[0]); ci.addColorStop(1, m.cielo[1]); x.fillStyle = ci; x.fillRect(0, 0, vw, vh); x.lineJoin = x.lineCap = 'round';
  const cy = n.camY || 0;
  if (m.astros) { x.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const px = ((i * 197.3 - izq * .06) % (vw + 40) + vw + 40) % (vw + 40), py = (i * 83.7) % (base * .8); x.globalAlpha = .45 + .5 * Math.abs(Math.sin(n.t * 1.3 + i)); x.beginPath(); x.arc(px, py, 1.5 + i % 3, 0, 7); x.fill(); } x.globalAlpha = 1; x.fillStyle = '#fff3c0'; x.beginPath(); x.arc(vw * .78, base * .22, 46, 0, 7); x.fill(); x.fillStyle = m.g ? '#f0c8ff' : '#f2dc98'; for (const [a, b, c] of [[-14, -8, 10], [16, 12, 13], [10, -20, 6]]) { x.beginPath(); x.arc(vw * .78 + a, base * .22 + b, c, 0, 7); x.fill(); } }
  else { x.fillStyle = '#ffe27a'; x.beginPath(); x.arc(vw * .8, base * .2, 44, 0, 7); x.fill(); }
  if (m.nube) { x.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 5; i++) { const s = 330, px = ((i * s - izq * .12 - n.t * 6) % (s * 5) + s * 5) % (s * 5) - 160, py = 60 + (i * 137) % (base * .42); for (const [a, b, c] of [[0, 0, 26], [32, -14, 32], [68, 0, 24], [34, 8, 28]]) { x.beginPath(); x.arc(px + a, py + b, c, 0, 7); x.fill(); } } }
  m.monte.forEach((c, i) => { const f = .22 + i * .2, s = 300 - i * 60, al = 175 - i * 60; x.fillStyle = c; x.beginPath(); x.moveTo(-10, vh); for (let a = Math.floor(izq * f / s) - 1; a * s - izq * f < vw + s; a++) { const px = a * s - izq * f, z = al * (.7 + .3 * Math.abs(Math.sin(a * 2.3))); x.lineTo(px, base - cy * .25 + 6); x.quadraticCurveTo(px + s / 2, base - cy * .25 - z * 2, px + s, base - cy * .25 + 6); } x.lineTo(vw + 10, vh); x.fill(); });
  x.setTransform(k, 0, 0, k, -izq * k, (base - cy) * k); const fondo = vh - base + 40 + Math.abs(cy);
  if (m.agua) { x.fillStyle = m.agua; x.beginPath(); x.moveTo(izq - 10, fondo); for (let a = izq - 10; a < izq + vw + 24; a += 14) x.lineTo(a, 58 + Math.sin(a / 26 + n.t * 2.4) * 6); x.lineTo(izq + vw + 24, fondo); x.fill(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 5; x.beginPath(); for (let a = izq - 10; a < izq + vw + 24; a += 14) x.lineTo(a, 62 + Math.sin(a / 26 + n.t * 2.4) * 6); x.stroke(); }
  const im = (q, px, py, z = 1) => x.drawImage(q, px, py, q.w * z, q.h * z), tabla = (px, py, w_, h_, r_) => { x.beginPath(); x.roundRect ? x.roundRect(px, py, w_, h_, r_) : x.rect(px, py, w_, h_); };
  x.strokeStyle = TINTA; x.lineWidth = 4.5;
  for (const q of n.plats) if (q.monte && caja(q.x, 0, q.w)) { x.fillStyle = m.monte[1]; tabla(q.x, q.y, q.w, -q.y + 20, 30); x.fill(); x.stroke(); x.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(q.x + 35 + i * 52, q.y + 60 + (i % 2) * 34, 9, 0, 7); x.fill(); } x.fillStyle = m.hierba; tabla(q.x - 6, q.y - 3, q.w + 12, 26, 13); x.fill(); x.stroke(); }
  for (const q of n.deco) { const s = I[`de${q.k}${m.id}`]; if (caja(q.x, 0, 230)) im(s, q.x, 5 - s.h * q.z, q.z); }
  if (caja(n.meta + 60, 0, 220)) im(I.caseta, n.meta + 60, -218, 1.12);
  for (const [a, b] of n.suelos) { if (!caja(a, 0, b - a)) continue; const a1 = Math.max(a, izq - 60), b1 = Math.min(b, izq + vw + 60), r1 = a1 === a ? 22 : 0, r2 = b1 === b ? 22 : 0; x.fillStyle = m.tierra; tabla(a1, 0, b1 - a1, fondo + 40, [r1, r2, 0, 0]); x.fill(); x.stroke(); x.fillStyle = 'rgba(43,33,64,.12)'; for (let i = Math.ceil(a1 / 95); i * 95 < b1 - 24; i++) if (i * 95 > a1 + 20) { x.beginPath(); x.ellipse(i * 95, 70 + (i * 53 % 4 + 4) % 4 * 38, 15, 10, 0, 0, 7); x.fill(); } x.fillStyle = m.hierba; tabla(a1 - (r1 ? 5 : 0), -3, b1 - a1 + (r1 ? 5 : 0) + (r2 ? 5 : 0), 30, [r1 ? 15 : 0, r2 ? 15 : 0, r2 ? 15 : 0, r1 ? 15 : 0]); x.fill(); x.stroke(); }
  for (const q of n.plats) if (!q.monte && caja(q.x, 0, q.w)) { x.fillStyle = m.tierra; tabla(q.x, q.y, q.w, 40, 18); x.fill(); x.stroke(); x.fillStyle = m.hierba; tabla(q.x - 5, q.y - 3, q.w + 10, 24, 12); x.fill(); x.stroke(); }
  for (const c of n.camas) if (caja(c.x - 50, 0, 100)) { const z = c.t > 0 ? 1 - Math.sin(c.t / .4 * 9) * .22 * (c.t / .4) : 1; x.save(); x.translate(c.x, 2); x.scale(1.1, .62 * z); im(I.cama, -50, -96); x.restore(); }
  for (const c of n.cajas) if (caja(c.x - 40, 0, 80)) im(I[c.fuera ? 'vacia' : c.p ? 'cajap' : 'caja'], c.x - 37, c.y - 4 - Math.sin((c.t || 0) / .3 * Math.PI) * 24 + (c.fuera ? 0 : Math.sin(n.t * 3 + c.x) * 4), .74);
  n.huesos.forEach((h_, i) => { if (!h_.fuera && caja(h_.x - 25, 0, 50)) im(I.hueso, h_.x - 25, h_.y - 25 + Math.sin(n.t * 4 + i) * 4, .5); });
  for (const b of n.bichos) if (caja(b.x - 50, 0, 100) && !(b.y > 500)) { x.save(); x.translate(b.x, (b.y || 0) - 34 - (m.id === 'noche' ? 8 + Math.sin(b.t * 4) * 7 : 0)); if (b.fuera) x.rotate(b.t * 9 % 6.28); x.scale(b.v > 0 || m.id === 'nieve' && b.v > 0 ? .8 : -.8, .8); im(I['bi' + m.id], -50, -48 + Math.abs(Math.sin(b.t * 6)) * 3); x.restore(); }
  if (caja(n.meta - 40, 0, 160)) { const s = n.fin ? Math.abs(Math.sin(n.fin * 6)) * 46 : 0; x.save(); x.translate(n.meta + 20, 6 - s); x.scale(-1, 1); im(I[otra() + (s > 8 ? 's' : Math.sin(n.t * 9) > 0 ? 'q' : 'r')], -90, -138); x.restore(); }
  // la perrita
  const s = n.burbuja || n.fin ? (n.fin && n.vy > 0 ? 'b' : 's') : n.vuela > 0 ? 's' : n.aire ? (n.vy < 60 ? 's' : 'b') : Math.abs(n.vx) > 30 ? Math.floor(n.paso / 24) % 8 : Math.sin(n.t * 9) > 0 ? 'q' : 'r';
  if (!n.aire || n.mini) {} else if (!n.burbuja && n.suelos.some(([a, b]) => n.x > a && n.x < b)) { x.fillStyle = 'rgba(43,33,64,.16)'; x.beginPath(); x.ellipse(n.x, 6, Math.max(14, 44 + n.y * .06), 7, 0, 0, 7); x.fill(); }
  x.save(); x.translate(n.x, n.y + 6); x.scale(n.mira, 1); if (n.vuela > 0 || n.mini && n.i) { x.rotate(-.12); } else if (n.aire && !n.burbuja && !n.fin) x.rotate(Math.max(-.22, Math.min(.2, n.vy / 3600)));
  if (n.vuela > 0) { const o = Math.sin(n.t * 14) * 9; x.fillStyle = ROJO; x.lineWidth = 4; x.beginPath(); x.moveTo(16, -78); x.quadraticCurveTo(-50, -128 + o, -138, -92 + o); x.quadraticCurveTo(-118, -66 + o, -132, -34 - o); x.quadraticCurveTo(-60, -34, 10, -40); x.closePath(); x.fill(); x.stroke(); if (n.vuela < 1.4 && Math.sin(n.t * 26) > 0) x.globalAlpha = .55; }
  if (n.susto > 0 && Math.sin(n.t * 26) > 0) x.globalAlpha = .55; im(I[perra + s], -90, -138); x.restore();
  if (n.burbuja) { x.beginPath(); x.arc(n.x + 8, n.y - 62, 92 + Math.sin(n.t * 9) * 3, 0, 7); x.fillStyle = 'rgba(200,240,255,.35)'; x.fill(); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 6; x.stroke(); x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.ellipse(n.x - 32, n.y - 108, 18, 9, -.7, 0, 7); x.fill(); }
  for (const c of n.chispas) { x.globalAlpha = 1 - c.t / c.d; if (c.k === 'estrella' || c.k === 'corazon') im(I[c.k], c.x - c.r * 1.5, c.y - c.r * 1.5, c.r * 3 / 100); else { x.fillStyle = c.k === 'gota' ? m.agua || '#8fd3ff' : '#fff'; x.beginPath(); x.arc(c.x, c.y, c.r, 0, 7); x.fill(); } } x.globalAlpha = 1;
  if (m.cae && !CALMA) { x.fillStyle = '#fff'; for (let i = 0; i < 34; i++) { const px = izq + ((i * 131.7 - izq * .5 + Math.sin(n.t + i) * 20) % vw + vw) % vw, py = (i * 97.3 + n.t * (50 + i % 5 * 14)) % vh - base + cy; x.beginPath(); x.arc(px, py, 3 + i % 4, 0, 7); x.fill(); } }
  x.setTransform(1, 0, 0, 1, 0, 0);
}

/* ---------- Dedos, flechas y teclado ---------- */
{ const z = $('#saZona'), dedos = new Map(), mira = () => { if (!SA) return; const v = [...dedos.values()]; SA.pulsa = v.includes(0); if (flechas) SA.dir = v.filter(q => q).pop() || 0; $('#saBot').querySelectorAll('button').forEach(b => b.classList.toggle('si', v.includes(+b.dataset.d))); };
  z.addEventListener('pointerdown', ev => { ev.preventDefault(); if (ev.button > 0 || !SA) return; audio(); const b = ev.target.closest('#saBot button'), d = b ? +b.dataset.d : 0; try { z.setPointerCapture(ev.pointerId); } catch (e) {} dedos.set(ev.pointerId, d); if (d) { SA.espera = 0; $('#saDedo').hidden = true; } mira(); if (!d) saltaPerra(); });
  // deslizar el dedo de una flecha a la otra sin levantarlo
  z.addEventListener('pointermove', ev => { if (!dedos.get(ev.pointerId)) return; const b = document.elementFromPoint(ev.clientX, ev.clientY), q = b && b.closest('#saBot button'); if (q && +q.dataset.d) { dedos.set(ev.pointerId, +q.dataset.d); mira(); } });
  for (const n of ['pointerup', 'pointercancel']) z.addEventListener(n, ev => { if (dedos.delete(ev.pointerId)) mira(); });
  z.addEventListener('touchmove', ev => ev.preventDefault(), { passive: false });
  const tecla = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 0, ' ': 0 };
  addEventListener('keydown', ev => { if (donde !== 'salto' || !(ev.key in tecla) || ev.repeat) return; ev.preventDefault(); dedos.set(ev.key, tecla[ev.key]); mira(); if (!tecla[ev.key]) saltaPerra(); }); addEventListener('keyup', ev => { if (dedos.delete(ev.key)) mira(); });
  document.addEventListener('visibilitychange', () => { dedos.clear(); mira(); }); addEventListener('resize', () => { if (donde === 'salto' && SA) mideSalto(); });
}
