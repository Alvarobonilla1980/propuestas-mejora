/* La cara de SOFIA en la tele y lo que hace con cada orden. Android (Principal.java) avisa con llega({...}). */
'use strict';
const $ = i => document.getElementById(i), A = window.AppSofia;
let est = 'quieta', niv = 0;
const E = { get estado() { return est; }, set estado(v) { if (v !== est) { est = v; bola(); } }, get nivel() { return niv; }, set nivel(v) { if (v !== niv) { niv = v; $('bola').style.transform = v ? 'scale(' + (1 + v * .3).toFixed(3) + ')' : ''; } }, ultimo: '', espera: null, id: 0, tarjeta: '', fallos: 0, probando: 0, fuera: false, pico: 0, despierta: false, vuelta: 30000, hora: '', av: '' };
const lee = (k, d) => { try { const v = JSON.parse(localStorage.getItem('sofia_' + k)); return v === null ? d : v; } catch (e) { return d; } };
const guarda = (k, v) => { try { localStorage.setItem('sofia_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
let notas = lee('notas', []), avisos = lee('avisos', []), forma = lee('forma', 1), pruebas = {};
const elige = l => l[Math.floor(Math.random() * l.length)], dos = n => String(n).padStart(2, '0');

// ---------- Hablar y escuchar ----------
/** di(texto, opciones): sigue = al acabar vuelve a escuchar; luego = qué hacer al acabar. */
function di(t, o) {
  o = o || {}; E.pide = 0; E.ultimo = t; E.estado = 'habla'; E.nivel = 0; const id = ++E.id;
  aPanel(); subtitula(t);
  E.alFin = () => { E.alFin = null; if (E.estado === 'habla') { E.estado = 'quieta'; ilumina(1e9); } if (o.luego) o.luego(); else if (o.sigue && !E.fuera && !E.lejos) escucha(); };
  clearTimeout(E.reloj); E.mudo = false; E.reloj = setTimeout(() => { if (E.id === id && E.alFin) E.alFin(); }, 2500 + t.length * 110);   // por si la voz no avisa
  A.di(t, id);
}
// Lo que dice, a trozos y encendiéndose palabra a palabra. Android avisa de por dónde va la voz; si no avisa, se calcula.
const SUB = { t: '', l: [], k: -1, y: -1, t0: 0, real: false };
function subtitula(t) {
  const l = []; let a = 0; while (a < t.length) { const r = t.length - a, m = r > 95 && r < 150 ? Math.ceil(r / 2) + 10 : 95; let b = Math.min(t.length, a + m); if (b < t.length) { const x = t.slice(a, b), p = Math.max(x.lastIndexOf('. '), x.lastIndexOf('? '), x.lastIndexOf('! ')), q = x.lastIndexOf(', '), e = x.lastIndexOf(' '); b = a + (p > 30 ? p + 2 : q > 45 ? q + 2 : e > 0 ? e + 1 : m); } l.push([a, b]); a = b; }
  Object.assign(SUB, { t, l, k: -1, y: -1, t0: Date.now(), real: false }); ilumina(0); clearInterval(SUB.reloj);
  SUB.reloj = setInterval(() => { if (E.estado !== 'habla') return clearInterval(SUB.reloj); if (!SUB.real) ilumina((Date.now() - SUB.t0 - 400) / 68); }, 150);
}
function ilumina(n) {
  const t = SUB.t, D = $('dice'); n = Math.max(0, Math.min(t.length, n)); while (n && n < t.length && t[n] !== ' ') n++;
  let k = SUB.l.findIndex(x => n < x[1]); if (k < 0) k = SUB.l.length - 1; if (k < 0 || (k === SUB.k && n === SUB.y)) return;
  const [a, b] = SUB.l[k]; if (k !== SUB.k) { D.textContent = ''; D.className = b - a > 62 ? 'largo' : ''; D.append('', document.createElement('span')); } SUB.k = k; SUB.y = n;
  const m = Math.max(a, n); D.firstChild.data = t.slice(a, m); D.lastChild.textContent = t.slice(m, b);
}
function calla() { E.pide = 0; clearTimeout(E.reloj); E.alFin = null; E.id++; A.calla(); E.estado = 'quieta'; }
function escucha(f) {
  aPanel();
  E.pide = 0; clearTimeout(E.reloj); E.alFin = null; E.id++; E.estado = 'espera'; E.pico = 0; $('oido').textContent = 'Preparando el micrófono…'; $('dice').textContent = $('dice').className = '';
  A.escucha(f || forma);
}
const SIG = { 1: 2, 2: 3 };
function noOido(cod, f) {
  E.estado = 'quieta'; E.nivel = 0; $('oido').textContent = '';
  if (E.probando) { apuntaPrueba(f || E.probando, 'no · código ' + cod); return; }
  const silencio = cod === 6 || cod === 7 || cod === 53;
  if (cod === 1 || cod === 2 || cod === 4) return di('Para entenderte necesito internet, y ahora no tengo. Mira el wifi de la tele.');
  if (silencio) E.fallos++;
  // No hay micrófono por aquí, o van dos silencios seguidos sin que se mueva el sonido: prueba la forma siguiente.
  if ((!silencio || (E.fallos >= 2 && E.pico < .15)) && SIG[f]) {
    forma = SIG[f]; E.fallos = 0;
    if (!silencio) return escucha();
    return di('No te oigo bien. Voy a probar con otro micrófono. Háblame ahora.', { sigue: true });
  }
  if (silencio) { if (E.fallos >= 2) { forma = 1; } return di(E.fallos > 1 ? 'Sigo sin oírte. Habla cerca del mando, o usa el botón Escribir.' : 'No te he oído. Pulsa OK y habla cerca del mando.'); }
  forma = 1; di('No consigo usar el micrófono de la tele. Puedes usar Escribir. Entra también en Opciones, Probar micro, y haz una foto de la pantalla.');
}
window.llega = d => {
  if (d.tecla || d.oido || d.recado || d.error || d.fuera) INTRO.quita();
  if (d.recado) { E.lejos = true; E.probando = 0; calla(); d = { oido: d.recado, forma: 0 }; } else if (d.tecla) E.lejos = false;   // del iPhone: al acabar no se queda escuchando por el mando
  if ('tecla' in d) return tecla(d.tecla);
  if ('fin' in d) { if (d.fin === E.id && E.alFin) { clearTimeout(E.reloj); E.alFin(); } return; }
  if ('va' in d) { if (d.id === E.id && E.estado === 'habla') { SUB.real = true; if (E.mudo !== !d.va) { E.mudo = !d.va; bola(); } clearTimeout(E.reloj); E.reloj = setTimeout(() => { if (E.id === d.id && E.alFin) E.alFin(); }, 15000); ilumina(d.va); }  return; }   // 0: está preparando la voz
  if ('fuera' in d) { E.fuera = d.fuera; P.min = -1; if (d.fuera) { E.pide = 0; if (E.estado !== 'habla') E.estado = 'quieta'; } else { mira(); vuelve(); } bola(); return; }
  if ('estrena' in d) { if (E.estado === 'quieta' && !E.pide && !E.fuera) di('¡Hola! Ya tengo mi voz nueva. ¿A que mola?'); if (E.tarjeta === 'opciones') opciones(); return; }
  if ('voz' in d) { if (E.tarjeta === 'prueba') prueba(); return; }
  if ('listo' in d) { E.estado = 'escucha'; if (conIA()) preparaIA(); $('oido').textContent = 'Te escucho, habla al mando…'; return; }
  if ('nivel' in d) { E.nivel = d.nivel; E.pico = Math.max(E.pico, d.nivel); return; }
  if ('pensando' in d) { E.estado = 'piensa'; E.nivel = 0; $('dice').textContent = 'Déjame pensar…'; $('dice').className = ''; return; }
  if ('parcial' in d) { $('oido').textContent = '«' + d.parcial + '»'; return; }
  if ('error' in d) return noOido(d.error, d.forma);
  if ('oido' in d) {
    const otra = d.mas && d.mas.length && !(E.espera && E.espera.texto) ? mejor([d.oido].concat(d.mas), lista(), !!E.espera) : d.oido; $('oido').textContent = '«' + otra + '»'; E.fallos = 0;
    if (E.probando) return apuntaPrueba(d.forma, 'FUNCIONA · «' + d.oido + '»', true);
    if (d.forma) { forma = d.forma; guarda('forma', forma); }
    hazlo(otra);
  }
};

// ---------- Tarjeta de la derecha ----------
function tarjeta(id, t, l) {
  E.tarjeta = t ? id : ''; const x = $('tarjeta'); x.hidden = !t; verPanel(!t); x.className = id === 'prueba' ? 'junta' : ''; x.textContent = ''; if (!t) return;
  const h = document.createElement('h2'); h.textContent = t; x.appendChild(h);
  l.forEach(f => { const p = document.createElement('p'); if (Array.isArray(f)) { const i = document.createElement('i'); i.textContent = f[0] + ' '; p.appendChild(i); p.appendChild(document.createTextNode(f[1])); } else p.textContent = f; x.appendChild(p); });
}
const verNotas = () => tarjeta('notas', 'Notas', notas.length ? notas.slice(-8).map((n, i) => [notas.length - Math.min(8, notas.length) + i + 1 + '.', n]) : ['No hay ninguna']);
const AYUDA = ['«Pon música de Estopa»', '«Abre Netflix»', '«Sube el volumen»', '«Apunta comprar pan»', '«Avísame en diez minutos»', '«¿Qué tal el día?»', '«¿Por qué el cielo es azul?»', '«Abre el Juego Sofía»', '«Disfrázate de pirata»', '«Ábrete al encender la tele»'];

// ---------- Prueba del micrófono ----------
function apuntaPrueba(f, r, bien) { E.probando = 0; pruebas[f] = r; if (bien) { forma = f; guarda('forma', f); } E.estado = 'quieta'; $('oido').textContent = ''; prueba(); di(bien ? 'Te he oído. Usaré esta forma.' : 'Por aquí no te oigo. Prueba otra.'); }
function prueba() {
  let d = {}; try { d = JSON.parse(A.datos()); } catch (e) { }
  tarjeta('prueba', 'Prueba del micrófono · SOFÍA ' + (d.version || ''), [['Tele:', (d.modelo || '?') + ' · Android ' + (d.android || '?')], ['Memoria:', (d.ram || '?') + ' MB · ' + (d.chip || '')],
    ['Servicios de voz:', (d.servicios || []).join(', ') || 'ninguno'], ['Normal / ventana:', (d.normal ? 'sí' : 'no') + ' / ' + (d.ventana || 'no')], ['Permiso / micro propio:', (d.permiso ? 'sí' : 'no') + ' / ' + (d.micro ? 'sí' : 'no')],
    ['Voz de niña:', txtNina(true)], ['Voz de la tele:', d.voz ? 'sí' : 'no · ' + (d.motor || 'sin motor')], ['Micro 1:', pruebas[1] || 'sin probar'], ['Micro 2:', pruebas[2] || 'sin probar'], ['Micro 3:', pruebas[3] || 'sin probar']]);
  ponBotones();
}
function probar(f) { E.probando = f; escucha(f); }

// ---------- Opciones, y abrirse al encender la tele ----------
// A.arranque(-1 mirar, 0 quitar, 1 poner) -> 0 quitado, 1 puesto, 2 falta el permiso de la tele, 3 esta tele no deja darlo
const TXT_ARR = ['Ahora: no.', 'Ahora: sí.', 'Falta el permiso de la tele.', 'Esta tele no deja dar el permiso.'];
const nina = n => { try { return JSON.parse(A.nina(n)) || {}; } catch (e) { return { estado: 5 }; } };
function txtNina(largo) { const n = nina(-1), t = n.red === 1 ? 'por internet (Marta)' : (largo && n.red > 1 ? n.red === 2 ? 'Marta, mañana más · ' : 'Marta sin saldo · ' : '') + ['no está; la traeré de internet', 'bajando, ' + n.ciento + ' %', 'preparándose', 'lista', 'esta tele va justa para ella', 'esta tele no puede con ella'][n.estado] || '?'; return (n.quiere === false ? 'quitada' : t) + (largo && n.lento ? ' · ×' + n.lento : ''); }
function ponNina(si) {
  const n = nina(si ? 1 : 0); if (E.tarjeta === 'opciones') opciones();
  di(!si ? 'Vale, hablo con la voz de la tele.' : n.red === 1 || n.red === -1 || n.estado === 3 || n.estado === 2 ? '¡Hola! Esta es mi voz. ¿Te gusta?' : n.estado === 5 ? 'Esta tele no puede con mi voz nueva.' : 'Estoy trayendo mi voz nueva. Te aviso cuando la tenga.');
}
function opciones() {
  tarjeta('opciones', 'Opciones', [['Abrirme al encender la tele.', TXT_ARR[A.arranque(-1)]], ['Mi voz de niña:', txtNina() + '.'], ['Salvapantallas:', lee('salva', false) ? 'puesto.' : 'quitado mientras estoy yo.'], 'La tele pide un permiso llamado «Mostrar sobre otras apps». Si te lo pido, busca SOFÍA en la lista y actívalo. Luego vuelve con Atrás.', 'Lo de abrirme al encender se quita aquí mismo.']); ponBotones();
}
function ponArranque(si) {
  const r = A.arranque(si ? 1 : 0); E.esperaArr = r === 2; opciones();
  di(r === 1 ? 'Hecho. Me abriré al encender la tele.' : r === 2 ? 'Falta un permiso. Busca SOFÍA en la lista, actívalo y vuelve con Atrás.' : r === 3 ? 'Tu tele no me deja pedir ese permiso.' : 'Vale. Ya no me abriré al encender la tele.');
}
/** Al volver de los ajustes de la tele. */
function vuelve() {
  if (E.esperaSiri) { E.esperaSiri = false; verSiri(); di(siri(-1).permiso ? 'Hecho. Ya puedes llamarme con cualquier app delante.' : 'Todavía falta el permiso.'); return; }
  if (!E.esperaArr) return; E.esperaArr = false; const r = A.arranque(-1); opciones();
  di(r === 1 ? 'Hecho. Me abriré al encender la tele.' : 'Todavía falta el permiso. Inténtalo otra vez en Opciones.');
}

// ---------- Siri ----------
// A.siri(-1 mirar, 0 quitar, 1 poner, 2 pedir el permiso) -> {si, permiso, url}
const siri = n => { try { return JSON.parse(A.siri(n)) || {}; } catch (e) { return {}; } };
function verSiri() {
  const s = siri(-1), B = MENUS.siri; B.length = 0;
  const cambia = [s.si ? 'Quitar' : '📱 Poner', () => { const x = siri(s.si ? 0 : 1); verSiri(); di(!x.si ? 'Quitado. Ya no escucho al iPhone.' : x.url ? 'Apunta con la cámara del iPhone al cuadro y sigue los pasos.' : 'No tengo red. Mira el wifi de la tele.'); }]; if (!s.si) B.push(cambia);   // «Quitar» va al final, para no darle sin querer
  if (s.si && !s.permiso) B.push(['Dar permiso', () => { E.esperaSiri = true; siri(2); }]); B.push(['Volver', () => atras()]); if (s.si) B.push(cambia);
  tarjeta('siri', 'Siri y SOFÍA', !s.si ? ['Dile «Oye Siri» a tu iPhone y él me lo cuenta a mí por el wifi de casa.', 'El iPhone y la tele tienen que estar en el mismo wifi.', 'Pulsa Poner para empezar.']
    : !s.url ? ['No tengo red. Mira el wifi de la tele y vuelve a entrar aquí.'] : ['1. Apunta al cuadro con la cámara del iPhone.', '2. Abre la página y sigue los pasos.', s.permiso ? 'Lo puedes usar también con otra app delante.' : 'Para usarlo con otra app delante, como Netflix, pulsa «Dar permiso».', 'No compartas el cuadro: quien lo tenga y esté en tu wifi puede mandarme cosas.']);
  if (s.url) {
    const q = qrcode(0, 'M'); q.addData(s.url); q.make(); const n = q.getModuleCount(), c = document.createElement('canvas'), k = 8, x = c.getContext('2d'); c.width = c.height = (n + 8) * k; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.width); x.fillStyle = '#000';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect((j + 4) * k, (i + 4) * k, k, k); $('tarjeta').insertBefore(c, $('tarjeta').children[1]);
  }
  hay = ''; ponBotones();
}

// ---------- Avisos ----------
const cuanto = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), g = s % 60, l = []; if (h) l.push(h + (h > 1 ? ' horas' : ' hora')); if (m) l.push(m + (m > 1 ? ' minutos' : ' minuto')); if (g && !h) l.push(g + (g > 1 ? ' segundos' : ' segundo')); return l.join(' y ') || 'nada'; };
const reloj = (h, m) => h + ':' + dos(m);
function mira() {
  const a = new Date(), t = a.getTime(); { const h = reloj(a.getHours(), a.getMinutes()); if (h !== E.hora) $('hora').textContent = E.hora = h; }
  latePanel();
  const ya = avisos.filter(x => x.t <= t);
  if (ya.length && E.estado !== 'escucha' && E.estado !== 'espera' && E.estado !== 'piensa' && E.estado !== 'habla') {
    avisos = avisos.filter(x => x.t > t); guarda('avisos', avisos);
    di(ya.map(x => t - x.t > 90000 ? 'El aviso de las ' + reloj(new Date(x.t).getHours(), new Date(x.t).getMinutes()) + (x.x ? ', ' + x.x : '') + ', ya ha pasado.' : x.x ? 'Aviso: ' + x.x + '.' : '¡Ya es la hora! Se ha cumplido el aviso.').join(' '));
  }
  const s = avisos.slice(0, 3).map(x => { const q = Math.max(0, Math.ceil((x.t - t) / 1000)), h = Math.floor(q / 3600); return '⏰ ' + (h ? h + ':' : '') + dos(Math.floor(q % 3600 / 60)) + ':' + dos(q % 60) + ' ' + x.x; });
  const d = !!avisos.length || !lee('salva', false); if (d !== E.despierta) A.despierta(E.despierta = d);   // con SOFÍA delante no sale el salvapantallas, salvo que se pida; con un aviso puesto, nunca
  if (s.join() !== E.av) { E.av = s.join(); $('avisos').textContent = ''; s.forEach(x => { const e = document.createElement('span'); e.textContent = x; $('avisos').appendChild(e); }); }
}

