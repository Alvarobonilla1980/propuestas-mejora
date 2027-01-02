// «Saltos» y «Parejas» con el mando de la tele. Se carga el último, encima del juego de siempre (pintar/), que no se toca.
// Juego.java avisa de cada botón con mando('ok'|'izq'|'der'|'arr'|'aba'|'atras', true al apretar y false al soltar).
'use strict';
flechas = false;                       // con un mando no se pueden apretar dos botones a la vez: la perrita corre sola
document.documentElement.classList.add('tele');
{ const s = document.createElement('style'); s.textContent = `
.tele *{cursor:none}.tele .vuelve,.tele #saModo,.tele #prArbol,.tele #saDedo{display:none!important}
.tele .barra{padding-left:5vw;padding-right:5vw}.tele #saltos .rueda{padding:0 4vw}
.tele #parejas{padding-bottom:3.5vh}.tele .cartas .foco{outline-width:5px!important;box-shadow:0 0 0 10px #7c3aed!important;border-radius:16px}
.tele #teMenu .barra{padding-top:22px}
#teLista{display:flex;justify-content:center;align-items:center;gap:60px;height:100%}#teLista .jue{width:46vh;height:50vh;margin:0}#teLista .jue span{font-size:34px}
.tele #saLista{display:grid;grid-template-columns:repeat(3,auto);justify-content:center;gap:26px 32px;padding:22px 12px}
.tele #saLista .mundo{width:33vh;height:33vh;margin:0}
.tele .foco{outline:7px solid #fff!important;box-shadow:0 0 0 13px #7c3aed!important;transform:scale(1.07);z-index:3}.tele #prRegalo.foco{outline:0!important;box-shadow:none!important}
#teAyuda{position:fixed;left:0;right:0;bottom:3.2vh;text-align:center;font:700 22px/1.3 inherit;color:#2b2140;pointer-events:none}#teAyuda span{background:#fff;border-radius:99px;padding:5px 22px}#teAyuda[hidden]{display:none}`; document.head.appendChild(s); }
// 4K o no, la tele va justa de memoria y de fuerza: el dibujo a tamaño normal
mideSalto = () => { const z = $('#saZona'), c = $('#saC'), q = Math.min(1.25, devicePixelRatio || 1); c.width = z.clientWidth * q; c.height = z.clientHeight * q; };
const diDedo = di; di = t => diDedo(t && t.replace('¡Toca la pantalla para saltar!', '¡A saltar!').replace(' ¡Un premio para tu árbol!', ''));
const ayuda = document.createElement('div'); ayuda.id = 'teAyuda'; ayuda.innerHTML = '<span></span>'; document.body.appendChild(ayuda);
const premio = () => !$('#premio').classList.contains('no');
let foco = null;
const sePuede = b => !b.disabled && b.offsetParent !== null && !b.closest('.no');
const botones = () => [...(premio() ? $('#premio') : $('.p.ver')).querySelectorAll('button')].filter(sePuede);
function pon(b) { if (foco) foco.classList.remove('foco'); foco = b || null; if (foco) { foco.classList.add('foco'); foco.scrollIntoView({ block: 'nearest' }); } }
// Los juegos que van en la tele, con el dibujo y el color de la portada de siempre
const DE_TELE = { saltos: ['Saltos', () => abreSaltos()], parejas: ['Parejas', () => abreParejas()] };
pantalla('teMenu', '#8fd3ff', 'Juego Sofía', `<div class="zona"><div id="teLista">${Object.entries(DE_TELE).map(([k, [n]]) => { const m = MENU.find(q => q[0] === n); return `<button class="carta jue" data-k="${k}" aria-label="${n}" style="background:${m[1]}"><img alt="" src="${aUrl(m[2])}"><span>${n}</span></button>`; }).join('')}</div></div>`);
let ultimo = 'saltos';
const juega = k => { ultimo = k; DE_TELE[k][1](); };
$('#teLista').onclick = ev => { const b = ev.target.closest('button'); if (b) juega(b.dataset.k); };
function abreMenu() { ir('teMenu'); plop(); di('¿A qué jugamos?'); pon($(`#teLista [data-k="${ultimo}"]`)); }
/** Tiene que haber siempre uno elegido: en Saltos, el primer mundo que falte por terminar; en Parejas, la primera carta. */
function repasa() {
  const s = premio() || donde !== 'salto', l = s ? botones() : []; if (!s) pon(null); else if (!l.includes(foco)) pon(premio() ? l[0] : l.find(b => b.classList.contains('mundo') && !b.classList.contains('hecha')) || l.find(b => b.classList.contains('mundo') || b.classList.contains('vuelta')) || l[0]);
  if (premio() && $('#prTxt').textContent === '¡Toca tu regalo!') $('#prTxt').textContent = '¡Pulsa OK para abrirlo!'; if (premio() && $('#prTxt').textContent === '¡Para tu árbol!') $('#prTxt').textContent = '¡Muy bien!';
  const t = premio() ? '' : donde === 'salto' && SA && SA.t < 9 && !SA.saltos ? 'Pulsa OK para saltar. Otra vez en el aire, salto doble' : donde === 'teMenu' ? 'Elige con las flechas y pulsa OK' : '';
  ayuda.hidden = !t; if (t && ayuda.firstChild.textContent !== t) ayuda.firstChild.textContent = t;
}
function mueve(dx, dy) {   // el botón más cercano en esa dirección
  const a = foco && foco.getBoundingClientRect(); if (!a) return repasa(); let m = null, d = 1e9;
  for (const b of botones()) { if (b === foco) continue; const r = b.getBoundingClientRect(), x = r.left + r.width / 2 - a.left - a.width / 2, y = r.top + r.height / 2 - a.top - a.height / 2, av = x * dx + y * dy, la = Math.abs(x * dy) + Math.abs(y * dx); if (av < 12 || (dx && la > a.height / 2)) continue; const k = av + la * 2.5; if (k < d) { d = k; m = b; } }
  if (m) { pon(m); nota(660, 0, .08, .07); }
}
const barra = baja => dispatchEvent(new KeyboardEvent(baja ? 'keydown' : 'keyup', { key: ' ' }));
// Tras el premio: en Saltos, a elegir mundo; en los demás, a elegir juego
const aElegir = () => { cierraPremio(); if (donde === 'salto') abreSaltos(); else abreMenu(); };
function mando(k, baja) {
  if (k === 'atras') { if (!baja) return; if (premio()) aElegir(); else if (donde === 'salto') { barra(false); calla(); abreSaltos(); } else if (donde === 'teMenu') AppSofia.sal(); else { calla(); abreMenu(); } return repasa(); }
  if (donde === 'salto' && !premio()) { if (k === 'ok' || k === 'arr') { audio(); barra(baja); } return; }
  if (!baja) return;
  if (k === 'ok') { repasa(); if (foco) foco.click(); } else mueve(k === 'izq' ? -1 : k === 'der' ? 1 : 0, k === 'arr' ? -1 : k === 'aba' ? 1 : 0);
  repasa();
}
$('#prCasa').onclick = aElegir;
// Al salir de la app, el juego se queda quieto
document.addEventListener('visibilitychange', () => { if (document.hidden) { barra(false); calla(); } });
setInterval(repasa, 150); { const k = location.hash.slice(1); if (Object.hasOwn(DE_TELE, k)) juega(k); else abreMenu(); }
