'use strict';
// Los demás juegos de «Juego Sofía». Usa lo común de index.html: ir(), di(), nota(), plop(), avisa(), ESCALA, BRAVO…
const mezcla = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const una = l => l[Math.random() * l.length | 0];
// Hace algo dentro de un rato, solo si se sigue en la misma pantalla.
const luego = (fn, ms) => { const v = vez; setTimeout(() => { if (v === vez) fn(); }, ms); };
const dib = id => DIBUJOS.find(d => d.id === id);
const urlDib = d => d._u = d._u || aUrl(svgColor(d));
const bien = () => { [523, 659, 784, 1047].forEach((f, i) => nota(f, i * .09, .3)); };
const mal = () => { nota(262, 0, .18); nota(220, .12, .25); };
const bravo = () => BRAVO[vecesBravo++ % BRAVO.length];

/* ---------- Dibujitos y letras hechas a trazos ---------- */
const COSAS = {
  hueso: giro(p('M30 40 Q8 34 14 20 Q22 8 34 20 Q44 8 50 22 Q52 32 44 36 V64 Q54 68 50 80 Q42 92 34 80 Q22 92 14 80 Q8 66 30 60 Z', '#fff4dc'), 40, 40, 50),
  iglu: p('M8 82 Q8 20 50 20 Q92 20 92 82 Z', '#dff3ff') + p('M34 82 Q34 52 50 52 Q66 52 66 82 Z', '#4b7fd1') + p('M14 54 H34 M66 54 H86 M30 28 L34 54 M70 28 L66 54'),
  joya: p('M26 22 H74 L92 44 L50 90 L8 44 Z', '#6fe0ff') + p('M8 44 H92 M26 22 L36 44 L50 90 L64 44 L74 22'),
  kiwi: e(50, 50, 40, 36, '#9a6b3d') + e(50, 50, 31, 27, '#9bdc4a') + e(50, 50, 9, 8, '#f6ffe0'),
  queso: p('M8 62 L62 22 Q90 30 92 62 Z', AMAR) + p('M8 62 H92 V84 H8 Z', '#ffdf6b') + e(60, 48, 8, 6, '#e8a200') + e(34, 73, 6, 5, '#e8a200') + e(68, 74, 7, 5, '#e8a200'),
  tarta: r(14, 50, 72, 38, 8, ROSA) + p('M14 58 Q14 46 26 46 H74 Q86 46 86 58 Q80 70 72 60 Q62 74 52 60 Q42 74 32 60 Q22 70 14 58 Z', '#fff') + r(46, 24, 8, 22, 2, AZUL) + p('M50 6 Q60 16 50 24 Q40 16 50 6 Z', '#ff8a2b'),
  volcan: p('M36 34 Q28 12 44 18 Q50 2 58 18 Q74 12 64 34 Z', '#ff8a2b') + p('M34 34 H66 L92 88 H8 Z', '#8a5a3c') + p('M34 34 H66 L70 50 L60 46 L54 64 L46 46 L36 56 L30 44 Z', ROJO),
  xilofono: ['#ff3b4e', '#ff9a2b', '#ffd21f', '#3fce5a', '#2fb4ff'].map((c, i) => r(10 + i * 17, 16 + i * 5, 13, 68 - i * 10, 5, c)).join(''),
  yoyo: p('M50 42 V6') + e(50, 62, 32, 32, ROJO) + e(50, 62, 14, 14, AMAR),
  zanahoria: p('M50 30 Q26 6 34 4 Q46 8 50 26 Q50 2 58 4 Q66 8 52 30 Z', VERDE) + p('M34 36 Q50 22 66 36 Q66 62 50 96 Q34 62 34 36 Z', '#ff8a2b') + p('M38 48 H50 M60 58 H50'),
  lupa: p('M62 62 L90 90').replace('<path', '<path stroke-width="16"') + e(42, 42, 32, 32, '#c9f1ff') + p('M26 36 Q32 24 44 24'),
  pieza: p('M20 34 H38 C24 8 72 8 58 34 H78 V54 C104 40 104 88 78 74 V92 H20 V74 C40 86 40 42 20 54 Z', '#ff8a2b') + ojo(40, 54, 4.500) + ojo(58, 54, 4.500) + p('M42 66 Q49 74 56 66'),
};
const urlCosa = k => aUrl(HEAD(100, 100, 4.5) + (COSAS[k] || PEGATINAS[k]) + '</g></svg>');
const NOM_PEG = { estrella: 'la estrella', corazon: 'el corazón', copo: 'el copo de nieve', campana: 'la campana', baston: 'el bastón de caramelo', regalo: 'el regalo', acebo: 'el acebo', gorro: 'el gorro', ojos: 'los ojos', nariz: 'la bola roja', lazo: 'el lazo', corona: 'la corona', flor: 'la flor', sol: 'el sol', luna: 'la luna', globo: 'el globo' };
const NOM_TODAS = { ...NOM_PEG, ...NOM_NUEVAS };
const O_ = 'M50 10 C2 10 2 130 50 130 C98 130 98 10 50 10';
// Cada letra: sus trazos en el orden en que se escriben (cuadro de 100×140).
const TRAZOS = { A: ['M50 10 L12 130', 'M50 10 L88 130', 'M26 88 H74'], B: ['M20 10 V130', 'M20 10 H48 C90 10 90 66 48 66 H20', 'M20 66 H50 C98 66 98 130 50 130 H20'], C: ['M84 32 C70 0 14 0 14 70 C14 140 70 140 84 108'], D: ['M20 10 V130', 'M20 10 H42 C100 10 100 130 42 130 H20'], E: ['M20 10 V130', 'M20 10 H80', 'M20 70 H70', 'M20 130 H80'], F: ['M22 10 V130', 'M22 10 H82', 'M22 68 H70'], G: ['M84 32 C70 0 14 0 14 70 C14 140 84 140 84 82 H54'], H: ['M18 10 V130', 'M82 10 V130', 'M18 70 H82'], I: ['M50 10 V130'], J: ['M64 10 V92 C64 140 18 138 18 98'], K: ['M20 10 V130', 'M80 10 L22 76', 'M42 56 L84 130'], L: ['M22 10 V130 H80'], M: ['M14 130 V10 L50 84 L86 10 V130'], N: ['M18 130 V10 L82 130 V10'], 'Ñ': ['M18 130 V10 L82 130 V10', 'M30 -10 C40 -26 58 2 70 -14'], O: [O_], P: ['M20 10 V130', 'M20 10 H50 C92 10 92 74 50 74 H20'], Q: [O_, 'M58 96 L88 134'], R: ['M20 10 V130', 'M20 10 H50 C92 10 92 74 50 74 H20', 'M48 74 L84 130'], S: ['M80 30 C70 2 18 2 20 40 C22 74 82 62 82 100 C82 138 24 138 16 104'], T: ['M12 10 H88', 'M50 10 V130'], U: ['M18 10 V84 C18 144 82 144 82 84 V10'], V: ['M14 10 L50 130 L86 10'], W: ['M8 10 L30 130 L50 50 L70 130 L92 10'], X: ['M16 10 L84 130', 'M84 10 L16 130'], Y: ['M14 10 L50 68', 'M86 10 L50 68 V130'], Z: ['M16 10 H84 L16 130 H84'],
  0: ['M50 10 C10 10 10 130 50 130 C90 130 90 10 50 10'], 1: ['M26 36 L54 10 V130'], 2: ['M18 40 C18 0 82 0 82 42 C82 70 40 96 16 130 H86'], 3: ['M20 26 C34 0 80 4 78 38 C76 64 56 66 44 66 C60 66 86 70 84 100 C82 138 28 138 16 108'], 4: ['M62 10 L14 90 H88', 'M66 54 V130'], 5: ['M78 10 H28 L22 62 C40 44 84 50 84 90 C84 136 28 140 16 110'], 6: ['M74 14 C30 26 14 70 16 96 C18 140 84 140 84 94 C84 56 26 54 17 90'], 7: ['M14 10 H86 L38 130'], 8: ['M50 66 C8 60 12 10 50 10 C88 10 92 60 50 66 C4 74 6 130 50 130 C94 130 96 74 50 66'], 9: ['M82 44 C80 4 18 4 18 44 C18 84 76 84 82 44 C84 80 76 112 50 130'] };