// ---------- El tiempo y Wikipedia ----------
/** Pide algo a internet. Si entretanto pulsas OK, Atrás o sales, la respuesta ya no cuenta. */
function busca(promesa, bien) {
  aPanel();
  clearTimeout(E.reloj); E.alFin = null; E.id++; A.calla(); E.estado = 'piensa'; $('dice').textContent = 'Déjame pensar…'; $('dice').className = ''; const n = E.pide = Date.now() + Math.random();
  const si = f => x => { if (E.pide === n) { E.estado = 'quieta'; f(x); } };
  promesa.then(si(bien)).catch(si(e => di(e && e.noEsta ? e.noEsta : 'Ahora no tengo internet, o el servicio no contesta. Prueba en un rato.')));
}
const ciudad = () => lee('ciudad', null);
function dicePrevision(l, dia, recuerda) {
  busca(Promise.resolve(l.lat === undefined ? buscaLugar(l.n) : l).then(x => prevision(x).then(p => [x, p])), r => {
    const x = r[0]; if (recuerda) { guarda('ciudad', x); P.p = null; datosPanel(true); } const q = cuentaTiempo(x, r[1], dia);
    tarjeta('tiempo', 'El tiempo en ' + x.n, q.filas); pieTarjeta('Datos: Open-Meteo.com'); di(q.dice);
  });
}
function pideCiudad(dia) { E.espera = { texto: t => dicePrevision({ n: t.replace(/^(?:en|de|vivo en|soy de)\s+/i, '') }, dia, true) }; di('¿De qué ciudad o pueblo? Me lo guardo para la próxima.', { sigue: true }); }
function pieTarjeta(t) { const s = document.createElement('small'); s.textContent = t; $('tarjeta').appendChild(s); }
function pagina() {   // el trozo que toca: entero en la tarjeta, y a la izquierda solo el título
  const a = E.art, t = a.p[a.i++], queda = a.i < a.p.length; tarjeta('wiki', a.titulo, [t]); if (t.length > 300) $('tarjeta').className = 'junta';
  if (a.foto) { const i = new Image(); i.onerror = () => i.remove(); i.src = a.foto; $('tarjeta').insertBefore(i, $('tarjeta').firstChild); }
  pieTarjeta('Wikipedia · CC BY-SA' + (queda ? ' · di «sigue» para más' : '')); return t;
}
function wiki(t, duda) {
  busca(articulo(t), a => { E.art = { titulo: a.titulo, foto: a.foto, p: trozos(a.texto), i: 0 }; charla = []; const x = pagina(); di((duda ? 'No lo sé seguro. En Wikipedia sale ' + a.titulo + '. ' : '') + x); });
}

