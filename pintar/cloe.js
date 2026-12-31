'use strict';
// «Cloe»: juegos con las fotos de verdad de Cloe, la perrita de casa. Solo sale ella, recortada; los decorados no son fotos de casa.
// Cada juego terminado llena una huella de su carné. Imágenes en cloe/ (cómo se hicieron: CLAUDE.md).
const cimg = n => `cloe/${n}.webp`, img = (n, c = '', x = '') => `<img alt="" draggable="false" class="${c}" src="${cimg(n)}" ${x}>`;
const CL = JSON.parse(leer('pin_cloe', '[]') || '[]');
const ladra = (n = 2) => { const a = audio(); if (!a) return; for (let i = 0; i < n; i++) { const t = a.currentTime + .03 + i * .24, o = a.createOscillator(), g = a.createGain(), b = a.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(880, t + .04); o.frequency.exponentialRampToValueAtTime(300, t + .15); b.type = 'bandpass'; b.frequency.value = 1100; b.Q.value = 1.2; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.4, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .17); o.connect(b).connect(g).connect(salida); o.start(t); o.stop(t + .2); } };
const TIJERA = `<svg viewBox="0 0 100 100"><path d="M20 92 L48 12 Q50 6 52 12 L80 92" fill="none" stroke="#7d8ea6" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 86 L49 14" stroke="#dfe7f2" stroke-width="4" stroke-linecap="round"/></svg>`;
const CORREA = `<svg viewBox="0 0 100 100"><path d="M30 20 Q8 26 16 48 Q26 74 52 58 Q82 42 84 66 Q84 86 60 88" fill="none" stroke="#c4162c" stroke-width="10" stroke-linecap="round"/><path d="M30 18 Q10 24 18 46" fill="none" stroke="#ff6a7c" stroke-width="3" stroke-linecap="round"/><ellipse cx="42" cy="18" rx="16" ry="11" fill="none" stroke="#c4162c" stroke-width="8"/><circle cx="58" cy="88" r="7" fill="none" stroke="#9fb0c7" stroke-width="5"/></svg>`;
const BOLSA = `<svg viewBox="0 0 100 100"><defs><linearGradient id="cbg" x2="1" y2="1"><stop stop-color="#7be08a"/><stop offset="1" stop-color="#1f9e4f"/></linearGradient></defs><path d="M30 34 L22 10 L40 24 L50 8 L60 24 L78 10 L70 34 Q92 60 82 84 Q50 100 18 84 Q8 60 30 34 Z" fill="url(#cbg)"/><path d="M30 34 H70" stroke="#14723a" stroke-width="6" stroke-linecap="round"/><path d="M28 50 Q22 66 26 78" stroke="#c9ffd4" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
const CACA = `<svg viewBox="0 0 100 80"><defs><radialGradient id="ccg" cx=".35" cy=".25" r=".9"><stop stop-color="#a87345"/><stop offset=".55" stop-color="#6f4526"/><stop offset="1" stop-color="#3f2412"/></radialGradient></defs><ellipse cx="50" cy="72" rx="46" ry="8" fill="rgba(20,20,10,.3)"/><path d="M12 66 Q4 50 24 48 Q18 32 38 31 Q34 16 56 8 Q56 20 64 26 Q72 34 64 40 Q82 40 78 52 Q96 54 88 68 Q50 78 12 66 Z" fill="url(#ccg)"/><path d="M26 50 Q44 58 62 52 M40 33 Q50 38 60 34" stroke="#3f2412" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/><path d="M22 55 Q26 52 32 53 M40 24 Q44 18 50 15" stroke="#d9a877" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/></svg>`;
const cosaC = k => ({ pinzas: TIJERA, correa: CORREA, bolsa: BOLSA })[k] || img('e-' + k);

/* ---------- Lo común: tablero cuadrado, bandeja y arrastrar ---------- */
function mesaC(id, titulo, fondo, extra = '') {
  PADRE[id] = 'cloes';
  const s = pantalla(id, '#cfe9f5', titulo, `<div class="zona cz" id="${id}Z"><div class="cfon" style="background-image:url(${cimg(fondo)})"></div><div class="cin"><div class="ctab" id="${id}T"></div><div class="cpie" id="${id}P"></div></div></div>`, `${extra}<button class="red cvoz" aria-label="Repetir">${VOZ}</button>`);
  s.querySelector('.cvoz').onclick = () => { if (C_.di) di(C_.di); }; s.classList.add('cl'); return s;
}
const C_ = { di: '', ocupado: false };
const pide = (t, antes = '') => { C_.di = t; di(antes + t); };
const enPct = (o, x, y, w) => { o.style.left = x + '%'; o.style.top = y + '%'; if (w) o.style.width = w + '%'; };
const nuevoC = (html, clase, donde_, x, y, w) => { const o = document.createElement('div'); o.className = 'co ' + clase; o.innerHTML = html; if (x !== undefined) enPct(o, x, y, w); donde_.appendChild(o); return o; };
// Arrastrar una cosa. suelta(x, y) recibe el sitio en % del tablero y dice si se queda (true) o vuelve sola.
function arrastraC(o, tab, suelta) {
  let p0 = null; o.classList.add('mueve');
  o.addEventListener('pointerdown', ev => { if (p0 || C_.ocupado || o.classList.contains('fijo')) return; ev.preventDefault(); audio(); plop(); p0 = [ev.pointerId, ev.clientX, ev.clientY]; try { o.setPointerCapture(ev.pointerId); } catch (e) {} o.classList.add('coge'); });
  o.addEventListener('pointermove', ev => { if (p0 && ev.pointerId === p0[0]) o.style.transform = `translate(${ev.clientX - p0[1]}px,${ev.clientY - p0[2]}px) scale(1.12)`; });
  const fin = ev => { if (!p0 || ev.pointerId !== p0[0]) return; const b = o.getBoundingClientRect(), t = tab.getBoundingClientRect(); p0 = null; o.classList.remove('coge'); const cx = b.left + b.width / 2, cy = b.top + b.height / 2, x = (cx - t.left) / t.width * 100, y = (cy - t.top) / t.height * 100; o.style.transform = ''; if (ev.type === 'pointerup') suelta(x, y); };
  o.addEventListener('pointerup', fin); o.addEventListener('pointercancel', fin); return o;
}
const cerca = (x, y, q, r) => Math.hypot(x - q[0], y - q[1]) < r;
const brincaC = o => { o.classList.remove('salta'); void o.offsetWidth; o.classList.add('salta'); };
function chispasC(tab, x, y, l = ['e-corazon', 'e-estrella'], n = 7) { if (CALMA) return; for (let i = 0; i < n; i++) { const o = nuevoC(img(una(l)), 'cvu', tab, x + azar(-9, 9), y + azar(-6, 6), azar(5, 9)); o.style.setProperty('--x', azar(-70, 70) + 'px'); o.style.animationDelay = azar(0, .25) + 's'; setTimeout(() => o.remove(), 1700); } }
const besoC = tab => { const o = nuevoC(img('lengua'), 'cbeso', tab, 50, 40, 58); ladra(1); setTimeout(() => o.remove(), 1500); };
const PERFIL = [54, 57, 72];   // centro y ancho de Cloe sentada en el tablero
// Sitios del cuerpo, en la foto de Cloe sentada (parte de 0 a 1), y lo que se aprende de cada uno
const CUERPO = {
  nariz: [.06, .425, 'la nariz', 'Con la nariz huele muchísimo mejor que tú.'], ojo: [.235, .26, 'el ojo', 'Con los ojos ve muy bien, hasta con poca luz.'], oreja: [.43, .11, 'la oreja', 'Con las orejas oye ruiditos que tú no oyes.'],
  boca: [.15, .485, 'la boca', 'Con la boca come, bebe y da besitos.'], pecho: [.33, .57, 'el pecho', 'Dentro del pecho está su corazón.'], pata: [.28, .945, 'la pata', 'Con las patas corre, salta y escarba.'],
  espalda: [.72, .4, 'la espalda', 'En la espalda le encantan las caricias.'], barriga: [.53, .7, 'la barriga', 'A la barriga va todo lo que come.'],
};
const RAZON = 760 / 697, sitioC = k => { const [x, y] = CUERPO[k], [cx, cy, w] = PERFIL; return [cx + (x - .5) * w, cy + (y - .5) * w * RAZON]; };
const ponPerfil = t => { const o = nuevoC('<i class="csom"></i>' + img('perfil', 'respira'), 'cperro', t, ...PERFIL); return o; };

/* ---------- 1. El cuerpo de Cloe ---------- */
mesaC('ccuerpo', '', 'f-salon', puntos('ccPts'));
const CC = { r: 0 };
function abreCuerpo() { ir('ccuerpo'); plop(); CC.r = 0; CC.l = mezcla(Object.keys(CUERPO)).slice(0, 6); C_.ocupado = false; const t = $('#ccuerpoT'); t.innerHTML = ''; CC.o = ponPerfil(t); $('#ccuerpoP').innerHTML = '<p class="cletr"></p>'; sigueCuerpo(''); }
function sigueCuerpo(a) { verPuntos('ccPts', CC.r, 6); C_.ocupado = false; const q = CUERPO[CC.l[CC.r]]; $('#ccuerpoP p').textContent = `¿Dónde está ${q[2]}?`; pide(`Toca ${q[2]} de Cloe.`, a); }
$('#ccuerpoT').addEventListener('pointerdown', ev => {
  if (C_.ocupado) return; ev.preventDefault(); audio(); const t = $('#ccuerpoT'), b = t.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * 100, y = (ev.clientY - b.top) / b.height * 100;
  const [k, d] = Object.keys(CUERPO).map(k => { const s = sitioC(k); return [k, Math.hypot(s[0] - x, s[1] - y)]; }).sort((a, c) => a[1] - c[1])[0]; if (d > 17) return;
  const buena = CC.l[CC.r], q = CUERPO[k]; if (k !== buena) { mal(); di(`Eso es ${q[2]}. ¡Prueba otra vez!`); return; }
  C_.ocupado = true; bien(); const s = sitioC(k), l = nuevoC('', 'clupa', t, Math.max(24, Math.min(76, s[0])), Math.max(24, Math.min(76, s[1])), 46);   // lupa: la misma foto, más grande
  const ancho = PERFIL[2] / 46 * 100 * 2; l.style.cssText += `background-image:url(${cimg('perfil')}),linear-gradient(#d8f2ff,#fff);background-size:${ancho}% auto,cover;background-position:${(q[0] * ancho - 50) / (ancho - 100) * 100}% ${(q[1] * ancho * RAZON - 50) / (ancho * RAZON - 100) * 100}%,0 0`;
  $('#ccuerpoP p').textContent = q[2][0].toUpperCase() + q[2].slice(1); di('¡Sí! ' + q[3]); luego(() => { l.remove(); if (++CC.r >= 6) { verPuntos('ccPts', 6, 6); gana(abreCuerpo); } else sigueCuerpo(''); }, 4200);
});