const glifo = (c, color = TINTA, x = 0) => `<g stroke="${color}" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(${x} 0)">${TRAZOS[c].map(d => `<path d="${d}"/>`).join('')}</g>`;
const textoSvg = (t, color) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -34 ${String(t).length * 116 + 12} 182">${[...String(t)].map((c, i) => glifo(c, color, i * 116)).join('')}</svg>`;
const ABC = { A: ['a', 'árbol', 'arbol'], B: ['be', 'ballena', 'ballena'], C: ['ce', 'cohete', 'cohete'], D: ['de', 'dinosaurio', 'dino'], E: ['e', 'estrella', 'estrella'], F: ['efe', 'flor', 'flor'], G: ['ge', 'gatito', 'gato'], H: ['hache', 'hueso', 'hueso'], I: ['i', 'iglú', 'iglu'], J: ['jota', 'joya', 'joya'], K: ['ka', 'kiwi', 'kiwi'], L: ['ele', 'Lana', 'lana'], M: ['eme', 'Mel', 'mel'], N: ['ene', 'nieve', 'nieve'], 'Ñ': ['eñe', 'muñeco', 'nieve'], O: ['o', 'ojos', 'ojos'], P: ['pe', 'perrito', 'perro'], Q: ['cu', 'queso', 'queso'], R: ['erre', 'reno', 'reno'], S: ['ese', 'Santa Claus', 'santa'], T: ['te', 'tarta', 'tarta'], U: ['u', 'unicornio', 'unicornio'], V: ['uve', 'volcán', 'volcan'], W: ['uve doble', 'Wendy', 'estrella'], X: ['equis', 'xilófono', 'xilofono'], Y: ['i griega', 'yoyó', 'yoyo'], Z: ['zeta', 'zanahoria', 'zanahoria'] };
const urlAlgo = k => dib(k) ? urlDib(dib(k)) : urlCosa(k);
const NUM = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
const PLAN = ['#e8283c', '#ff8a2b', '#1f9e4f', '#2a62e8', '#8f4fd8', '#e0559a'];

/* ---------- Pantallas ---------- */
const CASA = $('#pCasa').innerHTML, ATRAS = '<svg class="i" viewBox="0 0 24 24" style="stroke-width:3.4"><path d="M14.500 5L7.500 12l7 7"/></svg>', VOZ = '<svg class="i" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500z" fill="#ffcb2e"/><path d="M16.500 9a4.500 4.500 0 010 6M19 6.500a8 8 0 010 11"/></svg>';
function pantalla(id, fondo, titulo, cuerpo, extra = '') {
  const s = document.createElement('section'); s.className = 'p j'; s.id = id; s.style.background = fondo;
  s.innerHTML = `<div class="barra"><button class="red vuelve" aria-label="${PADRE[id] ? 'Atrás' : 'Volver al inicio'}">${PADRE[id] ? ATRAS : CASA}</button><h2>${titulo}</h2>${extra}</div>${cuerpo}`;
  s.querySelector('.vuelve').onclick = aCasa; document.body.insertBefore(s, $('#puerta')); return s;
}
const niveles = (id, l) => `<div class="niv" id="${id}">${l.map((n, i) => `<button data-n="${i}" aria-label="${n}">${n}</button>`).join('')}</div>`;
function ponNiveles(id, clave, fn) {
  const c = $('#' + id); let n = Math.min(c.children.length - 1, +leer(clave, '0') || 0);
  const ver = () => [...c.children].forEach((b, i) => { b.classList.toggle('si', i === n); b.setAttribute('aria-pressed', i === n); });
  c.onclick = ev => { const b = ev.target.closest('button'); if (!b) return; n = +b.dataset.n; poner(clave, n); ver(); plop(); fn && fn(); };
  ver(); return () => n;
}
for (const b of ['#pCasa', '#fCasa', '#aCasa']) $(b).innerHTML = ATRAS;

/* ---------- Premios: un regalo al ganar, y a decorar el árbol ---------- */
const PREMIOS = [...TEMP.peg.filter(k => k !== 'ojos'), 'hueso', 'joya'];   // los de la temporada
const ARBOL = 'pin_arbol_' + TEMP.id + TEMP.ano;   // cada temporada, un árbol nuevo
let arbol = []; try { arbol = JSON.parse(leer(ARBOL, '[]')).filter(q => q && urlValida(q.k)); } catch (e) { arbol = []; }
function urlValida(k) { return PREMIOS.includes(k); }
const guardaArbol = () => poner(ARBOL, JSON.stringify(arbol));
const SITIOS = TEMP.copa ? [[30, 25], [50, 18], [70, 25], [22, 40], [40, 34], [60, 34], [78, 40], [32, 50], [50, 46], [68, 50], [22, 58], [42, 62], [60, 60], [76, 58], [50, 30], [35, 40], [65, 42], [55, 54], [28, 33], [72, 33]] : [[50, 27], [40, 36], [60, 37], [50, 45], [33, 53], [66, 54], [49, 57], [26, 72], [73, 73], [41, 69], [59, 70], [50, 78], [34, 77], [67, 80], [44, 32], [57, 47], [38, 45], [62, 62], [31, 63], [52, 66]];
let otraVez = null, doble = false;
const JUEGO_DE = { puzle: 'Puzles', parejas: 'Parejas', letra: 'Letras', contar: 'Contar', busca: 'Busca', piano: 'Piano', limpia: 'Limpia', salto: 'Saltos' };
const capa = document.createElement('div'); capa.id = 'premio'; capa.className = 'no';
capa.innerHTML = `<div class="caja"><h2 id="prTit"></h2><button id="prRegalo" aria-label="Abrir el regalo"><img alt="" src="${urlCosa('regalo')}"></button><p id="prTxt"></p><div class="fila no" id="prBot"><button class="red gr" id="prOtra" aria-label="Jugar otra vez"><svg class="i" viewBox="0 0 24 24" style="stroke-width:3"><path d="M19.500 12a7.500 7.500 0 11-2.400-5.500M17.500 2.500v4.500H13"/></svg></button><button class="red gr" id="prArbol" aria-label="Ver mi árbol"><img alt="" src="${aUrl(svgArbol(TEMP))}"></button><button class="red gr" id="prCasa" aria-label="Volver al inicio">${CASA}</button></div></div>`;
document.body.insertBefore(capa, $('#puerta'));
function confeti() {
  if (CALMA) return;
  for (let i = 0; i < 46; i++) { const s = document.createElement('i'); s.style.cssText = `left:${azar(0, 100)}%;background:${una(['#ff3b4e', '#ffcb2e', '#4fc6ff', '#8ddb3c', '#ff7fb8', '#fff'])};animation-duration:${azar(1.600, 3.200)}s;animation-delay:${azar(0, .7)}s`; capa.appendChild(s); setTimeout(() => s.remove(), 4200); }
}
function gana(repite) {
  if (PADRE[donde] === 'cloes') hechoCloe(donde); if (PADRE[donde] === 'animada') hechoAnima(donde);
  // El juego de la semana (el de la estrella roja) da dos regalos la primera vez.
  doble = JUEGO_DE[donde] === TEMP.juego && leer('pin_semana', '') !== String(TEMP.semana); if (doble) poner('pin_semana', TEMP.semana);
  otraVez = repite; const b = bravo(); $('#prTit').textContent = b; $('#prTxt').textContent = '¡Toca tu regalo!'; $('#prBot').classList.add('no');
  const g_ = $('#prRegalo'); g_.className = ''; g_.disabled = false; g_.querySelector('img').src = urlCosa('regalo');
  capa.classList.remove('no'); confeti(); bien(); di(b + ' ¡Tienes un regalo! ¡Ábrelo!');
}
$('#prRegalo').onclick = () => {
  const g_ = $('#prRegalo'); if (g_.disabled) return; g_.disabled = true;
  // primero salen los que aún no tiene
  const falta = PREMIOS.filter(k => !arbol.some(q => q.k === k)), k = una(falta.length ? falta : PREMIOS);
  if (arbol.length >= SITIOS.length) arbol.shift();
  const libre = SITIOS.find(([x, y]) => !arbol.some(q => Math.hypot(q.x - x, q.y - y) < 5)) || una(SITIOS);
  arbol.push({ k, x: libre[0], y: libre[1], n: 1 }); guardaArbol();
  g_.querySelector('img').src = urlCosa(k); g_.className = 'abierto'; confeti(); bien();
  if (doble) { doble = false; $('#prTxt').textContent = '¡Y otro más!'; di('¡Hala! ¡Y tienes otro más, por el juego de la semana!'); luego(() => { g_.querySelector('img').src = urlCosa('regalo'); g_.className = ''; g_.disabled = false; }, 1700); return; }
  $('#prTxt').textContent = '¡Para tu árbol!'; $('#prBot').classList.remove('no'); di('¡Hala! ¡Un premio para tu árbol!');
};
const cierraPremio = () => capa.classList.add('no');
$('#prOtra').onclick = () => { cierraPremio(); plop(); otraVez(); };
$('#prCasa').onclick = () => { cierraPremio(); if (PADRE[donde] === 'cloes') { if (CL.nueva) { CL.nueva = false; pintaCloes(); abreCarne(); } else abreCloes(true); } else if (PADRE[donde] === 'animada') { if (AR.nuevo) { AR.nuevo = null; abreArmario(); } else abreAnimada(true); } else if (PADRE[donde]) ir('inicio'); else aCasa(); };
$('#prArbol').onclick = () => { cierraPremio(); abreArbol(); };

