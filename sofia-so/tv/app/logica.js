/* Lo que SOFIA entiende, sin IA. Es la versión para la tele de ../../sofia/ordenes.py
   (las cuentas, duraciones y horas son las mismas: si cambia una, cambia la otra). entiende(frase) -> [orden, datos] o null. */
'use strict';
const llano = t => t.toLowerCase().replace(/ñ/g, '\0').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\0/g, 'ñ')
  .replace(/(\d)[.](\d{3})(?!\d)/g, '$1$2').replace(/(\d),(\d)/g, '$1.$2').replace(/[^a-z0-9_ñ\s.+*\/:%-]/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim();

const U = {}, D = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 }, C = { cien: 100, ciento: 100 };
'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco veintiseis veintisiete veintiocho veintinueve'.split(' ').forEach((w, i) => { U[w] = i; });
Object.assign(U, { un: 1, una: 1, veintiun: 21, veintiuna: 21 });
['dosc', 'tresc', 'cuatroc', 'quin', 'seisc', 'setec', 'ochoc', 'novec'].forEach((w, i) => { C[w + 'ientos'] = C[w + 'ientas'] = (i + 2) * 100; });
const tiene = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

function numeros(t) {   // «treinta y cinco por doce» -> «35 por 12»
  const p = t.replace(/por ciento/g, '%').split(' '), s = []; let i = 0;
  while (i < p.length) {
    let total = 0, grupo = 0, n = 0, previo = null, j = i;
    while (j < p.length) {
      const w = p[j], m = previo === null || previo === 'mil';
      if (tiene(C, w) && m) { grupo += C[w]; previo = 'c'; }
      else if (tiene(D, w) && (m || previo === 'c')) { grupo += D[w]; previo = 'd'; }
      else if (tiene(U, w) && (m || previo === 'c')) { grupo += U[w]; previo = 'u'; }
      else if (w === 'y' && previo === 'd' && U[p[j + 1]] >= 1 && U[p[j + 1]] <= 9) { grupo += U[p[j + 1]]; previo = 'u'; j++; }
      else if (w === 'mil' && previo !== 'mil' && total === 0) { total = (grupo || 1) * 1000; grupo = 0; previo = 'mil'; }
      else if ((w === 'millon' || w === 'millones') && previo) { total = (total + grupo) * 1e6; grupo = 0; previo = null; n = 1; j++; continue; }
      else break;
      n++; j++;
    }
    if (n && !(j - i === 1 && /^(un|una|uno)$/.test(p[i]))) { s.push(String(total + grupo)); i = j; } else s.push(p[i++]);
  }
  return s.join(' ').replace(/(\d+) (?:coma|con) (\d+)/g, '$1.$2');
}
const num = x => /^(un|una|uno)$/.test(x) ? 1 : parseFloat(x);
function bonito(x) {
  x = Math.round(x * 1e4) / 1e4; const p = String(Math.abs(x)).split('.');
  if (p[0].length > 4) p[0] = p[0].replace(/\B(?=(\d{3})+$)/g, '.');
  return (x < 0 ? '-' : '') + p.join(',');
}
const N = '(-?\\d+(?:\\.\\d+)?|uno?|una)';
function cuenta(t) {
  t = numeros(t); let m;
  if ((m = t.match(RegExp('raiz cuadrada de ' + N + '$'))) && num(m[1]) >= 0) return Math.sqrt(num(m[1]));
  if ((m = t.match(RegExp(N + ' ?% (?:de|a) ' + N + '(?![\\w.])')))) return num(m[1]) * num(m[2]) / 100;
  if ((m = t.match(RegExp('mitad de ' + N + '$')))) return num(m[1]) / 2;
  if ((m = t.match(RegExp('(doble|triple) de ' + N + '$')))) return num(m[2]) * (m[1] === 'doble' ? 2 : 3);
  t = t.replace(/\b(dividido (?:entre|por|para)|entre)\b/g, '/').replace(/\b(multiplicado por|por|x)\b/g, '*').replace(/\bmas\b/g, '+').replace(/\bmenos\b/g, '-').replace(/(\d)x(?=\d)/g, '$1*');
  m = t.match(RegExp('(?:^|[^\\w.])(' + N + '(?: ?[*/+-] ?' + N + ')+)$')); if (!m) return null;
  const f = m[1].match(/\d+(?:\.\d+)?|uno?|una|[*\/+-]/g); if (f[0] === '-') f.splice(0, 2, '-' + f[1]);
  if (f.length % 2 === 0) return null;
  const v = [num(f[0])];
  for (let i = 1; i < f.length; i += 2) {
    const o = f[i], x = num(f[i + 1]); if (isNaN(x)) return null;
    if (o === '*') v[v.length - 1] *= x; else if (o === '/') { if (!x) return 'cero'; v[v.length - 1] /= x; } else v.push(o === '+' ? x : -x);
  }
  return v.reduce((a, b) => a + b, 0);
}
function duracion(t) {
  t = numeros(t); let s = 0;
  if (/\bmedia hora\b/.test(t)) s += 1800;
  if (/\bcuarto de hora\b/.test(t)) s += 900; else if (/\b3 cuartos de hora\b/.test(t)) s += 2700;
  [['horas?\\b', 3600], ['minutos?\\b', 60], ['segundos?\\b', 1]].forEach(a => {
    const m = t.match(RegExp('\\b(\\d+(?:\\.\\d+)?|un|una) ' + a[0] + '( y media| y cuarto)?')); if (!m) return;
    s += num(m[1]) * a[1];
    if (m[2] && a[1] === 3600) s += /media/.test(m[2]) ? 1800 : 900;
    if (m[2] && a[1] === 60) s += 30;
  });
  return Math.floor(s);
}
function horaDe(t) {
  t = numeros(t);
  const m = t.match(/\ba las? (\d{1,2}|una)(?::(\d{2})| y (\d{1,2}|media|cuarto)| menos (\d{1,2}|cuarto))?/); if (!m) return null;
  let h = num(m[1]), mi = 0;
  if (m[2]) mi = +m[2]; else if (m[3]) mi = { media: 30, cuarto: 15 }[m[3]] || +m[3]; else if (m[4]) { mi = 60 - (m[4] === 'cuarto' ? 15 : +m[4]); h--; }
  let claro = h > 12;
  if (/de la (tarde|noche)/.test(t)) { claro = true; if (h < 12) h += 12; else if (h === 12 && /noche/.test(t)) h = 0; }
  else if (/de la (mañana|madrugada)/.test(t)) { claro = true; if (h === 12) h = 0; }
  return mi < 60 ? [h % 24, mi, claro] : null;
}