/** Si nadie dice nada en medio minuto, vuelve el panel. */
function aPanel(ya) {
  clearTimeout(E.tPanel); if (ya) { if (E.tarjeta) tarjeta(); $('oido').textContent = ''; $('dice').className = 'reposo'; $('dice').textContent = 'Pulsa OK y háblame'; E.espera = null; verPanel(true); foco = 0; ponBotones(); return; }
  E.tPanel = setTimeout(() => { if (E.estado !== 'quieta' || E.tarjeta === 'prueba' || E.tarjeta === 'siri' || E.pide) aPanel(); else aPanel(true); }, E.vuelta);
}

// ---------- La IA ----------
let charla = [], charlaT = 0;   // las últimas tres preguntas, solo en memoria y como mucho diez minutos
const conIA = () => lee('ia', true);
/** si no: qué hacer cuando la IA no puede (sin internet, cupo del día gastado…). */
function ia(t, siNo) {
  if (Date.now() - charlaT > 6e5) charla = [];
  busca(preguntaIA(t, charla).catch(e => ({ e: e && e.ia })), r => {
    if (r.orden) return ordenIA(r.orden);
    if (typeof r !== 'string') return siNo ? siNo(r.e) : di(r.e === 'hoy' ? 'Por hoy he gastado las preguntas gratis a la IA. Mañana vuelvo a tener.' : r.e === 'espera' ? 'Vas muy deprisa. Espera un minuto y me lo repites.' : 'No me llega internet, o la IA no contesta. Prueba en un rato.');
    charla = charla.concat([[t, r]]).slice(-3); charlaT = Date.now(); E.art = null;
    tarjeta('ia', t.replace(/[a-záéíóúñ]/i, x => x.toUpperCase()), [r]); if (r.length > 320) $('tarjeta').className = 'junta'; pieTarjeta('Respuesta de una IA: puede equivocarse'); di(r);
  });
}