/* ---------- 2. Veterinaria ---------- */
mesaC('cmedico', '', 'f-vet', puntos('cmPts'));
const MEDICO = [
  { k: 'fonendo', n: 'el estetoscopio', en: 'pecho', voz: 'Escucha su corazón con el estetoscopio.', fin: '¡Qué corazón tan fuerte!', ms: 3000 },
  { k: 'termometro', n: 'el termómetro', en: 'oreja', voz: 'Ponle el termómetro en la oreja.', fin: '¡No tiene fiebre!', ms: 3000 },
  { k: 'pinzas', n: 'las pinzas', en: 'pata', voz: '¡Tiene un pincho en la pata! Quítaselo con las pinzas.', fin: '¡Fuera pincho! ¡Qué valiente!', ms: 2800 },
  { k: 'tirita', n: 'la tirita', en: 'pata', voz: 'Ahora ponle una tirita.', fin: '¡Ya no le duele!', ms: 2200 },
  { k: 'cepillo', n: 'el cepillo de dientes', en: 'boca', voz: 'Lávale los dientes con el cepillo.', fin: '¡Qué dientes tan limpios!', ms: 2800 },
  { k: 'jeringa', n: 'la vacuna', en: 'espalda', voz: 'Toca la vacuna, en la espalda. Así no se pone malita.', fin: '¡Ni se ha enterado!', ms: 2600 },
  { k: 'galleta', n: 'la galleta', en: 'boca', voz: '¡Se ha portado genial! Dale una galleta.', fin: '¡Cloe está muy sana!', ms: 2600 },
];
const CM = { r: 0 };
function abreMedico() {
  ir('cmedico'); plop(); CM.r = 0; C_.ocupado = false; const t = $('#cmedicoT'), p_ = $('#cmedicoP'); t.innerHTML = p_.innerHTML = ''; CM.o = ponPerfil(t); CM.dia = nuevoC('', 'cdiana', t);
  const s = sitioC('pata'); CM.pincho = nuevoC('<svg viewBox="0 0 40 40"><path d="M8 34 L30 4 L16 38 Z" fill="#5d8f2c" stroke="#2f5a12" stroke-width="2"/></svg>', '', t, s[0] + 1, s[1] - 5, 7);
  for (const m of mezcla(MEDICO)) { const o = nuevoC(cosaC(m.k), 'cutil', p_); o.dataset.k = m.k; o.setAttribute('aria-label', m.n); arrastraC(o, t, (x, y) => usaMedico(m, o, x, y)); }
  sigueMedico('');
}
function sigueMedico(a) { verPuntos('cmPts', CM.r, MEDICO.length); C_.ocupado = false; const m = MEDICO[CM.r], s = sitioC(m.en); enPct(CM.dia, s[0], s[1], 20); CM.dia.hidden = false; pide(m.voz, a); clearTimeout(CM.t); const r = CM.r; CM.t = setTimeout(() => { if (donde === 'cmedico' && CM.r === r) $(`#cmedicoP [data-k=${m.k}]`).classList.add('toca'); }, 7000); }
function usaMedico(m, o, x, y) {
  const q = MEDICO[CM.r], s = sitioC(q.en), t = $('#cmedicoT'); if (y > 108 && x > 0 && x < 100 || x > 108) return;   // soltado en la bandeja
  if (m !== q) { mal(); di(`Eso es ${m.n}. ${q.voz}`); return; } if (!cerca(x, y, s, 20)) { mal(); di(q.voz); return; }
  C_.ocupado = true; CM.dia.hidden = true; o.classList.remove('toca'); o.classList.add('usada'); const u = nuevoC(cosaC(m.k), 'cusa u-' + m.k, t, s[0], s[1], 22);
  const vuelve = () => { u.remove(); if (++CM.r >= MEDICO.length) { verPuntos('cmPts', CM.r, MEDICO.length); gana(abreMedico); } else sigueMedico(''); };
  const listo = (ms = 0) => luego(() => { bien(); brincaC(CM.o); di(m.fin); luego(vuelve, m.ms); }, ms);
  if (m.k === 'fonendo') { const h = nuevoC(img('e-corazon'), 'clate', t, 24, 20, 24); for (let i = 0; i < 5; i++) { nota(70, i * .7, .16, .5, 'sine'); nota(58, i * .7 + .2, .18, .4, 'sine'); } luego(() => h.remove(), 3500); listo(3500); }
  else if (m.k === 'termometro') { const h = nuevoC('<b>36,0°</b>', 'cgrado', t, 26, 18, 34); for (let i = 0; i <= 25; i++) luego(() => { h.firstChild.textContent = (36 + i / 10).toFixed(1).replace('.', ',') + '°'; if (i % 5 === 0) nota(500 + i * 20, 0, .08, .08); if (i === 25) h.classList.add('si'); }, i * 80); listo(2300); luego(() => h.remove(), 4800); }
  else if (m.k === 'pinzas') { luego(() => { CM.pincho.classList.add('cvuela'); nota(900, 0, .15); }, 500); luego(() => CM.pincho.remove(), 1300); listo(1200); }
  else if (m.k === 'tirita') { u.classList.add('queda'); CM.tir = u; bien(); chispasC(t, s[0], s[1], ['e-corazon']); di(m.fin); luego(() => { CM.r++; sigueMedico(''); }, m.ms); }
  else if (m.k === 'cepillo') { for (let i = 0; i < 9; i++) luego(() => { ruido(3200, .1, .14); chispasC(t, s[0], s[1], ['e-espuma'], 2); }, i * 220); listo(2100); }
  else if (m.k === 'jeringa') { luego(() => ladra(1), 500); luego(() => chispasC(t, s[0], s[1], ['e-corazon'], 5), 900); listo(1100); }
  else { u.classList.add('come'); [0, 280, 560].forEach(q_ => luego(() => ruido(900, .12, .3), q_)); luego(() => besoC(t), 800); listo(2100); }
}

