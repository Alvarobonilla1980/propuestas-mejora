/* La cara de SOFIA en la tele y lo que hace con cada orden. Android (Principal.java) avisa con llega({...}). */
'use strict';
const $ = i => document.getElementById(i), A = window.AppSofia;
const E = { estado: 'quieta', nivel: 0, ultimo: '', espera: null, id: 0, tarjeta: '', fallos: 0, probando: 0, fuera: false, pico: 0 };
const lee = (k, d) => { try { const v = JSON.parse(localStorage.getItem('sofia_' + k)); return v === null ? d : v; } catch (e) { return d; } };
const guarda = (k, v) => { try { localStorage.setItem('sofia_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
let notas = lee('notas', []), avisos = lee('avisos', []), forma = lee('forma', 1), pruebas = {};
const elige = l => l[Math.floor(Math.random() * l.length)], dos = n => String(n).padStart(2, '0');

// ---------- Hablar y escuchar ----------
/** di(texto, opciones): ver = lo que se escribe, si no es lo mismo que dice; sigue = al acabar vuelve a escuchar; luego = qué hacer al acabar. */
function di(t, o) {
  o = o || {}; E.pide = 0; E.ultimo = t; E.estado = 'habla'; E.nivel = 0; const id = ++E.id;
  const v = o.ver || t; $('dice').textContent = v; $('dice').className = v.length > 95 ? 'largo' : '';
  E.alFin = () => { E.alFin = null; if (E.estado === 'habla') E.estado = 'quieta'; if (o.luego) o.luego(); else if (o.sigue && !E.fuera) escucha(); };
  clearTimeout(E.reloj); E.reloj = setTimeout(() => { if (E.id === id && E.alFin) E.alFin(); }, 2500 + t.length * 110);   // por si la voz no avisa
  A.di(t, id);
}
function calla() { E.pide = 0; clearTimeout(E.reloj); E.alFin = null; E.id++; A.calla(); E.estado = 'quieta'; }
function escucha(f) {
  E.pide = 0; clearTimeout(E.reloj); E.alFin = null; E.id++; E.estado = 'espera'; E.pico = 0; $('oido').textContent = 'Preparando el micrófono…'; $('dice').textContent = '';
  A.escucha(f || forma);
}
const SIG = { 1: 2, 2: 3 };
function noOido(cod, f) {
  E.estado = 'quieta'; E.nivel = 0; $('oido').textContent = '';
  if (E.probando) { apuntaPrueba(f || E.probando, 'no · código ' + cod); return; }
  const silencio = cod === 6 || cod === 7 || cod === 53;
  if (cod === 1 || cod === 2 || cod === 4) return di('Para entenderte necesito internet, y ahora no me llega. Mira el wifi de la tele.');
  if (silencio) E.fallos++;
  // No hay micrófono por aquí, o van dos silencios seguidos sin que se mueva el sonido: prueba la forma siguiente.
  if ((!silencio || (E.fallos >= 2 && E.pico < .15)) && SIG[f]) {
    forma = SIG[f]; E.fallos = 0;
    if (!silencio) return escucha();
    return di('No te oigo bien. Voy a probar con otro micrófono. Háblame ahora.', { sigue: true });
  }
  if (silencio) { if (E.fallos >= 2) { forma = 1; } return di(E.fallos > 1 ? 'Sigo sin oírte. Habla cerca del mando, o usa el botón Escribir.' : 'No te he oído. Pulsa OK y habla cerca del mando.'); }
  forma = 1; di('No consigo usar el micrófono de la tele. Puedes usar Escribir. Entra también en Prueba y haz una foto de la pantalla.');
}
window.llega = d => {
  if ('tecla' in d) return tecla(d.tecla);
  if ('fin' in d) { if (d.fin === E.id && E.alFin) { clearTimeout(E.reloj); E.alFin(); } return; }
  if ('fuera' in d) { E.fuera = d.fuera; if (d.fuera) { E.pide = 0; if (E.estado !== 'habla') E.estado = 'quieta'; } else mira(); return; }
  if ('voz' in d) { if (E.tarjeta === 'prueba') prueba(); return; }
  if ('listo' in d) { E.estado = 'escucha'; $('oido').textContent = 'Te escucho, habla al mando…'; return; }
  if ('nivel' in d) { E.nivel = d.nivel; E.pico = Math.max(E.pico, d.nivel); return; }
  if ('pensando' in d) { E.estado = 'piensa'; E.nivel = 0; return; }
  if ('parcial' in d) { $('oido').textContent = '«' + d.parcial + '»'; return; }
  if ('error' in d) return noOido(d.error, d.forma);
  if ('oido' in d) {
    $('oido').textContent = '«' + d.oido + '»'; E.fallos = 0;
    if (E.probando) return apuntaPrueba(d.forma, 'FUNCIONA · «' + d.oido + '»', true);
    if (d.forma) { forma = d.forma; guarda('forma', forma); }
    hazlo(d.oido);
  }
};

// ---------- Tarjeta de la derecha ----------
function tarjeta(id, t, l) {
  E.tarjeta = t ? id : ''; const x = $('tarjeta'); x.hidden = !t; x.className = id === 'prueba' ? 'junta' : ''; x.textContent = ''; if (!t) return;
  const h = document.createElement('h2'); h.textContent = t; x.appendChild(h);
  l.forEach(f => { const p = document.createElement('p'); if (Array.isArray(f)) { const i = document.createElement('i'); i.textContent = f[0] + ' '; p.appendChild(i); p.appendChild(document.createTextNode(f[1])); } else p.textContent = f; x.appendChild(p); });
}
const verNotas = () => tarjeta('notas', 'Notas', notas.length ? notas.slice(-8).map((n, i) => [notas.length - Math.min(8, notas.length) + i + 1 + '.', n]) : ['No hay ninguna']);
const AYUDA = ['«Pon música de Estopa»', '«Abre Netflix»', '«Sube el volumen»', '«Apunta comprar pan»', '«Avísame en diez minutos»', '«¿Qué tiempo hace mañana?»', '«¿Quién es Rafa Nadal?»', '«¿Por qué el cielo es azul?»', '«Abre el Juego Sofía»'];

// ---------- Prueba del micrófono ----------
function apuntaPrueba(f, r, bien) { E.probando = 0; pruebas[f] = r; if (bien) { forma = f; guarda('forma', f); } E.estado = 'quieta'; $('oido').textContent = ''; prueba(); di(bien ? 'Te he oído. Usaré esta forma.' : 'Por aquí no te oigo. Prueba otra.'); }
function prueba() {
  let d = {}; try { d = JSON.parse(A.datos()); } catch (e) { }
  tarjeta('prueba', 'Prueba del micrófono · SOFIA ' + (d.version || ''), [['Tele:', (d.modelo || '?') + ' · Android ' + (d.android || '?')], ['Memoria:', (d.ram || '?') + ' MB · ' + (d.chip || '')],
    ['Servicios de voz:', (d.servicios || []).join(', ') || 'ninguno'], ['Normal / ventana:', (d.normal ? 'sí' : 'no') + ' / ' + (d.ventana || 'no')], ['Permiso / micro propio:', (d.permiso ? 'sí' : 'no') + ' / ' + (d.micro ? 'sí' : 'no')],
    ['Mi voz:', d.voz ? 'sí' : 'no · ' + (d.motor || 'sin motor')], ['Micro 1:', pruebas[1] || 'sin probar'], ['Micro 2:', pruebas[2] || 'sin probar'], ['Micro 3:', pruebas[3] || 'sin probar']]);
  ponBotones();
}
function probar(f) { E.probando = f; escucha(f); }

// ---------- Avisos ----------
const cuanto = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), g = s % 60, l = []; if (h) l.push(h + (h > 1 ? ' horas' : ' hora')); if (m) l.push(m + (m > 1 ? ' minutos' : ' minuto')); if (g && !h) l.push(g + (g > 1 ? ' segundos' : ' segundo')); return l.join(' y ') || 'nada'; };
const reloj = (h, m) => h + ':' + dos(m);
function mira() {
  const a = new Date(), t = a.getTime(); $('hora').textContent = reloj(a.getHours(), a.getMinutes());
  const ya = avisos.filter(x => x.t <= t);
  if (ya.length && E.estado !== 'escucha' && E.estado !== 'espera' && E.estado !== 'piensa' && E.estado !== 'habla') {
    avisos = avisos.filter(x => x.t > t); guarda('avisos', avisos);
    di(ya.map(x => t - x.t > 90000 ? 'El aviso de las ' + reloj(new Date(x.t).getHours(), new Date(x.t).getMinutes()) + (x.x ? ', ' + x.x : '') + ', ya ha pasado.' : x.x ? 'Aviso: ' + x.x + '.' : '¡Ya es la hora! Se ha cumplido el aviso.').join(' '));
  }
  const s = avisos.slice(0, 3).map(x => { const q = Math.max(0, Math.ceil((x.t - t) / 1000)), h = Math.floor(q / 3600); return '⏰ ' + (h ? h + ':' : '') + dos(Math.floor(q % 3600 / 60)) + ':' + dos(q % 60) + ' ' + x.x; });
  if ($('avisos').children.length || s.length) { $('avisos').textContent = ''; s.forEach(x => { const e = document.createElement('span'); e.textContent = x; $('avisos').appendChild(e); }); }
}

// ---------- El tiempo y Wikipedia ----------
/** Pide algo a internet. Si entretanto pulsas OK, Atrás o sales, la respuesta ya no cuenta. */
function busca(promesa, bien) {
  clearTimeout(E.reloj); E.alFin = null; E.id++; A.calla(); E.estado = 'piensa'; $('dice').textContent = 'Un momento…'; $('dice').className = ''; const n = E.pide = Date.now() + Math.random();
  const si = f => x => { if (E.pide === n) { E.estado = 'quieta'; f(x); } };
  promesa.then(si(bien)).catch(si(e => di(e && e.noEsta ? e.noEsta : 'No me llega internet, o el servicio no contesta. Prueba en un rato.')));
}
const ciudad = () => lee('ciudad', null);
function dicePrevision(l, dia, recuerda) {
  busca(Promise.resolve(l.lat === undefined ? buscaLugar(l.n) : l).then(x => prevision(x).then(p => [x, p])), r => {
    const x = r[0]; if (recuerda) guarda('ciudad', x); const q = cuentaTiempo(x, r[1], dia);
    tarjeta('tiempo', 'El tiempo en ' + x.n, q.filas); pieTarjeta('Datos: Open-Meteo.com'); di(q.dice, { ver: q.dice.length > 200 ? 'El tiempo en ' + x.n : '' });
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
  busca(articulo(t), a => { E.art = { titulo: a.titulo, foto: a.foto, p: trozos(a.texto), i: 0 }; charla = []; const x = pagina(); di((duda ? 'No lo sé seguro. En Wikipedia sale ' + a.titulo + '. ' : '') + x, { ver: duda ? 'No lo sé seguro. En Wikipedia sale ' + a.titulo + '.' : a.titulo }); });
}

// ---------- La IA ----------
let charla = [], charlaT = 0;   // las últimas tres preguntas, solo en memoria y como mucho diez minutos
const conIA = () => lee('ia', true);
/** si no: qué hacer cuando la IA no puede (sin internet, cupo del día gastado…). */
function ia(t, siNo) {
  if (Date.now() - charlaT > 6e5) charla = [];
  busca(preguntaIA(t, charla).catch(e => ({ e: e && e.ia })), r => {
    if (typeof r !== 'string') return siNo ? siNo(r.e) : di(r.e === 'hoy' ? 'Por hoy he gastado las preguntas gratis a la IA. Mañana vuelvo a tener.' : r.e === 'espera' ? 'Vas muy deprisa. Espera un minuto y me lo repites.' : 'No me llega internet, o la IA no contesta. Prueba en un rato.');
    charla = charla.concat([[t, r]]).slice(-3); charlaT = Date.now(); E.art = null;
    tarjeta('ia', t.replace(/[a-záéíóúñ]/i, x => x.toUpperCase()), [r]); if (r.length > 320) $('tarjeta').className = 'junta'; pieTarjeta('Respuesta de una IA: puede equivocarse'); di(r, { ver: r.length > 110 ? 'Te cuento…' : '' });
  });
}

// ---------- Órdenes ----------
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const lista = () => { try { return JSON.parse(A.apps()); } catch (e) { return []; } };
function pregunta(t, si, no) { E.espera = { si, no }; di(t, { sigue: true }); }
function abre(a) { di('Abro ' + a.n + '.', { luego: () => { if (!A.abre(a.p)) di('No he podido abrir ' + a.n + '.'); } }); }
function youtube(t) { di('Busco ' + t + ' en YouTube.', { luego: () => { if (!A.youtube(t)) di('No he podido abrir YouTube.'); } }); }
function apunta(t) { notas.push(t); if (!guarda('notas', notas)) { notas.pop(); return di('No he podido guardar la nota.'); } verNotas(); di('Apuntado: ' + t + '.'); }

const HAZ = {
  calla() { calla(); $('oido').textContent = ''; },
  repite() { di(E.ultimo || 'Todavía no he dicho nada.'); },
  saludo() { const n = lee('nombre', ''), h = new Date().getHours(); di((h < 6 || h > 20 ? 'Buenas noches' : h < 14 ? 'Buenos días' : 'Buenas tardes') + (n ? ', ' + n : '') + '. ¿Qué necesitas?', { sigue: true }); },
  gracias() { di(elige(['De nada.', 'A ti.', 'Para eso estoy.'])); },
  quien() { di('Soy SOFIA, y vivo en tu tele. Háblame con el mando.'); },
  adios() { di('Hasta luego.', { luego: () => A.sal() }); },
  apagar() { di('Eso no me deja hacerlo la tele. Usa el botón rojo del mando.'); },
  nombre(d) { guarda('nombre', d.texto); di('Encantada, ' + d.texto + '.'); },
  ayuda() { tarjeta('ayuda', 'Puedes decirme', AYUDA); di('Puedo poner vídeos y música, abrir apps, decirte el tiempo, contestar preguntas, guardar notas, avisarte y abrir el Juego Sofía.'); },
  hora() { const a = new Date(), h = a.getHours(), m = a.getMinutes(); di((h % 12 === 1 ? 'Es la ' : 'Son las ') + reloj(h, m) + '.'); },
  fecha() { const a = new Date(); di('Hoy es ' + DIAS[a.getDay()] + ', ' + a.getDate() + ' de ' + MESES[a.getMonth()] + ' de ' + a.getFullYear() + '.'); },
  tiempo(d) { if (d.lugar) return dicePrevision({ n: d.lugar }, d.dia, false); const c = ciudad(); if (c) dicePrevision(c, d.dia, false); else pideCiudad(d.dia); },
  ciudad(d) { dicePrevision({ n: d.texto }, 0, true); },
  wiki(d) { wiki(d.texto); },
  duda(d, f) { if (conIA()) ia(f, () => wiki(d.texto, true)); else wiki(d.texto, true); },
  ia(d) { if (conIA()) ia(d.texto); else di('Tengo la IA quitada. Para volver a ponerla, di: pon la IA.'); },
  ponIA(d) { guarda('ia', d.si); charla = []; di(d.si ? 'IA puesta. Pregúntame lo que quieras.' : 'IA quitada. Ya no le envío ninguna pregunta.'); },
  juego(d) { di('¡A jugar!', { luego: () => { if (!A.juego((d && d.cual) || '')) di('No he podido abrir el juego.'); } }); },
  mas() { const a = E.art; if (!a && charla.length && conIA()) return ia('Cuéntame más sobre eso'); if (!a || a.i >= a.p.length) return di('No tengo nada más que contar.'); di(pagina(), { ver: a.titulo }); },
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
    di((d.seg ? 'Te aviso en ' + cuanto(d.seg) : 'Te aviso ' + (f.getDate() === a.getDate() ? 'hoy' : 'mañana') + ' a las ' + reloj(f.getHours(), f.getMinutes())) + (d.texto ? ': ' + d.texto : '') + '. No cierres SOFIA ni apagues la tele.');
  },
  avisos() { di(avisos.length ? avisos.map(x => 'Faltan ' + cuanto(Math.max(1, Math.round((x.t - Date.now()) / 1000))) + (x.x ? ' para ' + x.x : '')).join('. ') + '.' : 'No hay ningún aviso puesto.'); },
  quitarAvisos() { const n = avisos.length; avisos = []; guarda('avisos', avisos); mira(); di(n ? 'Avisos quitados.' : 'No había ningún aviso.'); },
  prueba() { prueba(); di('Prueba los tres micrófonos y haz una foto de la pantalla.'); },
  apps() { const l = lista(); tarjeta('apps', 'Apps de la tele', l.slice(0, 12).map(a => a.n)); di('Hay ' + l.length + '. Di, por ejemplo: abre ' + (l[0] ? l[0].n : 'YouTube') + '.'); },
  ajustes() { di('Abro los ajustes.', { luego: () => { if (!A.ajustes()) di('No he podido abrirlos.'); } }); },
  tele() { di('Pongo la tele.', { luego: () => { if (!A.tele()) di('No he podido. Usa el botón de la tele del mando.'); } }); },
  youtube(d) { youtube(d.texto); },
  abrir(d) { const a = buscaApp(d.texto, lista()); if (a) return abre(a); di('No encuentro la app ' + d.texto + ' en esta tele.'); },
  poner(d) { const a = buscaApp(d.texto, lista()); if (a) abre(a); else youtube(d.texto); },
};
function hazlo(f) {
  const r = entiende(f), e = E.espera; E.espera = null;
  if (e) {
    if (e.texto) { if (r && (r[0] === 'calla' || r[0] === 'no')) return di('Vale, lo dejo.'); return e.texto(f.trim().replace(/[.]$/, '')); }
    if (r && r[0] === 'si') return e.si();
    if (!r || r[0] === 'no' || r[0] === 'calla') return e.no ? e.no() : di('Vale, no hago nada.');
  } else if (r && (r[0] === 'si' || r[0] === 'no')) return di('Dime.', { sigue: true });
  if (E.tarjeta && E.tarjeta !== 'prueba' && !(r && r[0] === 'mas')) tarjeta();
  const s = sinNombre(f).trim(); if (r) return HAZ[r[0]](r[1], s);
  const yt = e => pregunta((e === 'hoy' ? 'Por hoy he gastado las preguntas a la IA.' : 'Eso no lo sé.') + ' ¿Lo busco en YouTube?', () => youtube(s.replace(/^[¿¡]|[?!.]$/g, '')));
  if (conIA()) ia(s, yt); else yt();
}

// ---------- Mando ----------
const PRINCIPAL = [['🎤 Hablar', () => escucha()], ['⌨️ Escribir', () => A.escribe()], ['🎮 Jugar', () => HAZ.juego()], ['📝 Notas', () => HAZ.notas()], ['❔ Ayuda', () => HAZ.ayuda()], ['🔧 Prueba', () => HAZ.prueba()]];
const PRUEBA = [['Micro 1', () => probar(1)], ['Micro 2', () => probar(2)], ['Micro 3', () => probar(3)], ['Volver', () => atras()]];
let foco = 0, hay = '';
function ponBotones() {
  const q = E.tarjeta === 'prueba' ? 'prueba' : 'principal'; if (hay !== q) { foco = 0; hay = q; }
  $('botones').textContent = '';
  (q === 'prueba' ? PRUEBA : PRINCIPAL).forEach((b, i) => { const x = document.createElement('button'); x.textContent = b[0]; x.className = i === foco ? 'foco' : ''; x.onclick = () => { foco = i; pulsa(); }; $('botones').appendChild(x); });
}
function pulsa() {
  ponBotones(); E.pide = 0; E.espera = E.estado === 'habla' ? E.espera : null;
  if (E.estado === 'escucha' || E.estado === 'espera' || E.estado === 'piensa') { A.noEscuches(); E.estado = 'quieta'; E.probando = 0; $('oido').textContent = 'Pulsa OK para hablar'; return; }
  const b = (hay === 'prueba' ? PRUEBA : PRINCIPAL)[foco]; if (foco || hay === 'prueba') E.espera = null; calla(); b[1]();
}
function tecla(t) {
  const n = (hay === 'prueba' ? PRUEBA : PRINCIPAL).length;
  if (t === 'ok') return pulsa();
  if (t === 'izq') foco = Math.max(0, foco - 1); else if (t === 'der') foco = Math.min(n - 1, foco + 1); else return;
  ponBotones();
}
window.atras = () => {   // true = ya lo he resuelto yo; false = salir
  if (E.estado === 'escucha' || E.estado === 'espera' || E.estado === 'piensa') { E.pide = 0; A.noEscuches(); E.estado = 'quieta'; E.probando = 0; E.espera = null; $('oido').textContent = ''; $('dice').textContent = 'Pulsa OK y háblame'; return true; }
  if (E.tarjeta) { calla(); tarjeta(); ponBotones(); $('dice').textContent = 'Pulsa OK y háblame'; return true; }
  if (foco) { foco = 0; ponBotones(); return true; }
  return false;
};

// ---------- La esfera ----------
const c = $('c').getContext('2d'), COL = { quieta: [139, 92, 246], espera: [100, 130, 246], escucha: [34, 211, 238], piensa: [251, 191, 36], habla: [236, 72, 153] }; let r = COL.quieta.slice(), n = 0, t = 0;
function dibuja() {
  const q = COL[E.estado]; r = r.map((v, i) => v + (q[i] - v) * .15); t += E.estado === 'piensa' ? .2 : .13;
  n += ((E.estado === 'habla' ? .45 + .35 * Math.sin(t * 2.3) * Math.sin(t * 1.1) : E.nivel) - n) * .3;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 320, 320); c.scale(320 / 720, 320 / 720); const k = r.map(Math.round).join(), R = 165 + n * 55 + 6 * Math.sin(t);
  let g = c.createRadialGradient(360, 360, R * .5, 360, 360, 350); g.addColorStop(0, 'rgba(' + k + ',.55)'); g.addColorStop(.5, 'rgba(' + k + ',.16)'); g.addColorStop(1, 'rgba(' + k + ',0)'); c.fillStyle = g; c.fillRect(0, 0, 720, 720);
  for (let j = 0; j < 3; j++) {
    c.beginPath(); for (let a = 0; a <= 48; a++) { const w = a / 48 * Math.PI * 2, x = R + j * 16 + (6 + n * 34) * Math.sin(w * (3 + j) + t * (1 + j * .4)) * Math.cos(w * 2 - t * .7); c[a ? 'lineTo' : 'moveTo'](360 + Math.cos(w) * x, 360 + Math.sin(w) * x); } c.closePath();
    if (!j) { g = c.createRadialGradient(300, 280, 10, 360, 360, R * 1.2); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.25, 'rgba(' + k + ',.95)'); g.addColorStop(1, 'rgba(' + k + ',.35)'); c.fillStyle = g; c.fill(); } else { c.strokeStyle = 'rgba(' + k + ',' + .5 / j + ')'; c.lineWidth = 3; c.stroke(); }
  }
}
let u = 0; setInterval(() => { if (!E.fuera && (++u % 3 === 0 || E.estado !== 'quieta')) dibuja(); }, 66);
setInterval(mira, 1000); ponBotones(); mira();
if (E.estado === 'quieta') { if (lee('visto', false)) di('Hola' + (lee('nombre', '') ? ', ' + lee('nombre', '') : '') + '. Pulsa OK y dime.'); else { guarda('visto', true); tarjeta('ayuda', 'Puedes decirme', AYUDA); di('Hola, soy SOFIA. Pulsa OK en el mando y háblame.'); } }