// Cuando no entiendo una frase, la IA puede decirme qué orden es. Solo valen estas, y ninguna borra nada.
const DE_IA = ['youtube', 'poner', 'abrir', 'volumen', 'tiempo', 'juego', 'tele', 'hora', 'fecha', 'aviso', 'apuntar', 'notas', 'avisos', 'ajustes', 'apps', 'wiki', 'cuenta'];
function ordenIA(o) { const r = entiende(o); if (r && DE_IA.indexOf(r[0]) >= 0) return HAZ[r[0]](r[1], o); di(elige(['No te he entendido bien. Dímelo de otra forma.', '¡Uy! No te he entendido. Dímelo de otra forma.'])); }

// ---------- Órdenes ----------
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
let apTxt = '', apL = []; const lista = () => { try { const x = A.apps(); if (x !== apTxt) { apL = JSON.parse(x); apTxt = x; } return apL; } catch (e) { return []; } };
function pregunta(t, si, no) { E.espera = { si, no }; di(t, { sigue: true }); }
// Se abre al momento, y se dice mientras carga
function abre(a) { di(A.abre(a.p) ? elige(['Voy a abrir ', '¡Vamos! Voy a abrir ', '¡Marchando! Voy a abrir ']) + a.n + '.' : 'No he podido abrir ' + a.n + '.'); }
function youtube(t) { di(A.youtube(t) ? elige(['Busco ', '¡Qué bien! Busco ', 'A ver… Busco ']) + t + ' en YouTube.' : 'No he podido abrir YouTube.'); }
function apunta(t) { notas.push(t); if (!guarda('notas', notas)) { notas.pop(); return di('No he podido guardar la nota.'); } verNotas(); di('Apuntado: ' + t + '.'); }