/* ---------- 3. ¿Qué puede comer? ---------- */
mesaC('ccomer', '', 'f-cocina', puntos('coPts2'));
const COMIDA = [['zanahoria', 'La zanahoria', 1], ['manzana', 'La manzana', 1], ['sandia', 'La sandía', 1], ['huevo', 'El huevo cocido', 1], ['fresa', 'La fresa', 1], ['pepino', 'El pepino', 1], ['platano', 'El plátano', 1], ['arroz', 'El arroz', 1],
  ['chocolate', 'El chocolate', 0], ['uvas', 'Las uvas', 0], ['cebolla', 'La cebolla', 0], ['ajo', 'El ajo', 0], ['caramelo', 'El caramelo', 0], ['donut', 'El dónut', 0], ['cafe', 'El café', 0], ['aguacate', 'El aguacate', 0], ['piruleta', 'La piruleta', 0]];
const CO2 = { r: 0 }, CUENCO = [17, 91], CUBO = [14, 58];
function abreComer() {
  ir('ccomer'); plop(); CO2.r = 0; const t = $('#ccomerT'); t.innerHTML = ''; CO2.o = ponPerfil(t); CO2.o.style.left = '60%'; CO2.cu = nuevoC(img('o-bol'), 'cdest', t, ...CUENCO, 32); CO2.no = nuevoC(img('e-cubo') + '<svg class="cno" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#e8283c"/><path d="M7 7l10 10M17 7L7 17" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>', 'cdest', t, ...CUBO, 24);
  CO2.l = mezcla([...mezcla(COMIDA.filter(c => c[2])).slice(0, 4), ...mezcla(COMIDA.filter(c => !c[2])).slice(0, 4)]); sigueComer('Los perros no pueden comer de todo. ');
}
function sigueComer(a) {
  verPuntos('coPts2', CO2.r, 8); C_.ocupado = false; const p_ = $('#ccomerP'), t = $('#ccomerT'), c = CO2.l[CO2.r]; p_.innerHTML = ''; const o = nuevoC(img('e-' + c[0]), 'cutil gr entra', p_); o.dataset.k = c[0]; nuevoC(c[1], 'cletr', p_); arrastraC(o, t, (x, y) => daComer(c, o, x, y)); pide(`${c[1]}. ¿Se lo damos a Cloe?`, a);
}
function daComer(c, o, x, y) {
  const t = $('#ccomerT'), boca_ = [60 + (.1 - .5) * PERFIL[2], sitioC('boca')[1]], lejos = q => Math.hypot(x - q[0], y - q[1]), no = lejos(CUBO) < 24 && lejos(CUBO) < Math.min(lejos(CUENCO), lejos(boca_)), si = !no && (lejos(CUENCO) < 22 || lejos(boca_) < 20 || x > 40 && x < 100 && y > 0 && y < 95); if (!si && !no) return;
  if (si !== !!c[2]) { mal(); if (si) { CO2.o.classList.remove('no-es2'); void CO2.o.offsetWidth; CO2.o.classList.add('no-es2'); ladra(1); } di(si ? '¡No, no! Eso le pone malita.' : 'Eso sí lo puede comer, un poquito.'); return; }
  C_.ocupado = true; o.remove(); const q = si ? CUENCO : CUBO, u = nuevoC(img('e-' + c[0]), 'cae2', t, q[0], q[1] - 6, 17); bien();
  if (si) { [500, 750, 1000].forEach(m => luego(() => ruido(900, .12, .3), m)); luego(() => { u.remove(); brincaC(CO2.o); chispasC(t, 35, 45, ['e-corazon']); }, 1100); } else luego(() => u.remove(), 700);
  di(si ? '¡Ñam, ñam! ¡Qué rico!' : '¡Eso es! No es comida de perros.'); luego(() => { if (++CO2.r >= 8) { verPuntos('coPts2', 8, 8); gana(abreComer); } else sigueComer(''); }, si ? 2300 : 2700);
}