// Últimas palabras de la frase, con sus tildes y mayúsculas
function original(frase, t, x) {
  const p = frase.trim().split(/\s+/), n = x.split(' ').length;
  return t.slice(-x.length) === x && n <= p.length ? p.slice(-n).join(' ').replace(/^[\s.,;¿?¡!]+|[\s.,;¿?¡!]+$/g, '') : x;
}
function aviso(frase, t, x) {
  const s = duracion(x), d = { seg: s, hora: s ? null : horaDe(x), manana: /\bmañana\b/.test(x.replace(/la mañana/g, '')), texto: '' };
  let m = t.match(/(?:minutos?|horas?|segundos?|media|cuarto|mañana|tarde|noche|las? [\wñ]+)(?: (?:de que|para que|que|para|de|a)) ((?!la mañana|la tarde|la noche|\d).+)$/);
  if (m) d.texto = original(frase, t, m[1]);
  else if ((m = t.match(/^(?:recuerda(?:me)?|avisa(?:me)?)(?: de)?(?: que)? (.+?) (?:dentro de|en|a las?) \w+/)) && !duracion(m[1])) d.texto = m[1];
  return d;
}
function sinNombre(f) {   // «Sofía, ¿qué hora es?» -> «¿qué hora es?»
  return f.replace(/^\s*(?:(?:oye|hola|ey|ok|vale|buenos d[ií]as|buenas tardes|buenas noches),?\s+)?sof[ií]a(?![a-záéíóúñ])[\s,.:;!]*/i, '').replace(/[\s,]+sof[ií]a[.!?]*$/i, '');
}
const ORD = { primera: 1, segunda: 2, tercera: 3, ultima: -1, una: 1, uno: 1 };