pantalla('miarbol', `linear-gradient(${TEMP.noche[0]},${TEMP.noche[1]} 78%,${TEMP.suelo} 78.200%)`, 'Mi árbol', '<div class="zona" id="aZona"><div id="aHoja"></div></div>');
function abreArbol() {
  ir('miarbol'); plop(); di(arbol.length ? '¡Tu árbol! Mueve los adornos con el dedo.' : 'Juega y gana regalos para tu árbol.'); if (!arbol.length) avisa('¡Juega y gana adornos!');
  const z = $('#aZona'), h_ = $('#aHoja'), k = Math.min(z.clientWidth / W, z.clientHeight / H); h_.style.cssText = `width:${W * k}px;height:${H * k}px`;
  h_.innerHTML = `<img class="ar" alt="Mi árbol" src="${aUrl(svgArbol(TEMP))}">`;
  arbol.forEach(q => {
    const b = document.createElement('div'); b.className = 'ad' + (q.n ? ' nuevo' : ''); delete q.n; b.innerHTML = `<img alt="" src="${urlCosa(q.k)}">`; b.style.left = q.x + '%'; b.style.top = q.y + '%';
    b.onpointerdown = ev => { ev.preventDefault(); try { b.setPointerCapture(ev.pointerId); } catch (e) {} b.t = true; b.style.zIndex = ++encima; nota(una(ESCALA), 0, .4); };
    b.onpointermove = ev => { if (!b.t) return; const c = h_.getBoundingClientRect(); q.x = Math.max(4, Math.min(96, (ev.clientX - c.left) / c.width * 100)); q.y = Math.max(4, Math.min(96, (ev.clientY - c.top) / c.height * 100)); b.style.left = q.x + '%'; b.style.top = q.y + '%'; };
    b.onpointerup = b.onpointercancel = () => { if (b.t) { b.t = false; guardaArbol(); } }; h_.appendChild(b);
  });
  guardaArbol();
}