/* ---------- 4. El paseo: la mochila, el semáforo, recoger la caca y la pelota ---------- */
mesaC('cpaseo', '', 'f-parque', puntos('csPts'));
const PASEO = [['correa', 'La correa', 1], ['bolsa', 'Las bolsitas', 1], ['agua', 'El agua', 1], ['piruleta', 'La piruleta', 0], ['calcetines', 'Los calcetines', 0], ['cafe', 'El café', 0]];
const CS = { e: 0 };
const fondoPaseo = f => { $('#cpaseoZ .cfon').style.backgroundImage = `url(${cimg(f)})`; $('#cpaseoT').innerHTML = $('#cpaseoP').innerHTML = ''; C_.ocupado = false; };
function abrePaseo() { ir('cpaseo'); plop(); mochilaC(); }
function mochilaC() {
  CS.e = 0; verPuntos('csPts', 0, 4); fondoPaseo('f-salon'); const t = $('#cpaseoT'), p_ = $('#cpaseoP'); ponPerfil(t); const m = nuevoC(img('e-mochila'), 'cdest', t, 17, 84, 32); let n = 0;
  for (const c of mezcla(PASEO)) { const o = nuevoC(cosaC(c[0]), 'cutil', p_); o.dataset.k = c[0]; o.setAttribute('aria-label', c[1]); const mete = () => { if (C_.ocupado || o.classList.contains('usada')) return; if (!c[2]) { mal(); o.classList.remove('no-es2'); void o.offsetWidth; o.classList.add('no-es2'); di(`${c[1]}. ¡Eso no hace falta!`); return; } o.classList.add('usada'); plop(); brincaC(m); nota(600 + n * 150, .05, .3); di(`${c[1]}. ¡Muy bien!`); if (++n === 3) { C_.ocupado = true; luego(() => { bien(); semaforoC(); }, 1900); } };
    o.onclick = mete; arrastraC(o, t, (x, y) => { if (x > -10 && x < 110 && y > 0 && y < 104) { o.ignora = true; mete(); setTimeout(() => o.ignora = false, 60); } }); const f = o.onclick; o.onclick = () => { if (!o.ignora) f(); }; }
  pide('Nos vamos de paseo. ¿Qué metemos en la mochila?');
}
function semaforoC() {
  CS.e = 1; verPuntos('csPts', 1, 4); fondoPaseo('f-calle'); const t = $('#cpaseoT'), p_ = $('#cpaseoP'); CS.v = false; CS.sem = nuevoC('<i class="r"></i><i class="v"></i>', 'csem', t, 85, 26, 20); CS.o = nuevoC(img('perfil'), 'cperro cespera', t, 34, 88, 34);
  const b = document.createElement('button'); b.className = 'ccruza'; b.id = 'cCruza'; b.setAttribute('aria-label', 'Cruzar'); b.innerHTML = img('e-huellas'); p_.appendChild(b); const mio = vez;
  const coche = () => { if (vez !== mio || CS.v || CS.e !== 1 || donde !== 'cpaseo') return; const o = nuevoC(img(una(['e-coche', 'e-bus'])), 'ccoche', t, 50, 74, 32); ruido(180, .9, .12); setTimeout(() => o.remove(), 2300); luego(coche, 2600); }; coche();
  const ponVerde = () => { if (CS.v || CS.e !== 1) return; t.querySelectorAll('.ccoche').length ? luego(ponVerde, 300) : (CS.v = true, CS.sem.classList.add('verde'), b.classList.add('toca'), [0, .3, .6, .9].forEach(q => nota(1200, q, .1, .12)), pide('¡Verde! Mira a los dos lados y cruza.')); }; luego(ponVerde, 6500);
  b.onclick = () => { if (C_.ocupado) return; if (!CS.v) { mal(); ladra(1); di('¡Quieta! Está en rojo. Hay que esperar.'); return; } C_.ocupado = true; b.classList.remove('toca'); CS.o.classList.add('ccruzando'); for (let i = 0; i < 6; i++) nota(700 + i * 60, i * .35, .08, .1); luego(() => { bien(); di('¡Muy bien! Con cuidado y de la mano.'); }, 2300); luego(cacaC, 5000); };
  pide('Para cruzar, espera al muñeco verde.');
}
function cacaC() {
  CS.e = 2; verPuntos('csPts', 2, 4); fondoPaseo('f-parque'); const t = $('#cpaseoT'), p_ = $('#cpaseoP'); CS.o = ponPerfil(t); enPct(CS.o, 66, 56, 56); const ca = nuevoC(CACA, '', t, 24, 93, 17), pa = nuevoC(img('o-papelera'), 'cdest', t, 16, 56, 27); let llena = false;
  const o = nuevoC(BOLSA, 'cutil gr', p_); o.dataset.k = 'bolsa'; arrastraC(o, t, (x, y) => {
    if (!llena) { if (!cerca(x, y, [24, 93], 20)) return; llena = true; ca.remove(); plop(); o.classList.add('llena', 'toca'); pide('Y ahora, a la papelera.'); return; }
    if (!cerca(x, y, [16, 56], 24)) return; C_.ocupado = true; o.remove(); brincaC(pa); bien(); chispasC(t, 16, 45, ['e-estrella']); di('¡Qué limpio dejas el parque!'); luego(pelotaC, 2800); });
  pide('¡Uy, una caca! Recógela con la bolsita.');
}
function pelotaC() {
  CS.e = 3; verPuntos('csPts', 3, 4); fondoPaseo('f-parque'); const t = $('#cpaseoT'); let n = 0; CS.o = ponPerfil(t); enPct(CS.o, 66, 60, 50); CS.o.classList.add('corre'); const b = nuevoC(img('o-pelota'), 'cpelota', t, 20, 84, 17); $('#cpaseoP').innerHTML = '<p class="cletr">0</p>'; b.id = 'cPelota';
  b.addEventListener('pointerdown', ev => { ev.preventDefault(); if (C_.ocupado) return; C_.ocupado = true; audio(); plop(); b.classList.add('lanza'); b.style.left = '36%'; b.style.top = '26%'; for (let i = 0; i < 5; i++) nota(400 + i * 130, i * .07, .1, .1); ladra(1);
    luego(() => { CS.o.style.left = '56%'; CS.o.style.top = '34%'; }, 450); luego(() => { n++; $('#cpaseoP p').textContent = n; bien(); di(NUM[n]); }, 1200);
    luego(() => { enPct(CS.o, 66, 60); b.classList.remove('lanza'); enPct(b, 20, 84); }, 1900); luego(() => { C_.ocupado = false; if (n >= 5) { C_.ocupado = true; verPuntos('csPts', 4, 4); besoC(t); luego(() => gana(abrePaseo), 1700); } }, 2600); });
  pide('¡Lánzale la pelota cinco veces!');
}

