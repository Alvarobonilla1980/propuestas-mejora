'use strict';
// «Cloe animada»: Cloe en dibujos, que se mueve de verdad (un muñeco articulado dibujado en un <canvas>), y sus juegos.
// Medidas: el lado corto de la pantalla son unas 100 unidades y el (0, 0) está en el centro. AX.l, AX.r, AX.t y AX.b son los bordes.
const TAU = Math.PI * 2, sen = Math.sin, cose = Math.cos, mez = (a, b, k) => a + (b - a) * k, topa = (v, a, b) => Math.max(a, Math.min(b, v)), suave = k => { k = topa(k, 0, 1); return k * k * (3 - 2 * k); };
const TINTA_C = '#33233f', BLANCA = '#fffdf8';
const elip = (x, cx, cy, rx, ry = rx, r = 0) => { x.beginPath(); x.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), r, 0, TAU); };
const bola = (x, cx, cy, rx, ry, c, r = 0) => { elip(x, cx, cy, rx, ry, r); x.fillStyle = c; x.fill(); };
const hexa = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const tono = (a, b, k) => { const p = hexa(a), q = hexa(b); return '#' + p.map((v, i) => Math.round(mez(v, q[i], k)).toString(16).padStart(2, '0')).join(''); };
const sendas = {}, senda = d => sendas[d] || (sendas[d] = new Path2D(d));