/* ---------- Puzles ---------- */
pantalla('puzles', '#ffb35c', 'Puzles', '<div class="rueda"><div class="rejilla" id="pzLista"></div></div>', niveles('pzNiv', [4, 6, 12]));
pantalla('puzle', '#ffe3bf', '', '<div class="zona" id="pzZona"></div>');
const nivPz = ponNiveles('pzNiv', 'pin_pz');
let urlsPz = [];
async function abrePuzles() {
  PADRE.puzle = 'puzles'; ir('puzles'); di('Puzles. Elige un dibujo.'); const c = $('#pzLista'); urlsPz.forEach(u => URL.revokeObjectURL(u)); urlsPz = [];
  c.innerHTML = TEMP.dibujos.filter(d => d.svg).map(d => `<button class="carta" data-id="${d.id}" aria-label="Puzle: ${d.nombre}" style="background:${d.fondo}"><img alt="" src="${urlDib(d)}"></button>`).join('');
  c.onclick = async ev => { const b = ev.target.closest('.carta'); if (b && b.dataset.id) { const d = dib(b.dataset.id); empiezaPuzle(await cuadroDe(d), d.nombre); } };
  // Sus propios dibujos, los primeros: el puzle se hace con lo que ella ha pintado.
  const v = vez; await guardando; const l = (await listaObras()).filter(o => dib(o.dib)).slice(0, 8); if (v !== vez) return;
  for (const o of l.reverse()) { const u = URL.createObjectURL(o.mini); urlsPz.push(u); const b = document.createElement('button'); b.className = 'carta mia'; b.setAttribute('aria-label', 'Puzle con mi dibujo'); b.innerHTML = `<img alt="" src="${u}">`; b.onclick = async e_ => { e_.stopPropagation(); empiezaPuzle(await cuadroDe(dib(o.dib), o), 'tu dibujo'); }; c.prepend(b); }
}
// Paisaje de fondo, para que cada pieza tenga algo distinto (con un color liso, las esquinas eran todas iguales).
function paisaje(color) {
  const c = lienzo(W, H), x = c.getContext('2d'), bola = (a, b, r_, col) => { x.fillStyle = col; x.beginPath(); x.arc(a, b, r_, 0, 7); x.fill(); };
  x.fillStyle = color; x.fillRect(0, 0, W, H);
  for (const [r_, a] of [[190, .25], [150, .4]]) bola(95, 95, r_, `rgba(255,255,255,${a})`);
  bola(95, 95, 105, '#ffd21f');
  for (const [a, b, k] of [[760, 120, 1], [70, 420, .7], [850, 480, .8]]) for (const [m, n, q] of [[-60, 10, 45], [0, -10, 62], [62, 12, 42]]) bola(a + m * k, b + n * k, q * k, '#fff');
  const monte = (y, q, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, H); x.lineTo(0, y); x.quadraticCurveTo(W * .3, y - q, W * .55, y); x.quadraticCurveTo(W * .8, y + q, W, y - q / 2); x.lineTo(W, H); x.fill(); };
  monte(800, 90, '#8fdc6a'); monte(930, -60, '#5fc25a');
  for (const [a, b, col] of [[60, 860, '#ff5fa8'], [130, 1020, '#ffd21f'], [270, 1060, '#b58bff'], [430, 1050, '#ff5b6b'], [620, 1060, '#ffd21f'], [760, 1010, '#ff5fa8'], [850, 880, '#ff8a2b'], [840, 1060, '#4fc6ff']]) { for (let k = 0; k < 5; k++) bola(a + 20 * Math.cos(k * 1.257), b + 20 * Math.sin(k * 1.257), 14, col); bola(a, b, 12, '#fff'); }
  return c;
}
async function cuadroDe(d, obra) {
  if (!obra) { const c = paisaje(d.fondo); c.getContext('2d').drawImage(await cargaImg(urlDib(d)), 0, 0, W, H); return c; }
  const c = lienzo(W, H), x = c.getContext('2d'); x.fillStyle = d.papel || '#fff'; x.fillRect(0, 0, W, H);
  const u = URL.createObjectURL(obra.img); x.drawImage(await cargaImg(u), 0, 0, W, H); URL.revokeObjectURL(u); x.globalCompositeOperation = 'multiply';
  if (d.svg) {   // lo que ella pinta se respeta: el paisaje solo va por fuera del dibujo
    x.drawImage(await cargaImg(aUrl(svgLineas(d))), 0, 0, W, H); await prepara(d);
    const p_ = paisaje('#cfeeff'), y = p_.getContext('2d'); y.globalCompositeOperation = 'destination-in'; y.drawImage(deBits(i => fuera.has(zona[i])), 0, 0); x.drawImage(p_, 0, 0);
  } else { const g = x.createLinearGradient(0, 0, W, H); ['#ffc2c2', '#ffe9a8', '#c8f2b8', '#b8e6ff', '#e0c8ff'].forEach((k, i) => g.addColorStop(i / 4, k)); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  return c;
}
// Las piezas esperan pequeñas y separadas en la bandeja; al cogerlas crecen y, si no van ahí, vuelven solas.
let encima = 10;   // árbol: lo último que se coge va encima (con z-index: mover el elemento soltaría el dedo)
let piezas = [], PZ = null, tPz = 0; const dedosPz = new Map();
function empiezaPuzle(cuadro_, nombre) {
  ir('puzle'); plop(); di('Lleva cada pieza a su sitio.');
  const [C, F] = [[2, 2], [2, 3], [3, 4]][nivPz()];
  PZ = { cuadro: cuadro_, nombre, C, F, hv: Array.from({ length: F }, () => Array.from({ length: C }, () => [una([1, -1]), una([1, -1])])), orden: mezcla([...Array(C * F).keys()]), bien: new Set(), fallos: {} };
  montaPuzle();
}
function montaPuzle() {
  const { C, F, hv, orden, cuadro } = PZ, n = C * F, z = $('#pzZona'), zw = z.clientWidth, zh = z.clientHeight, ancho = zw > zh; z.textContent = ''; z.classList.remove('hecho'); dedosPz.clear();
  PZ.zw = zw; PZ.zh = zh;
  const bw = ancho ? Math.min(zw * .5, (zh - 16) * W / H) : Math.min(zw - 24, zh * .6 * W / H), bh = bw * H / W, bx = ancho ? 14 : (zw - bw) / 2, by = ancho ? (zh - bh) / 2 : 6;
  const w = bw / C, h = bh / F, t = Math.min(w, h) * .2, m = t * 1.250, Q = Math.min(2, devicePixelRatio || 1), pw = w + 2 * m, ph = h + 2 * m;
  const mesa = document.createElement('div'); mesa.className = 'tablero'; mesa.style.cssText = `left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px`;
  const sombra = lienzo(W, H); sombra.getContext('2d').drawImage(cuadro, 0, 0); mesa.appendChild(sombra); z.appendChild(mesa);
  const huecos = lienzo(bw * Q, bh * Q), hx = huecos.getContext('2d'); huecos.className = 'huecos'; hx.scale(Q, Q); hx.lineWidth = 2; hx.setLineDash([6, 6]); hx.strokeStyle = 'rgba(43,33,64,.4)'; mesa.appendChild(huecos);
  // Bandeja: el reparto en columnas que deja las piezas más grandes sin que se toquen
  const tx = ancho ? bx + bw + 14 : 8, ty = ancho ? 6 : by + bh + 12, tw = zw - tx - 8, th = zh - ty - 8; let k = 0, col = 1;
  for (let c = 1; c <= n; c++) { const q = Math.min(1, tw / c / pw, th / Math.ceil(n / c) / ph); if (q > k) { k = q; col = c; } }
  const filas = Math.ceil(n / col);
  piezas = [];
  for (let f = 0; f < F; f++) for (let c = 0; c < C; c++) {
    const id = f * C + c, q = lienzo(pw * Q, ph * Q), x = q.getContext('2d'), P2 = new Path2D(); P2.moveTo(0, 0);
    const lado = (x0, y0, x1, y1, s) => { const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, P = (a, b) => [x0 + ux * a * L + uy * b, y0 + uy * a * L - ux * b]; if (s) { P2.lineTo(...P(.4, 0)); P2.bezierCurveTo(...P(.2, s * t * 1.5), ...P(.8, s * t * 1.5), ...P(.6, 0)); } P2.lineTo(x1, y1); };
    lado(0, 0, w, 0, f ? -hv[f - 1][c][1] : 0); lado(w, 0, w, h, c < C - 1 ? hv[f][c][0] : 0); lado(w, h, 0, h, f < F - 1 ? hv[f][c][1] : 0); lado(0, h, 0, 0, c ? -hv[f][c - 1][0] : 0); P2.closePath();
    hx.save(); hx.translate(c * w, f * h); hx.stroke(P2); hx.restore();
    x.scale(Q, Q); x.translate(m, m); x.save(); x.clip(P2); x.drawImage(cuadro, -c * w, -f * h, bw, bh); x.restore(); x.lineWidth = 2; x.strokeStyle = 'rgba(43,33,64,.65)'; x.lineJoin = 'round'; x.stroke(P2);
    q.className = 'pieza'; q.style.width = pw + 'px'; q.style.height = ph + 'px';
    const i = orden[id], fila = i / col | 0, enFila = fila === filas - 1 ? n - col * fila : col;
    // x, y: centro de la pieza · sx, sy: su sitio · cx, cy: su hueco en la bandeja
    const o = { q, id, bien: PZ.bien.has(id), sx: bx + (c + .5) * w, sy: by + (f + .5) * h, cx: tx + (i % col + .5) * tw / enFila, cy: ty + (fila + .5) * th / filas, k: 1, w, h };
    o.pon = () => { q.style.transform = `translate(${o.x - pw / 2}px,${o.y - ph / 2}px) scale(${o.k})`; };
    o.espera = () => { o.x = o.cx; o.y = o.cy; o.k = k; o.pon(); };
    if (o.bien) { o.x = o.sx; o.y = o.sy; o.pon(); q.classList.add('puesta'); } else o.espera();
    piezas.push(o); z.appendChild(q);
  }
  PZ.radio = Math.max(44, Math.hypot(pw, ph) * k * .6); PZ.k = k;
}
{ const z = $('#pzZona');
  z.onpointerdown = ev => {
    if (!PZ || ev.button > 0) return; ev.preventDefault(); const b = z.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top;
    const usadas = [...dedosPz.values()].map(d => d.o); let o = null, dist = PZ.radio;   // la pieza más cercana al dedo
    for (const q of piezas) { const e_ = Math.hypot(q.x - x, q.y - y); if (!q.bien && !usadas.includes(q) && e_ < dist) { dist = e_; o = q; } }
    if (!o) return;
    try { z.setPointerCapture(ev.pointerId); } catch (e) {}
    dedosPz.set(ev.pointerId, { o, dx: (o.x - x) / o.k, dy: (o.y - y) / o.k }); o.q.classList.add('coge'); mueve(ev); nota(660, 0, .12);
  };
  const mueve = ev => { const d = dedosPz.get(ev.pointerId); if (!d) return; const b = z.getBoundingClientRect(), o = d.o; o.k = 1; o.x = Math.max(0, Math.min(PZ.zw, ev.clientX - b.left + d.dx)); o.y = Math.max(0, Math.min(PZ.zh, ev.clientY - b.top + d.dy)); o.pon(); };
  z.onpointermove = mueve;
  z.onpointerup = z.onpointercancel = ev => {
    const d = dedosPz.get(ev.pointerId); if (!d) return; dedosPz.delete(ev.pointerId); const o = d.o; o.q.classList.remove('coge');
    if (ev.type === 'pointerup' && Math.hypot(o.x - o.sx, o.y - o.sy) < Math.min(o.w, o.h) * .5) {
      o.x = o.sx; o.y = o.sy; o.bien = true; PZ.bien.add(o.id); o.pon(); o.q.classList.add('puesta'); nota(784, 0, .2); nota(1047, .08, .3); z.querySelectorAll('.pista').forEach(p_ => p_.remove());
      if (piezas.every(q => q.bien)) { z.classList.add('hecho'); const { cuadro, nombre } = PZ; luego(() => gana(() => empiezaPuzle(cuadro, nombre)), 900); }
      return;
    }
    const lejos = Math.hypot(o.x - o.cx, o.y - o.cy) > 60; o.espera(); if (!lejos) return;
    nota(330, 0, .15, .1);
    if ((PZ.fallos[o.id] = (PZ.fallos[o.id] || 0) + 1) >= 2) {   // a la segunda, una pista: brilla su sitio
      z.querySelectorAll('.pista').forEach(p_ => p_.remove()); const p_ = document.createElement('div'); p_.className = 'pista'; p_.style.cssText = `left:${o.sx - o.w / 2}px;top:${o.sy - o.h / 2}px;width:${o.w}px;height:${o.h}px`; z.appendChild(p_); di('Mira dónde brilla.');
    }
  };
  // Al girar el móvil se vuelve a colocar todo, sin perder lo que ya está puesto.
  const recoloca = () => { clearTimeout(tPz); tPz = setTimeout(() => { if (donde !== 'puzle' || !PZ) return; if (dedosPz.size) return recoloca(); if (z.clientWidth !== PZ.zw || z.clientHeight !== PZ.zh) { const fin = piezas.every(q => q.bien); montaPuzle(); if (fin) z.classList.add('hecho'); } }, 200); };
  addEventListener('resize', recoloca);
}

/* ---------- Parejas ---------- */
pantalla('parejas', '#ff9ec7', 'Parejas', '<div class="zona" id="paZona"></div>', niveles('paNiv', [3, 6, 10]));
const nivPa = ponNiveles('paNiv', 'pin_pa', () => empiezaParejas());
function empiezaParejas() {
  vez++; const z = $('#paZona'), n = [3, 6, 10][nivPa()], ap = z.clientWidth > z.clientHeight, C = ap ? [3, 4, 5][nivPa()] : [2, 3, 4][nivPa()], F = n * 2 / C;
  const l = mezcla(TEMP.dibujos.filter(d => d.svg && d.id !== 'mel-lana')).slice(0, n), lado = Math.min((z.clientWidth - 16) / C, (z.clientHeight - 16) / F / 1.150) - 8;
  let abiertas = [], quedan = n, listo = false; z.innerHTML = `<div class="cartas" style="grid-template-columns:repeat(${C},${lado}px)"></div>`; const g_ = z.firstChild;
  mezcla([...l, ...l]).forEach(d => {
    const b = document.createElement('button'); b.className = 'vuelta ab'; b.dataset.id = d.id; b.style.height = lado * 1.150 + 'px'; b.setAttribute('aria-label', 'Carta');
    b.innerHTML = `<span class="ca" style="background:${d.fondo}"><img alt="" src="${urlDib(d)}"></span><span class="cb"><img alt="" src="${urlCosa('estrella')}"></span>`;
    b.onclick = () => {
      if (!listo || b.classList.contains('ab') || abiertas.length > 1) return; b.classList.add('ab'); abiertas.push(b); nota(700, 0, .12); di(d.nombre.replace(/^(el|la) /, ''));
      if (abiertas.length < 2) return; const [u, v] = abiertas;
      if (u.dataset.id === v.dataset.id) { luego(() => { u.classList.add('ok'); v.classList.add('ok'); nota(784, 0, .2); nota(1047, .1, .35); abiertas = []; if (!--quedan) luego(() => gana(empiezaParejas), 800); }, 350); }
      else luego(() => { u.classList.remove('ab'); v.classList.remove('ab'); abiertas = []; }, 1150);
    };
    g_.appendChild(b);
  });
  luego(() => { g_.querySelectorAll('.vuelta').forEach(b => b.classList.remove('ab')); listo = true; }, [2200, 2800, 3200][nivPa()]);   // primero se enseñan un momento
}
const abreParejas = () => { ir('parejas'); plop(); di('Busca las parejas. ¡Fíjate bien!'); empiezaParejas(); };

/* ---------- Letras y números: repasar con el dedo ---------- */
pantalla('letras', '#8fd3ff', 'Letras', `<div class="abc"><button class="nombre" id="lNombre" aria-label="Escribir Sofía">${textoSvg('SOFIA', '#fff')}</button><div class="teclas" id="lTeclas">${[...Object.keys(ABC), ...'0123456789'].map((c, i) => `<button data-l="${c}" aria-label="${c}" style="background:${PLAN[i % 6]}">${textoSvg(c, '#fff')}</button>`).join('')}</div></div>`);
pantalla('letra', '#dff1ff', '', '<div class="zona" id="leZona"><div id="lePal"></div><svg id="leSvg" viewBox="-14 -36 128 184"></svg><div id="leImg"></div></div>', `<button class="red" id="leVoz" aria-label="Repetir">${VOZ}</button>`);
const LE = { cola: [], i: 0, nombre: false };
const nomLetra = c => /\d/.test(c) ? 'El ' + NUM[c] : 'La ' + ABC[c][0];
function abreLetra(cola, i, nombre) { if (donde !== 'letra') ir('letra'); else vez++; Object.assign(LE, { cola, i, nombre }); pintaLetra(); }
function pintaLetra() {
  const c = LE.cola[LE.i], s = $('#leSvg'), col = PLAN[LE.i % 6], z = $('#leZona');
  $('#lePal').innerHTML = LE.nombre ? LE.cola.map((q, k) => `<span class="${k < LE.i ? 'ya' : k === LE.i ? 'es' : ''}">${textoSvg(q, k < LE.i ? PLAN[k % 6] : k === LE.i ? TINTA : '#b5cfe2')}</span>`).join('') : '';
  const alto = Math.min(z.clientHeight - (LE.nombre ? 200 : 150), (z.clientWidth - 24) * 184 / 128); s.style.height = alto + 'px'; s.style.width = alto * 128 / 184 + 'px'; $('#leImg').innerHTML = '';
  s.innerHTML = TRAZOS[c].map(d => `<path d="${d}" class="cam"/>`).join('') + TRAZOS[c].map(d => `<path d="${d}" class="pun"/>`).join('') + TRAZOS[c].map(d => `<path d="${d}" class="hec" stroke="${col}"/>`).join('') + '<circle class="fan" r="7"/><circle class="gui" r="11"/>';
  const hechos = [...s.querySelectorAll('.hec')], gui = s.querySelector('.gui'), fan = s.querySelector('.fan');
  hechos.forEach(q => { q.style.strokeDasharray = '0 9999'; });
  let k = 0, i = 0, pts = [], L = 0, dedo = null, fin = false; const mio = {}; LE.mio = mio;
  const carga = () => { L = hechos[k].getTotalLength(); const n = Math.ceil(L / 3); pts = Array.from({ length: n + 1 }, (_, j) => { const q = hechos[k].getPointAtLength(L * j / n); return [q.x, q.y]; }); i = 0; ve(); };
  const ve = () => { gui.setAttribute('cx', pts[i][0]); gui.setAttribute('cy', pts[i][1]); if (i) hechos[k].style.strokeDasharray = `${L * i / (pts.length - 1)} 9999`; };
  const pasa = (x, y) => {
    if (fin) return; let j = -1; for (let q = i; q <= Math.min(pts.length - 1, i + 10); q++) if (Math.hypot(pts[q][0] - x, pts[q][1] - y) < 17) j = q;
    if (j <= i) return; if ((j / 9 | 0) !== (i / 9 | 0)) nota(ESCALA[Math.min(9, j / 9 | 0)], 0, .12, .07); i = j;
    if (i >= pts.length - 3) { hechos[k].style.strokeDasharray = 'none'; plop(); if (++k < hechos.length) { carga(); dedo = null; } else acaba(); } else ve();
  };
  const pos = ev => { const r_ = s.getBoundingClientRect(); return [(ev.clientX - r_.left) / r_.width * 128 - 14, (ev.clientY - r_.top) / r_.height * 184 - 36]; };
  s.onpointerdown = ev => { ev.preventDefault(); audio(); try { s.setPointerCapture(ev.pointerId); } catch (e) {} dedo = pos(ev); pasa(...dedo); };
  s.onpointermove = ev => { if (!dedo) return; const [x, y] = pos(ev), n = Math.ceil(Math.hypot(x - dedo[0], y - dedo[1]) / 6), [a, b] = dedo; for (let q = 1; q <= n && dedo; q++) pasa(a + (x - a) * q / n, b + (y - b) * q / n); if (dedo) dedo = [x, y]; };
  s.onpointerup = s.onpointercancel = () => { dedo = null; };
  function acaba() {
    fin = true; gui.remove(); fan.remove(); s.classList.add('salta'); setTimeout(() => s.classList.remove('salta'), 700); bien();
    const w = ABC[c]; if (w) { $('#leImg').innerHTML = `<img alt="" src="${urlAlgo(c === 'W' ? 'estrella' : w[2])}">`; di(nomLetra(c) + (c === 'W' ? '. ¡Muy difícil, campeona!' : ', de ' + w[1])); } else { const n = +c; $('#leImg').innerHTML = `<img alt="" src="${urlCosa('estrella')}">`.repeat(n); di(nomLetra(c)); }
    if (LE.i < LE.cola.length - 1) luego(() => abreLetra(LE.cola, LE.i + 1, LE.nombre), 2300);
    else luego(() => { if (LE.nombre) { $('#lePal').innerHTML = LE.cola.map((q, n) => `<span class="ya">${textoSvg(q, PLAN[n % 6])}</span>`).join(''); di('¡Has escrito Sofía!'); } luego(() => gana(() => abreLetra(LE.cola, 0, LE.nombre)), LE.nombre ? 1700 : 0); }, 2000);
  }
  carga(); LE.di = () => di((LE.nombre && !LE.i ? '¡Vamos a escribir Sofía! ' : '') + nomLetra(c) + '. Sigue el camino con el dedo.'); LE.di();
  // Una bolita va enseñando por dónde hay que ir.
  let t = 0; (function guia(a) { if (LE.mio !== mio || fin || donde !== 'letra') return; t = (a / 1700) % 1.300; const q = pts[Math.min(pts.length - 1, i + ((pts.length - 1 - i) * Math.min(1, t) | 0))]; fan.setAttribute('cx', q[0]); fan.setAttribute('cy', q[1]); fan.style.opacity = dedo || t > 1.050 ? 0 : .85; requestAnimationFrame(guia); })(performance.now());
}
const abreLetras = () => { ir('letras'); plop(); di('Letras y números. ¡Toca tu nombre!'); };
$('#lNombre').onclick = () => { plop(); abreLetra([...'SOFIA'], 0, true); };
$('#lTeclas').onclick = ev => { const b = ev.target.closest('button'); if (b) { plop(); abreLetra([b.dataset.l], 0, false); } };
$('#leVoz').onclick = () => LE.di && LE.di();

/* ---------- Contar huesos con Mel y Lana ---------- */
const puntos = id => `<div class="pts" id="${id}"></div>`, verPuntos = (id, i, n) => { $('#' + id).innerHTML = Array.from({ length: n }, (_, k) => `<b class="${k < i ? 'si' : ''}"></b>`).join(''); };
pantalla('contar', '#b9e88a', '', '<div class="zona" id="coZona"><div id="coNum"></div><div id="coPerra"></div><div id="coCosas"></div><div id="coOps"></div></div>', puntos('coPts') + `<button class="red" id="coVoz" aria-label="Repetir">${VOZ}</button>`);
const CO = { r: 0 };
function abreContar() { ir('contar'); plop(); CO.r = 0; CO.antes = ''; ronda(); }
function ronda() {
  const tope = Math.min(10, 4 + (+leer('pin_co', '0') || 0)), par = CO.r % 2, n = 1 + (Math.random() * Math.min(tope, 3 + CO.r * 2) | 0), id = CO.r % 4 < 2 ? 'mel' : 'lana', nom = id === 'mel' ? 'Mel' : 'Lana';
  verPuntos('coPts', CO.r, 5); $('#coPerra').innerHTML = `<img alt="${nom}" src="${urlDib(dib(id))}">`; const cosas = $('#coCosas'), ops = $('#coOps'); cosas.innerHTML = ops.innerHTML = ''; CO.n = n;
  const sigue = () => { bien(); $('#coPerra').classList.add('salta'); luego(() => { $('#coPerra').classList.remove('salta'); if (++CO.r >= 5) { poner('pin_co', Math.min(6, (+leer('pin_co', '0') || 0) + 1)); verPuntos('coPts', 5, 5); gana(abreContar); } else { CO.antes = '¡Muy bien! '; ronda(); } }, 1900); };
  const hueso = () => `<img alt="" src="${urlCosa('hueso')}">`; let dados = 0;
  if (!par) {
    $('#coNum').innerHTML = textoSvg(n, '#e8283c'); CO.di = () => di(`Dale ${n === 1 ? 'un hueso' : NUM[n] + ' huesos'} a ${nom}.`);
    for (let i = 0; i < Math.min(12, n + 2 + (Math.random() * 2 | 0)); i++) {
      const b = document.createElement('button'); b.setAttribute('aria-label', 'Hueso'); b.innerHTML = hueso();
      b.onclick = () => { if (dados >= n || b.disabled) return; b.disabled = true; dados++; const a = b.getBoundingClientRect(), c = $('#coPerra').getBoundingClientRect(); b.style.transform = `translate(${c.left + c.width / 2 - a.left - a.width / 2}px,${c.top + c.height * .5 - a.top - a.height / 2}px) scale(.4)`; b.style.opacity = 0; nota(ESCALA[dados - 1], 0, .35); $('#coNum').innerHTML = textoSvg(dados, dados === n ? '#1f9e4f' : '#e8283c'); if (dados === n) { di(`¡${NUM[n]}! ¡Guau, guau! ¡Gracias, ${NOMBRE}!`); sigue(); } else di(NUM[dados]); };
      cosas.appendChild(b);
    }
  } else {
    $('#coNum').innerHTML = '<svg viewBox="-14 -34 128 182"><path d="M20 42 C18 0 84 0 82 42 C80 68 50 66 50 92 M50 124 V126" fill="none" stroke="#e8283c" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/></svg>'; CO.di = () => di(`¿Cuántos huesos tiene ${nom}?`);
    for (let i = 0; i < n; i++) { const b = document.createElement('button'); b.setAttribute('aria-label', 'Hueso'); b.innerHTML = hueso(); b.onclick = () => { if (b.classList.contains('con')) return; b.classList.add('con'); dados++; nota(ESCALA[dados - 1], 0, .3); di(NUM[dados]); }; cosas.appendChild(b); }
    const l = new Set([n]); while (l.size < 3) l.add(Math.max(1, n + una([-2, -1, 1, 2, 3])));
    [...l].sort((a, b) => a - b).forEach((v, i) => { const b = document.createElement('button'); b.dataset.v = v; b.setAttribute('aria-label', v); b.style.background = PLAN[i + 2]; b.innerHTML = textoSvg(v, '#fff'); b.onclick = () => { if (ops.dataset.f) return; if (v === n) { ops.dataset.f = 1; b.classList.add('ok'); di(`¡Sí! ¡Hay ${n === 1 ? 'uno' : NUM[n]}!`); sigue(); } else { mal(); b.classList.add('no-es'); di(`Ese es el ${NUM[v] || v}. Cuéntalos otra vez.`); } }; ops.appendChild(b); }); delete ops.dataset.f;
  }
  const f = CO.di, a = CO.antes; CO.antes = ''; a ? luego(f, 300) : f();
}
$('#coVoz').onclick = () => CO.di && CO.di();

/* ---------- ¿Dónde está?: colores, formas, letras, números, sombras… ---------- */
pantalla('busca', '#c5a3ff', '', '<div class="zona" id="buZona"><p id="buTxt"></p><div id="buGran"></div><div id="buOps"></div></div>', puntos('buPts') + `<button class="red" id="buVoz" aria-label="Repetir">${VOZ}</button>`);
const FORMAS = { 'el círculo': e(50, 50, 40, 40, AZUL), 'el cuadrado': r(12, 12, 76, 76, 4, ROJO), 'el triángulo': p('M50 10 L92 86 H8 Z', AMAR), 'la estrella': estrella(50, 54, 46, '#ff8a2b'), 'el corazón': PEGATINAS.corazon, 'el rombo': p('M50 6 L88 50 L50 94 L12 50 Z', MORADO) };
const enImg = u => `<img alt="" src="${u}">`, BU = { r: 0, ult: '' };
const cosasBu = () => [...TEMP.dibujos.filter(d => d.svg && d.id !== 'mel-lana').map(d => ({ n: d.nombre, h: enImg(urlDib(d)) })), ...TEMP.peg.filter(k => NOM_TODAS[k] && !['ojos', 'nariz', 'acebo'].includes(k)).map(k => ({ n: NOM_TODAS[k], h: enImg(urlCosa(k)) }))];
const esEse = n => `${/^la /.test(n) ? 'Esa es' : /^los /.test(n) ? 'Esos son' : /^las /.test(n) ? 'Esas son' : 'Ese es'} ${n}.`;
const PREGUNTAS = {
  cosa: () => { const l = mezcla(cosasBu()).slice(0, 4); return { q: `¿Dónde está ${l[0].n}?`, l, es: x => esEse(x.n) }; },
  color: () => { const l = mezcla(COLORES.filter(c => c[1][0] === '#' && !/claro|piel/.test(c[0]))).slice(0, 4).map(c => ({ n: c[0], h: `<b class="man" style="background:${c[1]}"></b>` })); return { q: `Toca el color ${l[0].n}`, l, es: x => `Ese es el ${x.n}.` }; },
  forma: () => { const l = mezcla(Object.keys(FORMAS)).slice(0, 4).map(k => ({ n: k, h: enImg(aUrl(HEAD(100, 100, 4.5) + FORMAS[k] + '</g></svg>')) })); return { q: `¿Dónde está ${l[0].n}?`, l, es: x => esEse(x.n) }; },
  letra: () => { const l = mezcla(Object.keys(ABC).filter(c => !'ÑWX'.includes(c))).slice(0, 4).map((c, i) => ({ n: ABC[c][0], v: c, h: textoSvg(c, PLAN[i]) })); return { q: `¿Dónde está la letra ${l[0].v}?`, voz: `¿Dónde está la letra ${l[0].n}?`, l, es: x => `Esa es la ${x.n}.` }; },
  numero: () => { const l = mezcla([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4).map((c, i) => ({ n: NUM[c], v: c, h: textoSvg(c, PLAN[i]) })); return { q: `¿Dónde está el número ${l[0].v}?`, voz: `¿Dónde está el ${l[0].n}?`, l, es: x => `Ese es el ${x.n}.` }; },
  sombra: () => { const l = mezcla(TEMP.dibujos.filter(d => d.svg && !['mel-lana', 'mel', 'lana'].includes(d.id))).slice(0, 4).map(d => ({ n: d.nombre, h: enImg(urlDib(d)) })); return { q: '¿De quién es esta sombra?', gran: `<span class="som">${l[0].h}</span>`, l, es: x => esEse(x.n), si: x => `¡Era ${x.n}!` }; },
  inicial: () => { const l = mezcla('ABCDEFGIJLMOPQRTUVYZ').slice(0, 3).map(c => ({ n: ABC[c][1], c, h: enImg(urlAlgo(ABC[c][2])) })); return { q: `¿Cuál empieza por ${l[0].c}?`, voz: `¿Cuál empieza por la letra ${ABC[l[0].c][0]}?`, gran: textoSvg(l[0].c, '#fff'), l, es: x => `${x.n} empieza por ${ABC[x.c][0]}.`, si: x => `¡${x.n}!` }; },
  grande: () => { const d = una(TEMP.dibujos.filter(q => q.svg)), g_ = Math.random() < .5, t = g_ ? [100, 68, 42] : [42, 68, 100]; const l = t.map(k => ({ n: '', h: `<img alt="" src="${urlDib(d)}" style="width:${k}%;height:${k}%">` })); return { q: `¿Cuál es el más ${g_ ? 'grande' : 'pequeño'}?`, l, es: () => 'Ese no.' }; },
};
function abreBusca() { ir('busca'); plop(); BU.r = 0; BU.tipos = [...mezcla(['cosa', 'color', 'forma']), ...mezcla(['sombra', 'numero', 'letra', 'grande', 'inicial']).slice(0, 3)]; pregunta(''); }
function pregunta(antes_) {
  const P = PREGUNTAS[BU.tipos[BU.r]](), buena = P.l[0]; verPuntos('buPts', BU.r, 6); $('#buTxt').textContent = P.q; $('#buGran').innerHTML = P.gran || ''; BU.di = () => di(P.voz || P.q); di(antes_ + (P.voz || P.q));
  const c = $('#buOps'); c.innerHTML = ''; c.className = P.l.length === 3 ? 'tres' : ''; let fin = false;
  mezcla(P.l).forEach(x => { const b = document.createElement('button'); b.innerHTML = x.h; b.setAttribute('aria-label', x.v || x.n || 'Opción'); if (x === buena) b.dataset.ok = 1;
    b.onclick = () => { if (fin) return; if (x !== buena) { mal(); b.classList.add('no-es'); di(P.es(x) + ' ¡Prueba otra vez!'); return; }
      fin = true; b.classList.add('ok'); bien(); const f = P.si ? P.si(x) : '¡Sí!'; if (P.gran) $('#buGran').querySelector('.som')?.classList.add('luz');
      di(f); luego(() => { if (++BU.r >= 6) { verPuntos('buPts', 6, 6); gana(abreBusca); } else pregunta(''); }, 1500); }; c.appendChild(b); });
}
$('#buVoz').onclick = () => BU.di && BU.di();

/* ---------- Piano ---------- */
const TECLAS = [['C', 523.25, '#ff3b4e'], ['D', 587.33, '#ff8a2b'], ['E', 659.25, '#ffd21f'], ['F', 698.46, '#5fcf3f'], ['G', 784, '#23b7a5'], ['A', 880, '#2f9bff'], ['B', 987.77, '#7a5bff'], ['c', 1046.5, '#ff5bc0']];
// Melodías populares sin derechos, simplificadas a una octava.
const PIEZAS = { jingle: ['Navidad', 'arbol', 'EEEEEEEGCDEFFFFFEEEEDDEDGEEEEEEEGCDEFFFFFEEEGGFDC'], estrella: ['Estrellita', 'estrella', 'CCGGAAGFFEEDDCGGFFEEDGGFFEEDCCGGAAGFFEEDDC'], alegria: ['Alegría', 'sol', 'EEFGGFEDCCDEEDDEEFGGFEDCCDEDCC'] };
pantalla('piano', '#2a62d9', '', `<div class="zona" id="piZona"><div id="piPerras"><img alt="" src="${urlDib(dib('mel'))}"><img alt="" src="${urlDib(dib('lana'))}"></div><div id="piTeclas">${TECLAS.map(([n, , c], i) => `<button data-i="${i}" aria-label="Tecla ${i + 1}" style="background:${c};height:${100 - i * 5}%"><i></i></button>`).join('')}</div></div>`, `<button class="red" id="piSon" hidden aria-label="Poner el sonido"><svg class="i" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500z" fill="#ffcb2e"/><path d="M17 9.500l5 5M22 9.500l-5 5" style="stroke:#e8283c"/></svg></button><div class="niv can" id="piCan">${Object.entries(PIEZAS).map(([k, v]) => `<button data-k="${k}" aria-label="Canción: ${v[0]}"><img alt="" src="${urlAlgo(v[1])}"></button>`).join('')}</div>`);
$('#piSon').onclick = () => { $('#bSon').onclick(); $('#piSon').hidden = son; };
const PI = { k: null, i: 0, n: 0 };
const verTecla = () => [...$('#piTeclas').children].forEach((b, i) => b.classList.toggle('toca', !!PI.k && TECLAS[i][0] === PIEZAS[PI.k][2][PI.i]));
function abrePiano() { ir('piano'); $('#piSon').hidden = son; plop(); PI.k = null; verTecla(); verCan(); di('¡Toca el piano! O elige una canción y sigue la estrella.'); }
const verCan = () => [...$('#piCan').children].forEach(b => b.classList.toggle('si', b.dataset.k === PI.k));
$('#piCan').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; PI.k = PI.k === b.dataset.k ? null : b.dataset.k; PI.i = 0; plop(); verCan(); verTecla(); if (PI.k) di('Toca la tecla de la estrella.'); };
$('#piTeclas').addEventListener('pointerdown', ev => {
  const b = ev.target.closest('button'); if (!b) return; ev.preventDefault(); const i = +b.dataset.i; calla(); if (!son) { avisa('El sonido está quitado'); $('#piSon').classList.add('late'); } nota(TECLAS[i][1], 0, 1.1, .5);
  b.classList.add('pul'); setTimeout(() => b.classList.remove('pul'), 160); const q = $('#piPerras').children[PI.n++ % 2]; q.classList.remove('salta'); void q.offsetWidth; q.classList.add('salta');
  if (PI.k && TECLAS[i][0] === PIEZAS[PI.k][2][PI.i]) { if (++PI.i >= PIEZAS[PI.k][2].length) { const k = PI.k; PI.k = null; verCan(); luego(() => gana(() => { PI.k = k; PI.i = 0; verCan(); verTecla(); }), 900); } verTecla(); }
});

/* ---------- Portada ---------- */
const aSvgSaltos = () => HEAD(100, 100, 4) + r(4, 74, 52, 20, 9, '#5cc85a') + r(58, 52, 38, 18, 9, '#5cc85a') + `<g transform="translate(12 8) scale(.066)" stroke-width="48">${MEL}</g><g transform="translate(66 10) scale(.28)" stroke-width="14">${COSAS.hueso}</g>` + '</g></svg>';
const MENU = [
  ['Pintar', '#ffd94a', LIBRE.replace('viewBox="0 0 900 1100" width="900" height="1100"', 'viewBox="80 380 740 560"'), () => { ir('dibujos'); plop(); di('¿Qué quieres pintar?'); }], ['Puzles', '#8fd3ff', HEAD(100, 100, 4.5) + COSAS.pieza + '</g></svg>', () => { plop(); abrePuzles(); }],
  ['Cloe', '#7cc7e8', 'cloe/m-cloe.webp', () => abreCloes()], ['Cloe animada', '#ffb98a', HEAD(100, 100, 4) + '</g></svg>', () => abreAnimada()],   // su dibujo lo pone cloejuegos.js; los de Cocina, Peluquería y De viaje, viaje.js
  ['Mel y Lana', '#a9e6ff', HEAD(100, 100, 4) + '</g></svg>', () => abreML()],   // su gran baño; su dibujo, al final de melylana.js
  ['Cocina', '#ffd08a', HEAD(100, 100, 4) + '</g></svg>', () => abreCocina()], ['Peluquería', '#d5bcff', HEAD(100, 100, 4) + '</g></svg>', () => abrePelu()], ['De viaje', '#8fdcb5', HEAD(100, 100, 4) + '</g></svg>', () => abreViaje()],
  ['Parejas', '#ff9ec7', HEAD(100, 100, 3.5) + giro(r(12, 20, 40, 58, 7, '#fff') + `<g transform="translate(16 32) scale(.32)" stroke-width="11">${PEGATINAS.corazon}</g>`, -12, 32, 50) + giro(r(48, 22, 40, 58, 7, '#fff') + `<g transform="translate(52 34) scale(.32)" stroke-width="11">${PEGATINAS.corazon}</g>`, 12, 68, 50) + '</g></svg>', abreParejas],
  ['Letras', '#7be0b0', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -50 370 240">${glifo('A', '#e8283c')}${glifo('B', '#2a62e8', 116)}${glifo('C', '#ff8a2b', 232)}</svg>`, abreLetras],
  ['Contar', '#b9e88a', svgColor(dib('lana')), abreContar], ['Busca', '#c5a3ff', HEAD(100, 100, 5) + COSAS.lupa + `<g transform="translate(26 26) scale(.32)" stroke-width="12">${PEGATINAS.estrella}</g></g></svg>`, abreBusca],
  ['Piano', '#ffb35c', HEAD(100, 100, 4) + TECLAS.map((t, i) => r(6 + i * 11, 14 + i * 3.5, 11, 72 - i * 7, 3, t[2])).join('') + '</g></svg>', abrePiano], 
  ['Limpia', '#6fd6e0', HEAD(100, 100, 4.5) + r(10, 40, 80, 48, 16, AMAR) + e(30, 58, 7, 6, '#e8a200') + e(56, 74, 8, 6, '#e8a200') + e(73, 56, 6, 5, '#e8a200') + e(32, 30, 15, 15, '#ffffff') + e(56, 20, 17, 17, '#dff4ff') + e(76, 32, 11, 11, '#ffffff') + '</g></svg>', () => abreLimpia()],
  ['Saltos', '#9adf8a', aSvgSaltos(), () => abreSaltos()], ['Mi árbol', '#ff9fb2', svgArbol(TEMP), abreArbol],
];
$('#menu').innerHTML = MENU.map((m, i) => `<button class="carta jue${m[0] === TEMP.juego ? ' semana' : ''}" data-i="${i}" style="background:${m[1]}"><img alt="" src="${m[2][0] === '<' ? aUrl(m[2]) : m[2]}"><span>${m[0]}</span></button>`).join('');
$('#menu').onclick = ev => { const b = ev.target.closest('.jue'); if (b) { audio(); MENU[b.dataset.i][3](); } };
document.querySelectorAll('.j .zona').forEach(z => z.addEventListener('touchmove', ev => ev.preventDefault(), { passive: false }));
// Al girar el móvil, se recoloca el juego que lo necesita.
let tGiro; addEventListener('resize', () => { clearTimeout(tGiro); tGiro = setTimeout(() => { if (!capa.classList.contains('no')) return; if (donde === 'miarbol') abreArbol(); if (donde === 'letra') { vez++; pintaLetra(); } }, 250); });