// ---------- El tiempo: de qué día y de dónde ----------
const SEMANA = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const DIA = /(?:^| )(?:para |de |en )?(?:el |la |este |esta )?(?:pasado mañana|mañana|hoy|ahora(?: mismo)?|proximo |que viene|fin de semana|finde|semana|tarde|noche|lunes|martes|miercoles|jueves|viernes|sabado|domingo)(?: por la (?:mañana|tarde|noche))?(?= |$)/g;
function tiempo(frase, t) {
  const d = { dia: 0, lugar: '' }, s = SEMANA.filter(x => RegExp('\\b' + x + '\\b').test(t))[0];
  if (/pasado mañana/.test(t)) d.dia = 2; else if (/fin de semana|finde/.test(t)) d.dia = 'finde'; else if (/\bsemana\b/.test(t)) d.dia = 'semana'; else if (s) d.dia = s; else if (/(?:^|[^a] )mañana|a mañana/.test(t.replace(/(?:por|de|esta) la mañana|esta mañana/g, ''))) d.dia = 1;
  const r = t.replace(DIA, ' ').replace(/\s+/g, ' ').trim(), m = r.match(/ (?:en|de|para) (.+)$/);
  if (m && !/^(?:casa|la calle|aqui|mi (?:pueblo|ciudad|casa)|fuera)$/.test(m[1])) d.lugar = parte(frase, t, m[1]);
  return d;
}
const ART = '(?:el |la |los |las |un |una |unos |unas )?';