const HAZ = {
  calla() { calla(); $('oido').textContent = ''; },
  repite() { di(E.ultimo || 'Todavía no he dicho nada.'); },
  saludo() { const n = lee('nombre', ''), h = new Date().getHours(); di((h < 6 || h > 20 ? 'Buenas noches' : h < 14 ? 'Buenos días' : 'Buenas tardes') + (n ? ', ' + n : '') + elige(['. ¿Qué necesitas?', '. ¡Qué ganas de verte! ¿Qué hacemos?', '. ¿Qué te apetece?']), { sigue: true }); },
  gracias() { di(elige(['¡De nada!', '¡A ti!', '¡Para eso estoy!'])); },
  quien() { di('Soy Sofía, y vivo en tu tele. Háblame con el mando.'); },
  adios() { di(elige(['¡Hasta luego!', '¡Adiós! Vuelve pronto, ¿vale?', '¡Chao! Me voy a jugar.']), { luego: () => A.sal() }); },
  apagar() { di('Eso no me deja hacerlo la tele. Usa el botón rojo del mando.'); },
  nombre(d) { guarda('nombre', d.texto); di('¡Encantada, ' + d.texto + '!'); },
  ayuda() { tarjeta('ayuda', 'Puedes decirme', AYUDA); di('Puedo poner vídeos y música, abrir apps, decirte el tiempo, contestar preguntas, guardar notas, avisarte y abrir el Juego Sofía.'); },
  hora() { const a = new Date(), h = a.getHours(), m = a.getMinutes(); di((h % 12 === 1 ? 'Es la ' : 'Son las ') + reloj(h, m) + '.'); },
  fecha() { const a = new Date(); di('Hoy es ' + DIAS[a.getDay()] + ', ' + a.getDate() + ' de ' + MESES[a.getMonth()] + ' de ' + a.getFullYear() + '.'); },
  tiempo(d) { if (d.lugar) return dicePrevision({ n: d.lugar }, d.dia, false); const c = ciudad(); if (c) dicePrevision(c, d.dia, false); else pideCiudad(d.dia); },
  ciudad(d) { dicePrevision({ n: d.texto }, 0, true); },
  wiki(d) { wiki(d.texto); },
  duda(d, f) { if (conIA()) ia(f, () => wiki(d.texto, true)); else wiki(d.texto, true); },
  ia(d) { if (conIA()) ia(d.texto); else di('Tengo la IA quitada. Para volver a ponerla, di: pon la IA.'); },
  ponIA(d) { guarda('ia', d.si); charla = []; di(d.si ? 'IA puesta. Pregúntame lo que quieras.' : 'IA quitada. Ya no le envío ninguna pregunta.'); },
  juego(d) { calla(); if (!A.juego((d && d.cual) || '')) di('No he podido abrir el juego.'); },
  mas() { const a = E.art; if (!a && charla.length && conIA()) return ia('Cuéntame más sobre eso'); if (!a || a.i >= a.p.length) return di('¡Ya está! No tengo nada más que contar.'); di(pagina()); },
  cuenta(d) { di(d.r === 'cero' ? 'No se puede dividir entre cero.' : 'Son ' + bonito(d.r) + '.'); },
  volumen(d) {
    const v = A.volumen(-1); if (v < 0) return di('La tele no me deja cambiar el volumen. Usa el mando.');
    const q = Math.max(0, Math.min(100, 'a' in d ? d.a : v + d.mas)), r = A.volumen(q);
    di(r < 0 || (r === v && q !== v) ? 'La tele no me deja cambiar el volumen. Usa el mando.' : r === 0 ? 'Sonido quitado.' : 'Volumen al ' + r + '.');
  },
  apuntar(d) { if (d.texto) return apunta(d.texto); E.espera = { texto: apunta }; di('Dime qué apunto.', { sigue: true }); },
  notas() { verNotas(); di(notas.length ? (notas.length === 1 ? 'Tienes una nota. ' : 'Tienes ' + notas.length + ' notas. ') + notas.slice(-8).map((n, i) => notas.length - Math.min(8, notas.length) + i + 1 + ': ' + n).join('. ') + '.' : 'No tienes ninguna nota.'); },
  borrarNota(d) {
    const i = d.n < 0 ? notas.length - 1 : d.n - 1; if (!notas[i]) return di('No tengo esa nota.');
    pregunta('¿Borro «' + notas[i] + '»?', () => { notas.splice(i, 1); guarda('notas', notas); verNotas(); di('Borrada.'); });
  },
  borrarNotas() { if (!notas.length) return di('No tienes ninguna nota.'); pregunta('¿Borro todas las notas? Son ' + notas.length + '.', () => { notas = []; guarda('notas', notas); verNotas(); di('Borradas.'); }); },
  aviso(d) {
    const a = new Date(); let t;
    if (d.seg) t = a.getTime() + d.seg * 1000;
    else if (d.hora) {
      const x = new Date(a); x.setHours(d.hora[0], d.hora[1], 0, 0); if (d.manana) x.setDate(x.getDate() + 1);
      else if (x <= a && !d.hora[2] && d.hora[0] < 12 && x.getTime() + 432e5 > a.getTime()) x.setHours(x.getHours() + 12); else if (x <= a) x.setDate(x.getDate() + 1);
      t = x.getTime();
    } else return di('Dime cuándo. Por ejemplo: avísame en diez minutos.');
    avisos.push({ t, x: d.texto }); avisos.sort((x, y) => x.t - y.t); guarda('avisos', avisos); mira(); const f = new Date(t);
    di((d.seg ? 'Te aviso en ' + cuanto(d.seg) : 'Te aviso ' + (f.getDate() === a.getDate() ? 'hoy' : 'mañana') + ' a las ' + reloj(f.getHours(), f.getMinutes())) + (d.texto ? ': ' + d.texto : '') + '. No cierres SOFÍA ni apagues la tele.');
  },
  avisos() { di(avisos.length ? avisos.map(x => 'Faltan ' + cuanto(Math.max(1, Math.round((x.t - Date.now()) / 1000))) + (x.x ? ' para ' + x.x : '')).join('. ') + '.' : 'No hay ningún aviso puesto.'); },
  quitarAvisos() { const n = avisos.length; avisos = []; guarda('avisos', avisos); mira(); di(n ? 'Avisos quitados.' : 'No había ningún aviso.'); },
  prueba() { prueba(); di('Prueba los tres micrófonos y haz una foto de la pantalla.'); },
  apps() { const l = lista(); tarjeta('apps', 'Apps de la tele', l.slice(0, 12).map(a => a.n)); di('Hay ' + l.length + '. Di, por ejemplo: abre ' + (l[0] ? l[0].n : 'YouTube') + '.'); },
  ajustes() { di(A.ajustes() ? 'Abro los ajustes.' : 'No he podido abrirlos.'); },
  tele(d) { di(A.tele() ? 'Pongo la tele.' + (d && d.canal ? ' El canal, elígelo con el mando.' : '') : 'No he podido. Usa el botón de la tele del mando.'); },
  panel() { calla(); aPanel(true); },
  resumen() { aPanel(true); di(resumen()); },
  opciones() { opciones(); di('Estas son mis opciones.'); },
  arranque(d) { ponArranque(d.si); },
  siri() { verSiri(); di(siri(-1).si ? 'Aquí tienes lo de Siri.' : 'Con esto me puedes hablar desde el iPhone.'); },
  salva(d) { guarda('salva', d.si); mira(); if (E.tarjeta === 'opciones') opciones(); di(d.si ? 'Vale. El salvapantallas saldrá cuando la tele quiera.' : 'Hecho. Mientras esté yo en la pantalla, no saldrá el salvapantallas.'); },
  voz(d) { ponNina(d.si === undefined ? nina(-1).quiere === false : d.si); },
  traje(d) {
    const l = Object.keys(ROPA); let k = d.quita ? '' : d.texto ? cualTraje(d.texto) : l[(l.indexOf(puesto) + 1) % l.length];
    if (d.texto && !k) return di('Eso no lo tengo en el armario. Prueba con la corona, las gafas de sol, pirata, gatita o unicornio.');
    if (E.tarjeta) aPanel(true); eligeTraje(k); di(k ? elige(['¡Tachán! Me he puesto ', '¡Mira, mira! Me he puesto ', '¿A que estoy guapa? Me he puesto ']) + ROPA[k][0] + '.' : 'Ya está, me lo quito.');
  },
  youtube(d) { youtube(d.texto); },
  abrir(d) { const a = buscaApp(d.texto, lista()); if (a) return abre(a); di('No encuentro la app ' + d.texto + ' en esta tele.'); },
  poner(d) { const a = buscaApp(d.texto, lista()); if (a) abre(a); else if (esCanal(d.texto)) HAZ.tele({ canal: 1 }); else youtube(d.texto); },
};
function hazlo(f) {
  const r = entiende(f), e = E.espera; E.espera = null;
  if (e) {
    if (e.texto) { if (r && (r[0] === 'calla' || r[0] === 'no')) return di('Vale, lo dejo.'); return e.texto(f.trim().replace(/[.]$/, '')); }
    if (r && r[0] === 'si') return e.si();
    if (!r || r[0] === 'no' || r[0] === 'calla') return e.no ? e.no() : di('Vale, no hago nada.');
  } else if (r && (r[0] === 'si' || r[0] === 'no')) return di('Dime.', { sigue: true });
  if (E.tarjeta && !MENUS[E.tarjeta] && !(r && r[0] === 'mas')) tarjeta();
  const s = sinNombre(f).trim(), app = !r || r[0] === 'duda' ? soloApp(f, lista()) : null; if (app) return abre(app);
  if (r) return HAZ[r[0]](r[1], s);
  const yt = e => pregunta((e === 'hoy' ? 'Por hoy he gastado las preguntas a la IA.' : 'Eso no lo sé.') + ' ¿Lo busco en YouTube?', () => youtube(s.replace(/^[¿¡]|[?!.]$/g, '')));
  if (conIA()) ia(s, yt); else yt();
}