/* ---------- 5. ¿Dónde está Cloe?: encima, debajo, dentro, detrás… ---------- */
mesaC('cdonde', '', 'f-salon', puntos('cdPts'));
// Dónde se suelta (x, y), dónde queda, capa (los muebles van en la 4) y por dónde se corta lo que tapa el mueble
const LUGARES = {
  encima: ['encima de la mesa', [23, 54], [23, 55], 6], debajo: ['debajo de la mesa', [23, 88], [23, 89], 3], dentro: ['dentro de la caja', [78, 80], [78, 82], 6, 'inset(0 0 30% 0)'],
  detras: ['detrás de la planta', [84, 42], [77, 47], 3], sillon: ['encima del sillón', [42, 36], [42, 36], 6], delante: ['delante del sillón', [53, 66], [53, 66], 7],
};
const CD = { r: 0 };
function abreDonde() {
  ir('cdonde'); plop(); CD.r = 0; CD.l = mezcla(Object.keys(LUGARES)); const t = $('#cdondeT'); t.innerHTML = '';
  nuevoC(img('o-sillon'), 'cmue', t, 42, 42, 38); nuevoC(img('o-planta'), 'cmue', t, 86, 40, 28); nuevoC(img('o-mesa'), 'cmue', t, 23, 83, 44); nuevoC(img('o-caja'), 'cmue', t, 78, 82, 36); sigueDonde('');
}
function sigueDonde(a) {
  verPuntos('cdPts', CD.r, 6); C_.ocupado = false; const t = $('#cdondeT'), p_ = $('#cdondeP'); t.querySelectorAll('.cmini').forEach(o => o.remove()); p_.innerHTML = ''; const L = LUGARES[CD.l[CD.r]], o = nuevoC(img('perfil'), 'cutil gr', p_); o.dataset.k = 'cloe'; nuevoC(L[0], 'cletr', p_);
  arrastraC(o, t, (x, y) => {
    const [k, d] = Object.keys(LUGARES).map(k => [k, Math.hypot(LUGARES[k][1][0] - x, LUGARES[k][1][1] - y)]).sort((q, w) => q[1] - w[1])[0]; if (d > 20) return; const M = LUGARES[k], u = nuevoC(img('perfil'), 'cmini', t, ...M[2], 22); u.style.zIndex = M[3]; if (M[4]) u.style.clipPath = M[4]; C_.ocupado = true; o.style.visibility = 'hidden';
    if (k !== CD.l[CD.r]) { mal(); di(`Cloe está ${M[0]}. ¡Prueba otra vez!`); luego(() => { u.remove(); o.style.visibility = ''; C_.ocupado = false; }, 2600); return; }
    bien(); brincaC(u.firstChild); chispasC(t, ...M[2], ['e-estrella']); ladra(1); di(`¡Eso es! Cloe está ${M[0]}.`); luego(() => { if (++CD.r >= 6) { verPuntos('cdPts', 6, 6); gana(abreDonde); } else sigueDonde(''); }, 3200); });
  pide(`Pon a Cloe ${L[0]}.`, a);
}