function entiende(frase) {
  frase = sinNombre(frase.trim()); if (!frase) return ['saludo', {}];
  let t = llano(frase).replace(/ (?:por favor|gracias|anda)$/, '')
    .replace(/^(?:(?:por favor|oye|venga|anda|vale|bueno|a ver|y|pues|ahora) )*(?:(?:me )?(?:puedes|podrias|puede|quiero que|quiero|quisiera|necesito que|me gustaria que|te importa) )?/, '').trim();
  if (!t) return null;
  frase = frase.replace(/[\s,]+(?:por favor|gracias|anda)[.!?]*$/i, '');
  const tn = numeros(t), es = (p, x) => (x === undefined ? t : x).match(p); let m;

  if (es(/^(?:para(?: ya)?|calla(?:te)?|silencio|basta|stop|ya(?: esta)?|dejalo|cancela|nada|olvidalo)$/)) return ['calla', {}];
  if (es(/^(?:repite|repitelo|repitemelo|que has dicho|como dices|otra vez|no te he (?:oido|entendido))/)) return ['repite', {}];
  if (es(/^(?:si|claro|vale|dale|venga|adelante|correcto|eso es|hazlo|confirmo|si \w+|afirmativo)$/)) return ['si', {}];
  if (es(/^(?:no|no no|que no|mejor no|ni hablar|negativo|no quiero)$/)) return ['no', {}];
  if (es(/^(?:apaga(?:te|r)?|enciende)(?: la)?(?: (?:tele|television|pantalla|sistema))?$/)) return ['apagar', {}];

  if (es(/\b(?:volumen|sonido|voz)\b/) || es(/(?:mas|menos) (?:alto|bajo|fuerte|flojo)$|^(?:sube|baja)lo$|^(?:sube|baja)$|no (?:te )?oigo|no se te (?:oye|escucha)/)) {
    if ((m = es(/(?:volumen|sonido|voz)(?: \w+)? al? (\d+)/, tn))) return ['volumen', { a: Math.min(100, +m[1]) }];
    if (es(/maximo|a tope/)) return ['volumen', { a: 100 }];
    if (es(/^(?:quita|apaga|silencia)\b/)) return ['volumen', { a: 0 }];
    if (es(/^(?:pon|activa)\b.*(?:sonido|volumen)$/)) return ['volumen', { a: 30 }];
    if (es(/\b(?:sub\w+|aument\w+)|mas (?:volumen|alto|fuerte)|menos bajo|no (?:te )?oigo|no se te (?:oye|escucha)/)) return ['volumen', { mas: 10 }];
    if (es(/\b(?:baj\w+|reduc\w+)|menos (?:volumen|alto|fuerte)|mas (?:bajo|flojo)/)) return ['volumen', { mas: -10 }];
  }

  m = es(/^(?:apunta(?:me|r)?|anota(?:me|r)?|toma nota(?: de)?|recuerda(?:me)?|haz una nota|crea una nota|escribe una nota|(?:pon|añade) una nota|nueva nota)(?: de)?(?: que)?(?: pone| diga)?(?: a(?= [a-zñ]+[aei]r(?: |$)))?(?: (.+))?$/);
  if (m) {
    const x = m[1] || '';
    if (x && duracion(x) && / (?:dentro de|en) |^(?:dentro de|en) /.test(x)) return ['aviso', aviso(frase, t, x)];
    if (/^recuerdame/.test(t) && horaDe(x)) return ['aviso', aviso(frase, t, x)];
    return ['apuntar', { texto: x ? original(frase, t, x) : '' }];
  }
  if (es(/(?:borra|elimina|quita|tacha)\w* (?:todas las|todas mis|todas|las|mis) notas/)) return ['borrarNotas', {}];
  if ((m = es(/(?:borra|elimina|quita|tacha)\w* (?:la )?(?:nota )?(?:numero )?(\d+|una|uno|primera|segunda|tercera|ultima)(?: nota)?$/, tn)) && (/nota/.test(t) || /^(?:borra|tacha)\w* la/.test(t))) return ['borrarNota', { n: ORD[m[1]] || +m[1] }];
  if (es(/(?:lee|leeme|dime|di|abre|muestra|enseña|ver|cuales son)\w*(?: todas)? (?:las|mis|las mis) notas|que (?:notas )?(?:tengo|hay) apuntad|^que notas(?: (?:hay|tengo))?$|^(?:mis )?notas$|que he apuntado/)) return ['notas', {}];

  if (es(/(?:quita|cancela|borra|para|apaga)\w* (?:la |el |las |los |todas las |todos los )?(?:alarma|aviso|temporizador)/)) return ['quitarAvisos', {}];
  if (es(/cuanto (?:tiempo )?(?:queda|falta)|que (?:alarmas|avisos)|(?:dime|ver) (?:las|mis|los) (?:alarmas|avisos)/)) return ['avisos', {}];
  if (es(/\b(?:alarma|aviso|avisa(?:me)?|temporizador|despiertame|despertador|cuenta atras)\b/)) return ['aviso', aviso(frase, t, t)];

  if (es(/^(?:que|como) (?:tiempo|temperatura) (?:hace|hay|hara|va a hacer|tenemos|tendremos)\b|^(?:como|que tal) (?:esta|estara|va a estar) el tiempo\b|^(?:(?:dime|busca|buscame|pon|ponme|ver|mira) )?(?:en internet )?(?:el )?(?:tiempo|pronostico)(?: del tiempo)?(?: (?:en|de|para|que hace|que hara|hoy|mañana|pasado|este|esta|el) ?.*)?$|^(?:va a |ira a )?(?:llover|nevar)\b|^(?:llueve|llovera|nieva|nevara|lloviendo)\b|^esta (?:lloviendo|nevando)|^(?:hace|hara|va a hacer) (?:mucho )?(?:frio|calor|sol|viento|bueno|malo)\b|cuantos grados (?:hace|hay|hara)|(?:necesito|cojo|hace falta) (?:el )?paraguas/)) return ['tiempo', tiempo(frase, t)];
  if ((m = es(/^(?:vivo en|mi (?:ciudad|pueblo) es|(?:cambia|pon)(?:me)? (?:mi |la )?(?:ciudad|pueblo) (?:a|por|en)) (.+)$/))) return ['ciudad', { texto: original(frase, t, m[1]) }];

  if (es(/que hora|dime la hora|^(?:la )?hora$|hora es/)) return ['hora', {}];
  if (es(/que (?:dia|fecha) (?:es|estamos|tenemos)|a que (?:dia )?estamos|dime la fecha|^(?:la )?fecha$/)) return ['fecha', {}];
  if ((m = es(/^(?:me llamo|mi nombre es|llamame) ([\wñ]+(?: [\wñ]+)?)$/))) return ['nombre', { texto: original(frase, t, m[1]) }];
  if (es(/que (?:puedes|sabes) hacer|^ayuda(?:me)?$|que (?:te )?puedo (?:pedir|decir)|como (?:funcionas|te uso)|que ordenes/)) return ['ayuda', {}];
  if (es(/^(?:hola|buenas|buenos dias|buenas tardes|buenas noches|hey|ey)$/)) return ['saludo', {}];
  if (es(/^(?:adios|hasta luego|hasta mañana|sal|salir|cierra(?:te)?|cierra sofia)$/)) return ['adios', {}];
  if (es(/^(?:gracias|muchas(?: gracias)?)$/)) return ['gracias', {}];
  if (es(/quien eres|como te llamas|que eres/)) return ['quien', {}];
  if (es(/(?:prueba|probar)(?: \w+)? (?:micro|microfono|mando)|^prueba$/)) return ['prueba', {}];

  // «Juego Sofía» llega sin el nombre, porque sinNombre() lo quita del final
  if (es(/^(?:(?:abre|pon|ponme|inicia|empieza|vamos a|a) )?(?:el |al |un |los )?(?:juegos?(?: de)?(?: (?:la )?(?:sofia|(?:las )?parejas|saltos|niña|perritas?))?|(?:las )?parejas|saltos)$|^(?:a )?jugar(?: (?:al? |con |el )?(?:el )?(?:juego(?: de)?|saltos|(?:las )?parejas|mel|lana|las perritas))?$|^(?:vamos a|abre para) jugar$/)) return ['juego', { cual: /parejas/.test(t) ? 'parejas' : /saltos/.test(t) ? 'saltos' : '' }];
  if ((m = es(/^(quita|apaga|desactiva|pon|enciende|activa)(?: la)? (?:ia|inteligencia(?: artificial)?)$/))) return ['ponIA', { si: /^(?:pon|enciende|activa)/.test(m[1]) }];
  if ((m = es(/^(?:pregunta(?:le)?|preguntar)(?: a la (?:ia|inteligencia(?: artificial)?))?(?: que)? (.+)$/))) return ['ia', { texto: original(frase, t, m[1]) }];

  if (es(/que (?:apps|aplicaciones|programas)|^(?:mis |abre (?:las |mis )?|ver (?:las |mis )?)?(?:apps|aplicaciones)$/)) return ['apps', {}];
  if (es(/^(?:abre |ve a |ir a )?(?:los |las )?(?:ajustes|configuracion|opciones)(?: de la tele(?:vision)?)?$/)) return ['ajustes', {}];
  if (es(/^(?:pon|ponme|ve a|vuelve a|abre|ver|quiero ver)?(?: ?la)? ?(?:tele|television|tdt|canales)$/)) return ['tele', {}];

  if (es(/\d|\buno?\b/, tn)) {
    const c = cuenta(t.replace(/^.*?(?:cuanto (?:es|son|da|hace|seria)|calcula(?:me)?|cuanto)\b/, '').trim());
    if (c !== null) return ['cuenta', { r: c }];
  }

  if (es(/^(?:sigue|sigue leyendo|continua|cuentame mas|dime mas|mas|quiero saber mas|lee mas)$/)) return ['mas', {}];
  if ((m = es(RegExp('^(?:busca|buscame|mira)(?:lo)? en (?:la )?wikipedia (?:que es |quien es |quien fue )?' + ART + '(.+)$')) || es(RegExp('^(?:quien(?:es)?|que) (?:es|era|eran|fue|son|fueron|significa) ' + ART + '(.+)$')) ||
    es(RegExp('^(?:hablame|cuentame|explicame|dime|sabes)(?: algo| cosas)? (?:del? |sobre |que (?:es|son) |quien (?:es|fue|era) )' + ART + '(.+)$')))) return ['wiki', { texto: original(frase, t, m[1]) }];
  if ((m = es(RegExp('^(?:busca|buscame|mira) ' + ART + '(.+) en (?:la )?wikipedia$')))) return ['wiki', { texto: parte(frase, t, m[1]) }];

  const YT = ' en (?:el )?(?:youtube|yutub|you tube)';
  if ((m = es(RegExp('^(?:pon|busca|buscame|reproduce|ponme|abre)(?: (?:un |el |los )?videos? de)? (.+?)' + YT + '$')))) return ['youtube', { texto: parte(frase, t, m[1]) }];
  if ((m = es(RegExp('^(?:busca|buscame|pon|abre)' + YT + ' (.+)$')))) return ['youtube', { texto: original(frase, t, m[1]) }];
  if ((m = es(/^(?:pon|ponme|reproduce)(?: un| una| el| la)? ?(?:videos?|cancion(?:es)?|musica) (?:de|sobre) (.+)$/))) return ['youtube', { texto: (/musica|cancion/.test(t) ? 'música de ' : '') + original(frase, t, m[1]) }];
  if (es(/^(?:pon|ponme|reproduce)(?: un poco de)? musica$/)) return ['youtube', { texto: 'música' }];
  if ((m = es(/^(?:abre|abreme|abrir|ve a|entra en|ir a|lanza)(?: (?:el|la|las|los))? (.+)$/))) return ['abrir', { texto: original(frase, t, m[1]) }];
  if ((m = es(/^(?:busca|buscame|buscar)(?: en internet| en google)? (.+)$/))) return ['youtube', { texto: original(frase, t, m[1]) }];
  if ((m = es(/^(?:pon|ponme|reproduce|quiero ver|ver) (.+)$/))) return ['poner', { texto: original(frase, t, m[1]) }];
  if (!es(/^que (?:hay|echan|ponen|dan|puedo ver|me recomiendas)\b/) && (m = es(RegExp('^(?:en |de |a )?(?:cual(?:es)?|cuando|donde|quien(?:es)?|que|cuant[oa]s?|por que) (?:es |son |fue |era |esta |estan )?' + ART + '(.+)$')))) return ['duda', { texto: original(frase, t, m[1]) }];
  return null;
}
function parte(frase, t, x) {   // trozo de en medio, con sus tildes si las palabras cuadran
  const a = t.split(' '), b = frase.trim().split(/\s+/), n = x.split(' ').length, i = a.length - t.slice(t.indexOf(x)).split(' ').length, d = b.length - a.length;
  return d >= 0 && llano(b.slice(i + d, i + d + n).join(' ')) === x ? b.slice(i + d, i + d + n).join(' ').replace(/^[\s.,;¿?¡!]+|[\s.,;¿?¡!]+$/g, '') : x;
}