// ---------- Mando ----------
const PRINCIPAL = [['🎤 Hablar', () => escucha()], ['⌨️ Escribir', () => A.escribe()], ['🎮 Jugar', () => HAZ.juego()], ['📝 Notas', () => HAZ.notas()], ['❔ Ayuda', () => HAZ.ayuda()], ['⚙️ Opciones', () => HAZ.opciones()]];
const OPCIONES = [['⚡ Al encender', () => ponArranque(A.arranque(-1) === 0 || A.arranque(-1) === 2)], ['🗣️ Voz', () => HAZ.voz({})], ['🎩 Disfraz', () => HAZ.traje({})], ['🎤 Probar micro', () => HAZ.prueba()], ['📱 Siri', () => HAZ.siri()], ['⚙️ Ajustes', () => HAZ.ajustes()], ['Volver', () => atras()]];
const PRUEBA = [['Micro 1', () => probar(1)], ['Micro 2', () => probar(2)], ['Micro 3', () => probar(3)], ['Volver', () => atras()]];
const MENUS = { principal: PRINCIPAL, prueba: PRUEBA, opciones: OPCIONES, siri: [] };
let foco = 0, hay = '';
function ponBotones() {
  const q = MENUS[E.tarjeta] ? E.tarjeta : 'principal', B = $('botones');
  if (hay === q) { for (let i = 0; i < B.children.length; i++) { const k = i === foco ? 'foco' : ''; if (B.children[i].className !== k) B.children[i].className = k; } return; }   // solo cambia el elegido
  foco = 0; hay = q; B.textContent = '';
  MENUS[q].forEach((b, i) => { const x = document.createElement('button'); x.textContent = b[0]; x.className = i === foco ? 'foco' : ''; x.onclick = () => { foco = i; pulsa(); }; B.appendChild(x); });
}
function pulsa() {
  ponBotones(); E.pide = 0; E.espera = E.estado === 'habla' ? E.espera : null;
  if (E.estado === 'escucha' || E.estado === 'espera' || E.estado === 'piensa') { A.noEscuches(); E.estado = 'quieta'; E.probando = 0; $('oido').textContent = 'Pulsa OK para hablar'; aPanel(); return; }
  const b = MENUS[hay][foco]; if (foco || hay !== 'principal') E.espera = null; calla(); b[1]();
}
function tecla(t) {
  aPanel();
  const n = MENUS[hay].length;
  if (t === 'ok') return pulsa();
  if (t === 'izq') foco = Math.max(0, foco - 1); else if (t === 'der') foco = Math.min(n - 1, foco + 1); else return;
  ponBotones();
}
window.atras = () => {   // true = ya lo he resuelto yo; false = salir
  if (!INTRO.fin) { INTRO.quita(); calla(); aPanel(true); return true; }
  if (E.estado === 'escucha' || E.estado === 'espera' || E.estado === 'piensa') { E.pide = 0; A.noEscuches(); E.estado = 'quieta'; E.probando = 0; E.espera = null; calla(); aPanel(true); return true; }
  if (!P.ve || E.estado === 'habla') { calla(); aPanel(true); return true; }
  if (foco) { foco = 0; ponBotones(); return true; }
  return false;
};