/* ---------- Cloe ---------- */
// Cada movimiento da, según el segundo t, cómo están sus partes. pa: ángulo de las patas (delante, delante lejos, detrás, detrás lejos).
const MOV = {
  quieta: t => ({ pa: [0, .06, 0, -.06], y: sen(t * 3) * .25, cab: sen(t * 1.3) * .06, rabo: sen(t * 9) * .5 }),
  anda: t => { const a = sen(t * 9) * .5; return { pa: [a, -a, -a, a], y: -Math.abs(cose(t * 9)) * 1.1, cab: sen(t * 9) * .05, rabo: sen(t * 11) * .4, ore: sen(t * 9) * .15 }; },
  corre: t => { const f = t * 13, a = sen(f); return { pa: [a * 1.05, a * .85 + .25, -a * 1.05, -a * .85 - .25], y: -Math.abs(cose(f)) * 4, rot: cose(f) * .09, cab: -cose(f) * .1, rabo: .3 + sen(t * 16) * .3, ore: .35 + sen(f) * .35, boca: 1, cara: 'feliz' }; },
  salta: t => { const k = t * 1.7 % 1, h = Math.max(0, sen(k * Math.PI * 1.25 - .4)); return { y: -h * 17, pa: h > .05 ? [.8, 1, -.8, -1] : [.1, .1, -.1, -.1], ap: h > .05 ? 1.05 : .86, ore: h * .9, rabo: sen(t * 16) * .5, boca: 1, cara: 'feliz' }; },
  nada: t => { const a = sen(t * 6); return { pa: [.9 + a * .5, .9 - a * .5, -1.1 - a * .4, -1.1 + a * .4], y: sen(t * 2.5) * 1.2, rot: sen(t * 2.5 + 1) * .06, rabo: sen(t * 7) * .6, ore: .4 + sen(t * 3) * .2, boca: .5 }; },
  flota: t => ({ pa: [.7 + sen(t) * .2, .3 - sen(t) * .2, -.6 - sen(t * 1.3) * .2, -.2 + sen(t) * .2], y: sen(t * 1.4) * 2.4, rot: sen(t * .8) * .16, rabo: sen(t * 3) * .5, ore: .4 + sen(t * 1.7) * .25, boca: .6, cara: 'feliz' }),
  excava: t => { const a = sen(t * 26); return { pa: [.75 + a * .55, .75 - a * .55, -.15, -.25], rot: .2, y: Math.abs(a) * -.6, cab: .25 + a * .04, rabo: sen(t * 22) * .6, ore: a * .15, boca: .5 }; },
  sacude: t => { const a = sen(t * 42); return { pa: [.16, -.1, -.16, .1], rot: a * .06, tuerce: a * .13, cab: sen(t * 42 - .8) * .32, rabo: a * .9, ore: a * 1.1, cara: 'cerrado' }; },
  gira: t => ({ pa: [.35, .1, -.35, -.1], gx: cose(t * 7), y: -Math.abs(sen(t * 7)) * 3, rabo: .3, ore: .7, boca: 1, cara: 'feliz' }),
  rabo: t => ({ pa: [1.05, .9, 0, -.08], rot: .26, y: Math.abs(sen(t * 11)) * -1.2, cab: -.3 + sen(t * 11) * .05, rabo: sen(t * 26) * .95, ore: sen(t * 11) * .2, boca: 1, cara: 'feliz' }),
  croqueta: t => ({ pa: [.35 + sen(t * 12) * .35, .1 - sen(t * 12) * .35, -.35 + sen(t * 12) * .35, -.1 - sen(t * 12) * .35], rot: Math.PI + sen(t * 6) * .16, y: -14, cab: sen(t * 6) * .2, rabo: sen(t * 20) * .5, ore: .4, boca: 1, cara: 'feliz' }),
  aulla: t => ({ pa: [0, .06, 0, -.06], cab: -.75 + sen(t * 5) * .06, rabo: .2, boca: 1.2 + sen(t * 14) * .15, cara: 'cerrado', o: 1 }),
  pata: t => ({ frente: 1, mano: .8 + sen(t * 10) * .35, cab: sen(t * 5) * .1, rabo: sen(t * 16) * .6, boca: 1, cara: 'feliz' }),
  sentada: t => ({ frente: 1, y: 0, cab: sen(t * 1.4) * .07, rabo: sen(t * 9) * .5 }),
  tiembla: t => ({ frente: 1, tx: sen(t * 48) * .5, cab: sen(t * 48 + 1) * .03, rabo: 0, ore: -.35 }),
  bano: t => ({ pa: [.22, -.2, -.22, .2], y: sen(t * 3) * .25, cab: sen(t * 1.7) * .05, rabo: sen(t * 10) * .5 }),
  aire: t => ({ pa: [.22, -.2, -.22, .2], cab: -.12 + sen(t * 9) * .03, rabo: .2 + sen(t * 14) * .2, ore: .9 + sen(t * 30) * .3, cara: 'cerrado', boca: .5 }),
  tira: t => ({ pa: [.62, .5, .3, .15], rot: -.1, y: sen(t * 20) * .3, cab: .12 + sen(t * 17) * .09, rabo: sen(t * 20) * .7, ore: sen(t * 17) * .2 }),
  duerme: t => ({ pa: [1.5, 1.35, -1.5, -1.35], y: 7.5 + sen(t * 1.6) * .4, ap: 1 + sen(t * 1.6) * .03, cab: .28, rabo: 0, cara: 'cerrado', ore: -.1 }),
};
function pata(x, hx, hy, a, l, g, c, borde) {
  const px = hx + sen(a) * l, py = hy + cose(a) * l, kx = hx + sen(a) * l * .5 - 1.6 * Math.sign(g || 1), ky = hy + cose(a) * l * .5;
  x.beginPath(); x.moveTo(hx, hy); x.quadraticCurveTo(kx, ky, px, py); x.lineTo(px + 1.5, py + .1); x.lineWidth = borde ? 7.2 : 5; x.strokeStyle = c; x.stroke();
}
function cabeza(x, o, P) {   // g: hacia dónde mira la cara (0 de frente, 1 de lado)
  const g = o.mira !== undefined ? o.mira : P.frente ? 0 : .62, c = o.c || BLANCA, cara = o.cara || P.cara || 'normal', ore = P.ore || 0, abre = o.boca !== undefined ? o.boca : P.boca || 0, mx = g * 6.8, my = 4.6 + g * 1.1;
  const oreja = (lado, osc) => { x.save(); x.translate(lado * 8.2 + g * -1.2, -7.6); x.scale(lado, 1); x.rotate(-ore * .8 + (lado > 0 ? 0 : .04)); const f = osc ? tono('#4d2f22', c, c === BLANCA ? 0 : .45) : c;
    x.lineWidth = 2.2; x.strokeStyle = TINTA_C; x.fillStyle = f; const p = senda('M-3.500 1 Q-3 -7 3 -7.500 Q9 -7 11 1.500 Q11.500 6.500 8.500 7 Q4 6 2.500 2.500 Z'); x.stroke(p); x.fill(p); x.fillStyle = osc ? tono('#6d4530', c, c === BLANCA ? 0 : .45) : '#f5c3bd'; x.fill(senda('M-1.500 -2 Q0 -6 3 -6 Q5 -5.500 5.500 -3 Q2 -3 -1.500 -2 Z')); x.restore(); };
  oreja(-1, false); if (P.frente) oreja(1, true);
  // contorno del cráneo y del hocico, todo junto
  x.strokeStyle = TINTA_C; x.lineWidth = 2.2; elip(x, 0, 0, 11.6, 10.6); x.stroke(); elip(x, mx, my, 6.6, 5); x.stroke(); if (abre) { elip(x, mx - g * .8, my + 3.4 + abre * 1.6, 3.8, 2 + abre * 1.6); x.stroke(); }
  bola(x, 0, 0, 11.6, 10.6, c);
  x.save(); elip(x, 0, 0, 11.6, 10.6); x.clip(); const m = c === BLANCA ? 0 : .5; bola(x, 7.6 + g * 1.2, -2.6, 7.4, 8.6, tono('#c27a42', c, m), .2); bola(x, 6.6 + g, -9, 5, 6, tono('#3a2a2c', c, m), .7); bola(x, 0, 11, 12, 4, 'rgba(120,90,120,.14)'); if (o.piel) o.piel(x, 'cabeza'); x.restore();
  if (!P.frente) oreja(1, true);
  // boca
  if (abre) { bola(x, mx - g * .8, my + 3.2 + abre * 1.6, 3.6, 1.8 + abre * 1.6, '#8c2438'); if (!P.o) bola(x, mx - g * .8 + .3, my + 4.4 + abre * 2.3, 2.3, 1.1 + abre * 1.2, '#ff8a9c'); }
  bola(x, mx, my, 6.6, 5, c); x.strokeStyle = TINTA_C; x.lineWidth = 1; x.lineCap = 'round'; x.beginPath(); const nx = mx + g * 2.2, ny = my - 2;
  if (cara === 'triste' || cara === 'susto' || cara === 'enfado') { x.moveTo(nx - 2.8, ny + 5.4); x.quadraticCurveTo(nx, ny + 3, nx + 2.8, ny + 5.4); } else { x.moveTo(nx - 3.8, ny + 3.6); x.quadraticCurveTo(nx - 2, ny + 6, nx, ny + 4); x.quadraticCurveTo(nx + 2, ny + 6, nx + 3.8, ny + 3.6); } x.moveTo(nx, ny + 1); x.lineTo(nx, ny + 3.9); x.stroke();
  bola(x, nx, ny, 2.7, 2, '#241a26'); bola(x, nx - .8, ny - .7, .9, .5, 'rgba(255,255,255,.75)'); for (const [a, b] of [[-3.6, 1.2], [-4.4, 2.6], [3.6, 1.2]]) bola(x, mx + a * .9, my + b, .32, .32, '#8d7f86');
  // ojos
  const t = AX.t0, guiño = (t + (o.id || 0)) % 3.7 < .13, ex = g * 2.6, ey = -1.4 - g * 1.5;
  for (const l of [-1, 1]) {
    const cx = ex + l * (4.5 - g * .5), r = l < 0 ? 1 - g * .12 : 1; x.strokeStyle = '#241a26'; x.lineWidth = 1.2; x.beginPath();
    if (cara === 'cerrado' || guiño && cara !== 'feliz') { x.moveTo(cx - 2.1, ey); x.quadraticCurveTo(cx, ey + 1.7, cx + 2.1, ey); x.stroke(); }
    else if (cara === 'feliz') { x.moveTo(cx - 2.2, ey + .9); x.quadraticCurveTo(cx, ey - 2.7, cx + 2.2, ey + .9); x.stroke(); }
    else { const s = cara === 'susto' ? 1.35 : 1; if (cara === 'susto') { bola(x, cx, ey, 3 * r, 3.5, '#fff'); x.lineWidth = .7; elip(x, cx, ey, 3 * r, 3.5); x.stroke(); } const q = cara === 'susto' ? .62 : 1; bola(x, cx, ey, 2.3 * r * q, 2.8 * q, '#241a26'); bola(x, cx - .7 * q, ey - 1.1 * q, .95 * q, 1.05 * q, '#fff'); bola(x, cx + .8 * q, ey + .9 * q, .45, .45, 'rgba(255,255,255,.8)'); }
    if (cara === 'triste' || cara === 'susto') { x.lineWidth = 1.1; x.beginPath(); x.moveTo(cx + l * 2.6, ey - 3.6); x.lineTo(cx - l * 1.6, ey - 5.4); x.stroke(); } if (cara === 'enfado') { x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx + l * 2.8, ey - 4.9); x.lineTo(cx - l * 2.2, ey - 2.7); x.stroke(); }
  }
  if (cara === 'feliz') for (const l of [-1, 1]) bola(x, ex + l * 7.4, 3, 1.9, 1.2, 'rgba(255,120,140,.35)');
  if (cara === 'triste') { const k = t * .8 % 1; bola(x, ex - 6, 1.6 + k * 8, 1.1, 1.6, `rgba(90,180,255,${1 - k})`); }
  if (o.encima) o.encima(x, 'cabeza', g); if (o.lazo) lazoC(x, 5.5 + g * 2, -11.5, o.lazo);
  if (o.traje) x.save(), TRAJES[o.traje].pinta(x, g), x.restore();
}
const lazoC = (x, cx, cy, c, e = 1) => { x.save(); x.translate(cx, cy); x.scale(e, e); x.rotate(.25); const p = senda('M0 0 Q-4 -5.500 -8.500 -4 Q-9.500 0 -8.500 4 Q-4 5.500 0 0 Q4 -5.500 8.500 -4 Q9.500 0 8.500 4 Q4 5.500 0 0 Z'); x.lineWidth = 1.8; x.strokeStyle = TINTA_C; x.stroke(p); x.fillStyle = c; x.fill(p); elip(x, 0, 0, 2.2, 2.4); x.lineWidth = 1.6; x.stroke(); x.fill(); bola(x, -.6, -.8, .7, .6, 'rgba(255,255,255,.7)'); x.restore(); };
// o.piel(x, parte) dibuja dentro de su silueta; o.encima(x, parte), por encima; o.pies(x, i, px, py), en cada pie
function cloe(x, o) {   // o: x, y (el suelo que pisa), s, dir (1 derecha, -1 izquierda), mov, t, cara, c (color), traje
  const P = MOV[o.mov || 'quieta'](o.t === undefined ? AX.t0 + (o.id || 0) : o.t), s = o.s || 1, c = o.c || BLANCA, som = tono(c, '#8a7a9a', .2), dir = o.dir || 1; x.save(); x.translate(o.x + (P.tx || 0) * s, o.y); x.lineJoin = x.lineCap = 'round';
  if (!o.aire) { const h = topa(1 + Math.min(0, P.y || 0) / 30, .4, 1); bola(x, 0, .6 * s, (P.frente ? 14 : 19) * s * h, 2.4 * s * h, 'rgba(30,20,50,.2)'); }
  x.scale(s * dir * (P.gx === undefined ? 1 : Math.abs(P.gx) < .35 ? P.gx < 0 ? -.35 : .35 : P.gx), s); x.translate(0, P.y || 0); x.rotate(o.rot || 0);
  if (P.frente) {
    const ap = P.ap || 1; x.scale(1, ap); x.save(); x.translate(9, -6); x.rotate(.7 + (P.rabo || 0) * .5); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(5, -6, 3, -13); x.strokeStyle = TINTA_C; x.lineWidth = 5.6; x.stroke(); x.strokeStyle = c; x.lineWidth = 3.4; x.stroke(); x.restore();
    const cuerpo = senda('M-6.500 -21 Q-12 -8 -10.500 -1.500 L10.500 -1.500 Q12 -8 6.500 -21 Z'); x.strokeStyle = TINTA_C; x.fillStyle = c; x.lineWidth = 2.2; for (const l of [-1, 1]) { elip(x, l * 8.4, -5, 5.6, 5.4); x.stroke(); elip(x, l * 10.6, -1.6, 4.4, 2.4); x.stroke(); } x.stroke(cuerpo); for (const l of [-1, 1]) { bola(x, l * 8.4, -5, 5.6, 5.4, c); bola(x, l * 10.6, -1.6, 4.4, 2.4, c); } x.fill(cuerpo); bola(x, 0, -9, 3.6, 7, 'rgba(120,90,120,.09)');
    const m = P.mano || 0, brazo = (l, a) => { const q = [l * 3.4, -13]; const f = a ? [q[0] + l * (11 + a * 2), q[1] - 1 - a * 9] : [l * 3.6, -2]; for (const [w, k] of [[6.6, TINTA_C], [4.4, c]]) { x.beginPath(); x.moveTo(...q); x.quadraticCurveTo(q[0] + l * (a ? 9 : .4), q[1] + (a ? 4 : 5), ...f); x.strokeStyle = k; x.lineWidth = w; x.stroke(); } }; brazo(-1, 0); brazo(1, m);
    x.fillStyle = c; elip(x, 0, -15, 5.4, 4.6); x.fill(); x.strokeStyle = '#e8283c'; x.lineWidth = 2.8; x.beginPath(); x.moveTo(-6, -19.5); x.quadraticCurveTo(0, -15.5, 6, -19.5); x.stroke(); bola(x, 0, -16.2, 2, 2, '#ffcb2e'); x.translate(0, -30); x.rotate((P.cab || 0) + (o.cab || 0)); x.scale(1.08, 1.08); cabeza(x, o, P); x.restore(); return;
  }
  x.translate(0, -19); x.rotate(P.rot || 0); x.transform(1, 0, P.tuerce || 0, 1, 0, 0); x.scale(P.ap ? 2 - P.ap : 1, P.ap || 1); const [a, b, d, e] = P.pa, L = 14.5;
  for (const [hx, an] of [[8.5, b], [-10.5, e]]) { pata(x, hx, 4, an, L, 1, TINTA_C, true); pata(x, hx, 4, an, L, 1, som); if (o.pies) o.pies(x, hx > 0 ? 1 : 3, hx + sen(an) * L + .7, 4 + cose(an) * L); }
  const rabo = () => { x.save(); x.translate(-15, -4); x.rotate(-.5 + (P.rabo || 0) * .55); x.beginPath(); x.moveTo(1, 1); x.quadraticCurveTo(-6, -3, -7, -13); }, cu = senda('M-15 -5 Q-10 -9.500 0 -8.500 Q8 -9 13 -12 Q18 -7 15.500 1 Q14 8 6 7 Q-4 9 -11 7.500 Q-18 4 -15 -5 Z');
  rabo(); x.strokeStyle = TINTA_C; x.lineWidth = 5.4; x.stroke(); x.restore(); pata(x, 10.5, 3, a, L + 1, 1, TINTA_C, true); pata(x, -11.5, 3, d, L + 1, -1, TINTA_C, true); x.strokeStyle = TINTA_C; x.lineWidth = 2.2; x.stroke(cu);
  rabo(); x.strokeStyle = c; x.lineWidth = 3.2; x.stroke(); x.restore(); x.fillStyle = c; x.fill(cu); x.save(); x.clip(cu); bola(x, -16, 0, 8, 10, c === BLANCA ? '#f6e0bd' : som); bola(x, 0, 9, 16, 4, 'rgba(120,90,120,.13)'); if (o.piel) o.piel(x, 'cuerpo'); x.restore(); pata(x, 10.5, 3, a, L + 1, 1, c); pata(x, -11.5, 3, d, L + 1, -1, c); if (o.pies) { o.pies(x, 0, 10.5 + sen(a) * (L + 1) + .7, 3 + cose(a) * (L + 1)); o.pies(x, 2, -11.5 + sen(d) * (L + 1) + .7, 3 + cose(d) * (L + 1)); } if (o.encima) o.encima(x, 'cuerpo');
  x.strokeStyle = '#e8283c'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(8.5, -10.5); x.quadraticCurveTo(13, -4.500, 18, -7); x.stroke(); bola(x, 13.6, -4.8, 1.8, 1.8, '#ffcb2e');
  x.translate(15.5, -17.5); x.rotate((P.cab || 0) + (o.cab || 0) - (P.rot || 0) * .6); cabeza(x, o, P); x.restore();
}
/* ---------- Sus trajes: uno por cada juego terminado ---------- */
const TRAJES = {
  boina: { de: 'cpinta', n: 'de pintora', pinta(x) { x.lineWidth = 1.8; x.strokeStyle = TINTA_C; x.fillStyle = '#e8283c'; elip(x, -1, -11.5, 10.5, 4.6, -.14); x.stroke(); x.fill(); x.fillStyle = '#ff6a7c'; elip(x, -4, -13, 4.5, 1.5, -.14); x.fill(); bola(x, 0, -16.6, 1.2, 1.8, TINTA_C); } },
  casco: { de: 'cespacio', n: 'de astronauta', pinta(x, g) { const q = x.createRadialGradient(-6, -8, 2, 0, 0, 18); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(.4, 'rgba(160,220,255,.12)'); q.addColorStop(1, 'rgba(120,190,255,.38)'); elip(x, 1 + g, -1, 17.5, 16.5); x.fillStyle = q; x.fill(); x.lineWidth = 2.4; x.strokeStyle = '#f4f7ff'; x.stroke(); x.lineWidth = 1; x.strokeStyle = '#8fa6c8'; elip(x, 1 + g, -1, 18.7, 17.7); x.stroke(); x.lineWidth = 2; x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(1 + g, -1, 14, 3.6, 4.4); x.stroke(); } },
  gafas: { de: 'cbucea', n: 'de buceadora', pinta(x, g) { x.strokeStyle = TINTA_C; x.lineWidth = 4.4; x.lineCap = 'round'; const p = senda('M-11 2 Q-15.500 1 -14.500 -7 L-14.500 -18'); x.stroke(p); x.strokeStyle = '#ff8a2b'; x.lineWidth = 2.4; x.stroke(p); const cx = g * 3.4; x.beginPath(); x.roundRect ? x.roundRect(cx - 9, -6.4, 18, 10, 4.6) : x.rect(cx - 9, -6.4, 18, 10); x.fillStyle = 'rgba(120,215,255,.32)'; x.fill(); x.strokeStyle = TINTA_C; x.lineWidth = 3; x.stroke(); x.strokeStyle = '#ffcb2e'; x.lineWidth = 1.6; x.stroke(); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1.1; x.beginPath(); x.moveTo(cx - 6, -1); x.lineTo(cx - 3.500, -4.500); x.stroke(); } },
  sombrero: { de: 'cexcava', n: 'de exploradora', pinta(x) { x.strokeStyle = TINTA_C; x.lineWidth = 1.8; x.fillStyle = '#c99a5b'; const p = senda('M-8 -9 Q-8 -18.500 -2.500 -18 Q0 -16.500 2.500 -18 Q8 -18.500 8 -9 Z'); elip(x, 0, -9, 14.5, 3.2); x.stroke(); x.stroke(p); x.fill(p); x.fillStyle = '#7d4a22'; x.fillRect(-8, -12, 16, 2.6); bola(x, 0, -9, 14.5, 3, '#c99a5b'); bola(x, 0, -9.6, 8, 1.2, 'rgba(90,50,20,.35)'); } },
  cascos: { de: 'cbaila', n: 'de bailarina', pinta(x) { x.lineCap = 'round'; x.beginPath(); x.arc(0, -1, 14, Math.PI * 1.06, -Math.PI * .06); x.strokeStyle = TINTA_C; x.lineWidth = 4.6; x.stroke(); x.strokeStyle = '#8f4fd8'; x.lineWidth = 2.6; x.stroke(); for (const l of [-1, 1]) { x.lineWidth = 2; x.strokeStyle = TINTA_C; elip(x, l * 13.4, 0, 3.4, 5); x.stroke(); x.fillStyle = '#ff6fb1'; x.fill(); bola(x, l * 13.4, 0, 1.6, 2.6, '#ffd1e6'); } } },
  flores: { de: 'csiente', n: 'de primavera', pinta(x) { for (let i = 0; i < 7; i++) { const a = Math.PI * (1.12 + i * .127), cx = cose(a) * 11.5, cy = sen(a) * 11.2 + .5; for (let k = 0; k < 5; k++) bola(x, cx + cose(k * TAU / 5 + i) * 1.8, cy + sen(k * TAU / 5 + i) * 1.8, 1.5, 1.5, ['#ff7fb8', '#ffcb2e', '#fff', '#a56be8'][i % 4]); bola(x, cx, cy, 1.2, 1.2, i % 4 === 1 ? '#e8782b' : '#ffcb2e'); } } },
  gorro: { de: 'cbano', n: 'con gorro de ducha', pinta(x) { x.strokeStyle = TINTA_C; x.lineWidth = 1.8; x.fillStyle = '#7fd4f5'; const p = senda('M-11.500 -5 Q-14 -20 0 -20.500 Q14 -20 11.500 -5 Q0 -9.500 -11.500 -5 Z'); x.stroke(p); x.fill(p); for (const [a, b, r] of [[-6, -13, 1.9], [0, -16.500, 1.7], [6, -13, 1.9], [0, -11, 1.5]]) bola(x, a, b, r, r, '#fff'); for (let i = 0; i < 7; i++) { const a = -11.5 + i * 3.83, b = -5 - 2.6 * (1 - ((i - 3) / 3) ** 2); elip(x, a, b, 2.3, 1.9); x.lineWidth = 1.5; x.stroke(); } for (let i = 0; i < 7; i++) bola(x, -11.5 + i * 3.83, -5 - 2.6 * (1 - ((i - 3) / 3) ** 2), 2.3, 1.9, '#ff9ec7'); } },
};