/* ---------- 6. Cloe dice: recordar lo que hace ---------- */
mesaC('cdice', '', 'f-parque', puntos('ciPts'));
const POSES = [['sentada', '¡Sentada!', 523, '#ff9ec7'], ['tumbada', '¡Tumbada!', 659, '#8fd3ff'], ['depie', '¡De pie!', 784, '#b9e88a'], ['besito', '¡Un besito!', 988, '#ffd94a']];
const CI = { l: [], i: 0 };
function abreDice() {
  ir('cdice'); plop(); CI.l = [Math.random() * 4 | 0]; const t = $('#cdiceT'), p_ = $('#cdiceP'); t.innerHTML = p_.innerHTML = ''; CI.f = nuevoC('', 'cfoto', t, 50, 50, 84);
  POSES.forEach((q, i) => { const b = document.createElement('button'); b.className = 'cpose'; b.dataset.i = i; b.style.background = q[3]; b.setAttribute('aria-label', q[1]); b.innerHTML = img('p-' + q[0]); b.onclick = () => tocaDice(i); p_.appendChild(b); }); otraDice('Mira bien lo que hace Cloe. ', 3000);
}
const muestraDice = i => { const q = POSES[i]; CI.f.innerHTML = img('p-' + q[0]); CI.f.style.background = q[3]; brincaC(CI.f.firstChild); nota(q[2], 0, .5); };
function otraDice(a, ms) { let u; do { u = Math.random() * 4 | 0; } while (u === CI.l.at(-1)); CI.l.push(u); verPuntos('ciPts', CI.l.length - 2, 4); ensenaDice(a, ms); }
function ensenaDice(a, ms) {
  C_.ocupado = true; CI.i = 0; $('#cdiceP').classList.add('quieto'); if (a) di(a); CI.f.innerHTML = img('perfil', 'cdentro'); CI.f.style.background = '#ffffffb0'; C_.di = 'Ahora tú. ¿Qué ha hecho Cloe?';
  CI.l.forEach((i, n) => { luego(() => { muestraDice(i); di(POSES[i][1]); }, ms + n * 1300); luego(() => { CI.f.innerHTML = ''; }, ms + n * 1300 + 1100); });
  luego(() => { C_.ocupado = false; $('#cdiceP').classList.remove('quieto'); CI.f.innerHTML = '<b>?</b>'; CI.f.style.background = '#ffffffd0'; di('¡Ahora tú!'); }, ms + CI.l.length * 1300);
}
function tocaDice(i) {
  if (C_.ocupado) return; audio(); muestraDice(i); if (i !== CI.l[CI.i]) { mal(); ensenaDice('¡Uy! Míralo otra vez.', 2200); return; } di(POSES[i][1]);
  if (++CI.i < CI.l.length) return; C_.ocupado = true; luego(() => { bien(); chispasC($('#cdiceT'), 50, 50); if (CI.l.length >= 5) { verPuntos('ciPts', 4, 4); gana(abreDice); } else otraDice(una(['¡Muy bien! ', '¡Genial! ', '¡Eso es! ']), 1700); }, 900);
}