// ---------- La bola ----------
// Solo se dibuja al cambiar de color. Girar, latir y crecer con la voz lo hace el CSS, que no frena lo demás.
const COL = { quieta: [139, 92, 246], espera: [100, 130, 246], escucha: [34, 211, 238], piensa: [251, 191, 36], habla: [236, 72, 153] };
let rgb = COL.quieta.slice(), tBola = 0, tQuieto = 0;
const capa = i => { const c = $('c' + i).getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 480, 480); c.scale(480 / 720, 480 / 720); return c; };
function dibuja() {
  const k = rgb.map(Math.round).join(), R = 165; let c = capa(0), g = c.createRadialGradient(360, 360, R * .5, 360, 360, 350);
  g.addColorStop(0, 'rgba(' + k + ',.55)'); g.addColorStop(.5, 'rgba(' + k + ',.16)'); g.addColorStop(1, 'rgba(' + k + ',0)'); c.fillStyle = g; c.fillRect(0, 0, 720, 720);
  for (let j = 1; j < 4; j++) {   // dos anillos y, el tercero, el cuerpo ondulado
    c = capa(j); c.beginPath(); for (let a = 0; a <= 72; a++) { const w = a / 72 * Math.PI * 2, x = (j === 3 ? R + 4 : R + 12 + j * 12) + 11 * Math.sin(w * (2 + j)) * Math.cos(w * 2 + j); c[a ? 'lineTo' : 'moveTo'](360 + Math.cos(w) * x, 360 + Math.sin(w) * x); } c.closePath();
    if (j === 3) { c.fillStyle = 'rgba(' + k + ',.8)'; c.fill(); } else { c.strokeStyle = 'rgba(' + k + ',' + .6 / j + ')'; c.lineWidth = 3; c.stroke(); }
  }
  c = capa(4); g = c.createRadialGradient(272, 232, 4, 360, 360, R); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.3, 'rgba(' + k + ',.95)'); g.addColorStop(1, 'rgba(' + k + ',0)'); c.fillStyle = g; c.beginPath(); c.arc(360, 360, R, 0, 7); c.fill();   // el brillo no gira
}
/** Cambia el color en unos pocos pasos. Tras un minuto sin usarla, la bola se para: la tele descansa. */
function bola() {
  const q = COL[E.estado]; clearTimeout(tQuieto); $('bola').className = E.fuera ? 'quieto' : E.estado + (E.mudo ? ' callada' : ''); if (!E.fuera && E.estado === 'quieta') tQuieto = setTimeout(() => { $('bola').className = 'quieto'; }, 60000);
  clearTimeout(tBola); let n = 4; const p = () => { rgb = rgb.map((v, i) => v + (q[i] - v) / n); dibuja(); if (--n) tBola = setTimeout(p, 45); }; if (!E.fuera && q.some((v, i) => Math.abs(v - rgb[i]) > 1)) p();
}
dibuja(); bola();
setInterval(mira, 1000); ponBotones(); mira();
const NUEVA = !lee('visto', false);
function saluda() { if (E.estado === 'quieta') di(NUEVA ? 'Hola, soy Sofía. Pulsa OK en el mando y háblame.' : 'Hola' + (lee('nombre', '') ? ', ' + lee('nombre', '') : '') + '. Pulsa OK y dime.'); }
if (E.estado === 'quieta' && !E.fuera) {   // lo de detrás se prepara ya: al acabar la presentación, el tiempo está puesto
  if (NUEVA) { guarda('visto', true); tarjeta('ayuda', 'Puedes decirme', AYUDA); } else aPanel(true);
  INTRO.pon(saluda);
} else INTRO.quita();
