/* Lo único para lo que SOFIA usa internet: el tiempo (Open-Meteo), Wikipedia y su IA (worker/sofia-ia.js, en el Cloudflare de Álvaro, plan gratuito).
   La lista de sitios permitidos está en index.html (connect-src); si añades uno, ponlo también ahí. */
'use strict';
function trae(u) {
  return Promise.race([fetch(u, { credentials: 'omit', referrerPolicy: 'no-referrer' }).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }), new Promise((_, no) => setTimeout(() => no(Error('tarda')), 12000))]);
}
const fallo = t => Object.assign(Error(t), { noEsta: t });

// ---------- El tiempo ----------
/** Entre sitios con el mismo nombre, gana el de España salvo que fuera haya uno muchísimo más grande. */
function buscaLugar(n) {
  return trae('https://geocoding-api.open-meteo.com/v1/search?count=10&language=es&format=json&name=' + encodeURIComponent(n)).then(d => {
    const peso = x => (x.population || 300) * (x.country_code === 'ES' ? 30 : 1), l = (d.results || []).filter(x => /^(?:PPL|ADM|ISL)/.test(x.feature_code || 'PPL')).sort((a, b) => peso(b) - peso(a));
    if (!l.length) throw fallo('No encuentro ' + n + '. Prueba con otro pueblo o ciudad cercana.');
    return { n: l[0].name, lat: Math.round(l[0].latitude * 100) / 100, lon: Math.round(l[0].longitude * 100) / 100 };
  });
}
const prevision = l => trae('https://api.open-meteo.com/v1/forecast?latitude=' + l.lat + '&longitude=' + l.lon + '&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=8');
/** Todo lo del panel de inicio. */
const previsionPanel = l => trae('https://api.open-meteo.com/v1/forecast?latitude=' + l.lat + '&longitude=' + l.lon + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max&timezone=auto&forecast_days=6');
/** Lo que pasó tal día como hoy, según Wikipedia. */
const talDia = d => trae('https://es.wikipedia.org/api/rest_v1/feed/onthisday/events/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + String(d.getDate()).padStart(2, '0'));
const CIELO = [[0, '☀️', 'despejado'], [1, '🌤️', 'casi despejado'], [2, '⛅', 'con nubes y claros'], [3, '☁️', 'nublado'], [48, '🌫️', 'con niebla'], [57, '🌦️', 'con llovizna'], [61, '🌦️', 'con lluvia débil'], [65, '🌧️', 'con lluvia'], [67, '🌧️', 'con lluvia helada'],
  [77, '🌨️', 'con nieve'], [82, '🌧️', 'con chubascos'], [86, '🌨️', 'con chubascos de nieve'], [99, '⛈️', 'con tormenta']];
const cielo = c => CIELO.filter(x => c <= x[0])[0] || ['', '', 'variable'];
const DS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
/** dia: 0 hoy, 1 mañana, 2 pasado, 'semana', 'finde' o el nombre de un día sin tildes. */
function cuentaTiempo(l, p, dia) {
  const d = p.daily, sem = d.time.map(x => new Date(x + 'T12:00:00').getDay()), g = x => { const n = Math.round(x); return n < 0 ? 'menos ' + -n : String(n); };
  const nombre = i => i === 0 ? 'hoy' : i === 1 ? 'mañana' : 'el ' + DS[sem[i]], mayus = t => t[0].toUpperCase() + t.slice(1);
  const uno = i => { const ll = d.precipitation_probability_max[i]; return mayus(nombre(i)) + ', ' + cielo(d.weather_code[i])[2] + ', máxima de ' + g(d.temperature_2m_max[i]) + ' y mínima de ' + g(d.temperature_2m_min[i]) + (ll === null || ll === undefined ? '' : ll < 10 ? ', sin lluvia' : ', lluvia al ' + Math.round(ll) + ' %') + '.'; };
  let que;
  if (dia === 'finde') { que = []; for (let i = 0; i < sem.length && que.length < 2; i++) if (sem[i] === 6 || (sem[i] === 0 && (i === 0 || que.length))) { que.push(i); if (sem[i] === 0) break; } }
  else if (dia === 'semana') que = [0, 1, 2, 3];
  else if (typeof dia === 'string') { const k = DS.map(x => x.replace('é', 'e').replace('á', 'a')).indexOf(dia); que = [sem.indexOf(k)]; }
  else que = [dia];
  const a = p.current, ahora = que[0] === 0 && a ? 'Ahora hay ' + g(a.temperature_2m) + (Math.abs(Math.round(a.temperature_2m)) === 1 ? ' grado' : ' grados') + '. ' : '';
  return { dice: 'En ' + l.n + ': ' + ahora + que.map(uno).join(' '),
    filas: d.time.slice(0, 7).map((_, i) => [cielo(d.weather_code[i])[1] + ' ' + mayus(nombre(i).replace('el ', '')) + ':', Math.round(d.temperature_2m_max[i]) + '° / ' + Math.round(d.temperature_2m_min[i]) + '°' + (d.precipitation_probability_max[i] >= 10 ? ' · 💧 ' + Math.round(d.precipitation_probability_max[i]) + ' %' : '')]) };
}

// ---------- Wikipedia ----------
function articulo(q) {
  const u = 'https://es.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&generator=search&gsrlimit=6&gsrsearch=' + encodeURIComponent(q) +
    '&prop=extracts%7Cpageprops%7Cpageimages&exintro=1&explaintext=1&exlimit=6&ppprop=disambiguation&piprop=thumbnail&pithumbsize=400&redirects=1';
  // Si Wikipedia está ocupada, un segundo intento y ya está
  return trae(u).catch(() => new Promise(r => setTimeout(r, 2500)).then(() => trae(u))).then(d => {
    const l = ((d.query || {}).pages || []).filter(p => p.extract && p.extract.length > 40 && !(p.pageprops && 'disambiguation' in p.pageprops)).sort((a, b) => a.index - b.index);
    if (!l.length) throw fallo('No encuentro nada sobre ' + q + ' en Wikipedia.');
    const k = junto(q), a = l.filter(p => junto(p.title) === k)[0] || l[0]; return { titulo: a.title, texto: a.extract, foto: a.thumbnail && a.thumbnail.source };
  });
}
/** Quita paréntesis y notas, y parte el texto en trozos de un par de frases para leerlos en voz alta. */
function trozos(t) {
  let a; do { a = t; t = t.replace(/\s*[(\[][^()\[\]]*[)\]]/g, ''); } while (a !== t);
  t = t.replace(/[\u200b\u00ad]/g, '').replace(/\s+/g, ' ').replace(/ ([,.;:])/g, '$1').trim();
  const f = []; let x = '';
  t.split(/([.!?]) (?=[A-ZÁÉÍÓÚÑ¿¡«"0-9])/).forEach((p, i) => { if (i % 2) { x += p; if (!/(?:\b[A-ZÁÉÍÓÚa-z]|\b(?:Dr|Dra|Sr|Sra|Sta|Sto|núm|etc|aprox|EE|UU|St|Jr))\.$/.test(x) && x.length > 25) { f.push(x); x = ''; } else x += ' '; } else x += p; });
  if (x.trim()) f.push(x.trim());
  const s = []; f.forEach(y => { const u = s.length - 1; if (u >= 0 && s[u].length + y.length < 300) s[u] += ' ' + y; else s.push(y.length > 400 ? y.slice(0, 400).replace(/[\s,;:]+\S*$/, '') + '…' : y); });
  return s.slice(0, 8);
}
// ---------- La IA ----------
const IA = 'https://sofia-ia.cumple-sofia.workers.dev';
/** Mientras hablas, deja la conexión abierta: la respuesta llega antes. No envía nada de lo que dices. */
function preparaIA() { const a = document.getElementById('prepara'); if (a) a.remove(); const l = document.createElement('link'); l.id = 'prepara'; l.rel = 'preconnect'; l.href = IA; l.crossOrigin = 'anonymous'; document.head.appendChild(l); }
/** Contesta con texto, o con {orden} si lo que se pide es algo que SOFIA sabe hacer. antes: las últimas preguntas y respuestas, para poder decir «¿y cuántos años tiene?». Solo se envía eso y la pregunta. */
function preguntaIA(p, antes) {   // text/plain: así el navegador no hace una petición de más
  const r = fetch(IA, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ p, h: antes, o: 1 }) })
    .then(x => x.json().then(d => { if (d.o) return { orden: d.o }; if (d.r) return d.r; throw Object.assign(Error(d.e), { ia: d.e || 'fallo' }); }));
  return Promise.race([r, new Promise((_, no) => setTimeout(() => no(Error('tarda')), 20000))]);
}
if (typeof module !== 'undefined') module.exports = { trozos, cuentaTiempo };