/* ---------- 7. El día de Cloe: ordenar mañana, mediodía, tarde y noche ---------- */
mesaC('cdia', '', 'f-salon', puntos('cePts'));
const DIA = [['d-desayuno', 8, 'Por la mañana, Cloe desayuna.', 'mañana', '#ffe08a'], ['d-paseo', 12, 'A mediodía, sale a pasear.', 'mediodía', '#8fd3ff'], ['d-juego', 5, 'Por la tarde, juega con la pelota.', 'tarde', '#ffb35c'], ['d-noche', 10, 'Por la noche, se va a dormir.', 'noche', '#7a78d8']];
const relojC = h => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#fff" stroke="#2b2140" stroke-width="7"/>${Array.from({ length: 12 }, (_, i) => giro('<path d="M50 12v7" stroke="#2b2140" stroke-width="4" stroke-linecap="round"/>', i * 30, 50, 50)).join('')}<path d="M50 50V22" stroke="#2b2140" stroke-width="5" stroke-linecap="round"/>${giro('<path d="M50 50V31" stroke="#e8283c" stroke-width="7" stroke-linecap="round"/>', h * 30, 50, 50)}<circle cx="50" cy="50" r="5" fill="#2b2140"/></svg>`;
const CE = { i: 0 };
function abreDia() {
  ir('cdia'); plop(); CE.i = 0; C_.ocupado = false; verPuntos('cePts', 0, 4); const t = $('#cdiaT'), p_ = $('#cdiaP'); t.innerHTML = ''; p_.innerHTML = '';
  mezcla([0, 1, 2, 3]).forEach((k, n) => { const b = document.createElement('button'); b.className = 'co cpola'; b.dataset.k = k; b.innerHTML = img(DIA[k][0]); b.setAttribute('aria-label', DIA[k][2]); enPct(b, n % 2 ? 73 : 27, n < 2 ? 26 : 75, 44); b.style.rotate = azar(-4, 4) + 'deg'; b.onclick = () => tocaDia(k, b); t.appendChild(b); });
  for (const d of DIA) { const h = nuevoC(relojC(d[1]) + `<span>${d[3]}</span>`, 'chora', p_); h.style.setProperty('--c', d[4]); } p_.children[0].classList.add('toca'); pide('¿Qué hace Cloe primero, por la mañana?', '¡Ordena el día de Cloe! ');
}
const PREG_DIA = ['¿Qué hace Cloe primero, por la mañana?', '¿Y a mediodía?', '¿Y por la tarde?', '¿Y por la noche?'];
function tocaDia(k, b) {
  if (C_.ocupado || b.classList.contains('puesta')) return; audio(); if (k !== CE.i) { mal(); b.classList.remove('no-es2'); void b.offsetWidth; b.classList.add('no-es2'); di('Eso lo hace más tarde. ' + PREG_DIA[CE.i]); return; }
  C_.ocupado = true; bien(); b.classList.add('puesta'); const h = $('#cdiaP').children[k]; h.classList.remove('toca'); h.classList.add('hecha'); h.insertAdjacentHTML('beforeend', img(DIA[k][0])); di(DIA[k][2]); CE.i++; verPuntos('cePts', CE.i, 4);
  luego(() => { C_.ocupado = false; if (CE.i >= 4) return gana(abreDia); $('#cdiaP').children[CE.i].classList.add('toca'); pide(PREG_DIA[CE.i]); }, 3000);
}