// ---------- Buscar la app por su nombre, aunque se oiga regular ----------
const ALIAS = { prime: 'primevideo', amazon: 'primevideo', amazonprime: 'primevideo', yutub: 'youtube', disney: 'disney', hbo: 'max', hbomax: 'max', movistar: 'movistarplus', atresplayer: 'atresplayer', antena3: 'atresplayer', mitele: 'mitele', rtve: 'rtveplay', tienda: 'playstore', playstore: 'playstore', googleplay: 'playstore' };
const junto = t => llano(t).replace(/[+]/g, 'plus').replace(/[^a-z0-9ñ]/g, '');
function lejos(a, b) {   // cuántas letras cambian
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q.push(Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))); p = q; }
  return p[b.length];
}
function buscaApp(x, apps) {
  const q0 = junto(x), ops = [q0]; if (tiene(ALIAS, q0)) ops.push(ALIAS[q0]); if (!q0) return null;
  const l = apps.map(a => [a, junto(a.n)]).filter(a => a[1]), mira = f => { for (const q of ops) for (const a of l) if (f(a[1], q)) return a[0]; return null; };
  return mira((n, q) => n === q) || mira((n, q) => q.length > 2 && n.indexOf(q) === 0) || mira((n, q) => q.length > 3 && n.indexOf(q) > 0) ||
    mira((n, q) => n.length > 3 && q.indexOf(n) === 0 && q.length - n.length < 4) || mira((n, q) => q.length > 4 && lejos(n, q) <= (q.length > 6 ? 2 : 1));
}
if (typeof module !== 'undefined') module.exports = { entiende, llano, numeros, cuenta, duracion, horaDe, bonito, buscaApp };