/* ---------- 8. Puzle con sus fotos (usa el juego de puzles) ---------- */
const FOTOS_C = ['z-1', 'z-2', 'z-3', 'z-4', 'z-5'];
async function abrePuzleC() { PADRE.puzle = 'cloes'; const c = lienzo(W, H), x = c.getContext('2d'); let f; do { f = una(FOTOS_C); } while (f === CL.ult); CL.ult = f; x.drawImage(await cargaImg(cimg(f)), 0, 0, W, H); if (donde === 'cloes' || donde === 'puzle') empiezaPuzle(c, 'Cloe'); }

/* ---------- Su mundo y su carné ---------- */
const JC = [
  ['ccuerpo', 'Su cuerpo', 'm-cuerpo', '#ffd94a', abreCuerpo], ['cmedico', 'Veterinaria', 'm-medico', '#9fe3d6', abreMedico], ['ccomer', '¿Qué come?', 'm-comer', '#ffb98a', abreComer], ['cpaseo', 'De paseo', 'm-paseo', '#b9e88a', abrePaseo],
  ['cdonde', '¿Dónde está?', 'm-donde', '#c5a3ff', abreDonde], ['cdice', 'Cloe dice', 'm-dice', '#ff9ec7', abreDice], ['cdia', 'Su día', 'm-dia', '#8fd3ff', abreDia], ['puzle', 'Puzle', 'm-puzle', '#ffcf70', () => { plop(); abrePuzleC(); }],
];
pantalla('cloes', '#7cc7e8', 'Cloe', '<div class="rueda"><button id="cHola" aria-label="Mi carné"></button><div class="rejilla" id="cLista"></div></div>');
const huellasC = () => JC.map(j => `<i class="${CL.includes(j[0]) ? 'si' : ''}">${img('e-huella')}</i>`).join('');
function pintaCloes() { $('#cHola').innerHTML = `${img('tumba')}<span><b>${CL.length >= JC.length ? '¡Mi carné!' : 'Mi carné'}</b><em>${huellasC()}</em></span>`; $('#cLista').innerHTML = JC.map((j, i) => `<button class="carta cjue${CL.includes(j[0]) ? ' hecha' : ''}" data-i="${i}" style="background:${j[3]}">${img(j[2])}<span>${j[1]}</span></button>`).join(''); }
function abreCloes(callada) { PADRE.puzle = 'puzles'; ir('cloes'); pintaCloes(); pintaCloes2(); if (callada === true) return; plop(); ladra(); luego(() => di('¡Hola, soy Cloe! ¿A qué jugamos?'), 550); }
$('#cLista').onclick = ev => { const b = ev.target.closest('.cjue'); if (b) { audio(); JC[b.dataset.i][4](); } };
$('#cHola').onclick = () => abreCarne();
function hechoCloe(id) { if (JA_ID.includes(id)) return hechoAnima(id); if (!CL.includes(id)) { CL.push(id); poner('pin_cloe', JSON.stringify([...CL])); CL.nueva = CL.length === JC.length; pintaCloes(); } }
PADRE.ccarne = 'cloes';
pantalla('ccarne', '#7cc7e8', 'Mi carné', '<div class="zona" id="ccarneZ"></div>');
function abreCarne() {
  ir('ccarne'); audio(); const ya = CL.length >= JC.length; $('#ccarneZ').innerHTML = `<div class="ccar${ya ? ' ya' : ''}"><h3>${ya ? 'Cuidadora de Cloe' : 'Carné de Cloe'}</h3>${img('p-besito')}<b>${NOMBRE.toUpperCase()}</b><em>${huellasC()}</em>${ya ? img('e-medalla', 'cmed') : ''}</div>`;
  if (ya) { bien(); chispasC($('.ccar'), 50, 45, ['e-corazon', 'e-estrella'], 16); ladra(); luego(() => di(`¡Enhorabuena, ${NOMBRE}! ¡Eres la mejor amiga de Cloe!`), 600); } else { plop(); di('Juega con Cloe y llena tu carné de huellas.'); }
}
