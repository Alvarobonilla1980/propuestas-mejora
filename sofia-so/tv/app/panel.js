/* El panel de inicio: un cielo que cambia con la hora y el tiempo de verdad, y tarjetas con lo del día.
   Se ve cuando no se está hablando con SOFIA. El cielo y las gráficas se dibujan una vez cada rato; lo que se mueve (nubes, lluvia, nieve) lo mueve el CSS. */
'use strict';
const mezcla = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), rgbDe = (c, a) => 'rgba(' + c.map(Math.round).join() + ',' + (a === undefined ? 1 : a) + ')';
const SEM = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const mayusc = t => t ? t[0].toUpperCase() + t.slice(1) : t, gr = x => Math.round(x) + 0 + '°', hm = d => d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');

// ---------- Luna, fiestas y efemérides ----------
/** Parte del ciclo de la luna: 0 nueva, 0,5 llena. Cuenta desde la luna nueva del 6 de enero de 2000. */
const luna = d => { const x = (d.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853; return x - Math.floor(x); };
const LUNAS = [['🌑', 'Luna nueva'], ['🌒', 'Luna creciente'], ['🌓', 'Cuarto creciente'], ['🌔', 'Casi luna llena'], ['🌕', 'Luna llena'], ['🌖', 'Luna menguante'], ['🌗', 'Cuarto menguante'], ['🌘', 'Luna menguante']];
const nombreLuna = d => LUNAS[Math.round(luna(d) * 8) % 8];
const hastaLlena = d => Math.round(((.5 - luna(d) + 1) % 1) * 29.53);
function pascua(a) { const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = Math.floor(c / 4), f = c % 4, g = Math.floor((8 * c + 13) / 25), h = (19 * b + c - e - g + 15) % 30, i = Math.floor(d / 4), k = d % 4, l = (32 + 2 * f + 2 * i - h - k) % 7, m = Math.floor((b + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return new Date(a, Math.floor(n / 31) - 1, n % 31 + 1); }
function fiestas(a) {
  const ult = m => { const d = new Date(a, m + 1, 0); return d.getDate() - d.getDay(); }, p = pascua(a), mayo = new Date(a, 4, 1).getDay();
  return [[0, 1, '🎉', 'Año Nuevo'], [0, 6, '👑', 'Reyes'], [1, 14, '💘', 'San Valentín'], [2, 19, '👔', 'el Día del Padre'], [2, 20, '🌸', 'la primavera'], [2, ult(2), '🕒', 'el cambio de hora de verano'], [p.getMonth(), p.getDate(), '🐣', 'el Domingo de Pascua'],
    [4, 1, '🛠️', 'el Día del Trabajo'], [4, mayo ? 8 - mayo : 1, '💐', 'el Día de la Madre'], [5, 21, '☀️', 'el verano'], [5, 24, '🔥', 'San Juan'], [7, 15, '🏖️', 'la Virgen de agosto'], [8, 23, '🍂', 'el otoño'], [9, 12, '🇪🇸', 'la Fiesta Nacional'], [9, ult(9), '🕒', 'el cambio de hora de invierno'],
    [9, 31, '🎃', 'Halloween'], [10, 1, '🕯️', 'Todos los Santos'], [11, 6, '📜', 'el Día de la Constitución'], [11, 8, '🕊️', 'la Inmaculada'], [11, 25, '🎄', 'Navidad'], [11, 31, '🥂', 'Nochevieja']].map(f => ({ d: new Date(a, f[0], f[1]), i: f[2], n: f[3] }));
}
function proxima(h) { const hoy = new Date(h.getFullYear(), h.getMonth(), h.getDate()), l = fiestas(h.getFullYear()).concat(fiestas(h.getFullYear() + 1)).map(f => ({ i: f.i, n: f.n, q: Math.round((f.d - hoy) / 864e5) })); return l.filter(f => f.q >= 0).sort((a, b) => a.q - b.q)[0]; }
const cuentaFiesta = f => f.q === 0 ? '¡Hoy es ' + f.n + '!' : f.q === 1 ? 'Mañana es ' + f.n : (f.q === 1 ? 'Falta ' : 'Faltan ') + f.q + ' días para ' + f.n;
// De Wikipedia, solo cosas bonitas: puede haber niños delante
const FEO = /muer|mata|asesin|guerra|ataque|bomb|terror|atent|accident|víctim|ejecu|dictad|golpe de estado|masacr|invad|invasi|ejército|militar|batalla|herid|terremoto|sismo|incendi|epidem|pandem|covid|violen|viol[aó]|secuest|armad[ao]|misil|nazi|holocaust|explo[ts]|estrell|hund|naufrag|catástrof|tragedia|cárcel|prisi|preso|detien|arrest|conden|esclav|suicid|protest|huelga|dimi|nuclear|disuel|tropas|derrot|conquist|rebel|revoluci|sexual|drog|inundaci|huracán|tsunami|colision|choca|sangr|cadáver|fallec|independ|presidente|elecci/i;
const BONITO = /descubr|invent|primera vez|primer[ao]?\b|estren|inaugur|publica|sonda|nave|luna|planeta|astronaut|telescop|patent|récord|gana |museo|premio|película|canción|álbum|disco|libro|novela|teléfono|televisi|radio|avión|vuelo|tren|animal|dinosaur|fósil/i;
function efemerides(d) {
  return (d.events || []).filter(e => e.text && e.year && e.text.length > 30 && e.text.length < 190 && BONITO.test(e.text) && !FEO.test(e.text)).map(e => [e.year, mayusc(e.text.replace(/\s+/g, ' ').replace(/[\s.]*$/, '.')).replace(/ ([,.;:])/g, '$1')]).sort((a, b) => a[1].length - b[1].length).slice(0, 8);
}

// ---------- Lo que conviene saber ----------
const esAgua = c => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95, esNieve = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
const horaTxt = h => (h % 12 === 1 ? 'la ' : 'las ') + (h % 12 || 12) + (h < 6 ? ' de la madrugada' : h < 13 ? (h === 12 ? ' del mediodía' : ' de la mañana') : h < 21 ? ' de la tarde' : ' de la noche');
/** Posición de la hora actual en la previsión por horas. */
const ahoraEn = (p, d) => { const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + ':00'; return p.hourly.time.indexOf(k); };
function consejo(p, d) {
  const i = ahoraEn(p, d), h = p.hourly, D = p.daily, c = p.current; if (i < 0) return '';
  const moja = k => h.precipitation_probability[k] >= 50, dia = D.time.indexOf(h.time[i].slice(0, 10)), max = D.temperature_2m_max, min = D.temperature_2m_min;
  if (esNieve(c.weather_code)) return '¡Está nevando! Asómate a la ventana.';
  if (esAgua(c.weather_code)) { for (let k = i + 1; k < i + 13 && k < h.time.length; k++) if (h.precipitation_probability[k] < 35) return 'Está lloviendo. Puede parar sobre ' + horaTxt(+h.time[k].slice(11, 13)) + '.'; return 'Está lloviendo, y tiene para rato. Día de sofá.'; }
  for (let k = i + 1; k < i + 13 && k < h.time.length; k++) if (moja(k)) return (esNieve(h.weather_code[k]) ? 'Puede nevar sobre ' : 'Coge el paraguas: puede llover sobre ') + horaTxt(+h.time[k].slice(11, 13)) + '.';
  if (c.wind_speed_10m >= 40) return 'Hace mucho viento. Ojo con la ropa tendida.';
  if (d.getHours() < 18 && max[dia] >= 34) return 'Hoy aprieta el calor. Bebe agua y busca la sombra.';
  if (d.getHours() < 15 && D.uv_index_max[dia] >= 7) return 'El sol pega fuerte. Ponte crema si sales.';
  if (max[dia + 1] !== undefined && max[dia] - max[dia + 1] >= 4) return 'Mañana refresca: ' + Math.round(max[dia] - max[dia + 1]) + ' grados menos que hoy.';
  if (max[dia + 1] !== undefined && max[dia + 1] - max[dia] >= 4) return 'Mañana sube la temperatura: ' + Math.round(max[dia + 1] - max[dia]) + ' grados más.';
  if (min[dia + 1] !== undefined && d.getHours() >= 17 && min[dia + 1] <= 3) return 'Esta noche hará frío: bajará a ' + gr(min[dia + 1]).replace('-', 'menos ') + '.';
  if (d.getHours() >= 20 && c.weather_code <= 1) return hastaLlena(d) <= 1 ? 'Noche despejada y con luna llena. Sal a verla.' : 'Noche despejada, buena para mirar las estrellas.';
  return 'Sin lluvia a la vista en las próximas horas.';
}

// ---------- El cielo ----------
// h: horas desde que sale el sol o hasta que se pone (negativo, de noche). Cada fila: arriba, en medio y en el horizonte.
const TONOS = [[-1.2, [5, 7, 24], [13, 17, 52], [30, 35, 84]], [-.4, [17, 20, 66], [74, 52, 120], [176, 92, 120]], [.15, [38, 54, 120], [176, 98, 112], [244, 164, 96]], [1, [33, 92, 166], [92, 146, 200], [226, 196, 160]], [2, [22, 88, 168], [62, 136, 206], [136, 188, 228]]];
function tonos(h, nublado) {
  let i = 0; while (i < TONOS.length - 2 && h > TONOS[i + 1][0]) i++;
  const a = TONOS[i], b = TONOS[i + 1], k = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0])));
  return [1, 2, 3].map(j => { const c = mezcla(a[j], b[j], k), g = c[0] * .3 + c[1] * .5 + c[2] * .2; return mezcla(c, [g * .78, g * .84, g * .95], nublado); });
}
/** Números al azar pero siempre los mismos: el pueblo y las estrellas no cambian de sitio. */
function dado(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const nubosidad = c => c === 0 ? 0 : c === 1 ? .15 : c === 2 ? .4 : c <= 48 ? .8 : .9;
function pintaCielo(d, orto, ocaso, codigo) {
  const c = $('cielo').getContext('2d'), W = 960, H = 540, t = d.getTime(), dia = t >= orto && t <= ocaso, h = Math.min(Math.abs(t - orto), Math.abs(t - ocaso)) / 36e5 * (dia ? 1 : -1), nub = nubosidad(codigo), T = tonos(h, nub * .8), r = dado(77);
  let g = c.createLinearGradient(0, 0, 0, H * .86); g.addColorStop(0, rgbDe(T[0])); g.addColorStop(.55, rgbDe(T[1])); g.addColorStop(1, rgbDe(T[2])); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const noche = Math.max(0, Math.min(1, (-h - .1) / .8));
  if (noche && nub < .7) for (let i = 0; i < 170; i++) { const y = r() * H * .72, x = r() * W, k = r(); c.fillStyle = 'rgba(255,255,255,' + (noche * (1 - nub) * (.25 + k * .7)).toFixed(2) + ')'; c.beginPath(); c.arc(x, y, .5 + k * k * 1.3, 0, 7); c.fill(); }
  const arco = f => [W * (.08 + .84 * f), H * (.74 - .58 * Math.sin(Math.PI * f))];
  if (dia) {   // el sol, donde toca
    const [x, y] = arco((t - orto) / (ocaso - orto)), a = 1 - nub * .75, cal = Math.max(0, Math.min(1, 1 - h / 1.5)), col = mezcla([255, 248, 214], [255, 190, 110], cal);
    g = c.createRadialGradient(x, y, 8, x, y, 230); g.addColorStop(0, rgbDe(col, .75 * a)); g.addColorStop(.25, rgbDe(col, .25 * a)); g.addColorStop(1, rgbDe(col, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (nub < .7) { c.fillStyle = rgbDe(mezcla(col, [255, 255, 255], .5), 1 - nub * .4); c.beginPath(); c.arc(x, y, 25, 0, 7); c.fill(); }
  } else if (nub < .85) {   // la luna, con su fase de verdad
    const largo = 864e5 - (ocaso - orto), f = ((t - ocaso + 864e5) % 864e5) / largo, [x, y] = arco(Math.min(.98, f)), p = luna(d), R = 23, a = (1 - nub) * Math.min(1, noche + .3), luz = (1 - Math.cos(p * 2 * Math.PI)) / 2;
    g = c.createRadialGradient(x, y, R, x, y, 130); g.addColorStop(0, 'rgba(210,220,255,' + .3 * luz * a + ')'); g.addColorStop(1, 'rgba(210,220,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(120,130,170,' + .18 * a + ')'; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
    c.fillStyle = 'rgba(244,242,228,' + a + ')'; c.beginPath(); const s = p < .5 ? 1 : -1, e = Math.cos(p * 2 * Math.PI);   // media luna de luz, más o menos la otra media
    c.arc(x, y, R, -Math.PI / 2, Math.PI / 2, s < 0); c.ellipse(x, y, Math.abs(e) * R, R, 0, Math.PI / 2, -Math.PI / 2, (e > 0) === (s > 0)); c.fill();
  }
  // montes y un pueblo con las luces encendidas de noche
  const osc = mezcla(T[2], [12, 14, 34], .45), cerca = mezcla(T[1], [8, 9, 26], .78);
  const monte = (base, alto, s, col) => { c.fillStyle = rgbDe(col); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 8) c.lineTo(x, base - alto * (.5 + .32 * Math.sin(x / 97 + s) + .18 * Math.sin(x / 41 + s * 2.3))); c.lineTo(W, H); c.fill(); };
  monte(H * .84, 92, 1, mezcla(osc, T[2], .35)); monte(H * .89, 74, 4, osc);
  c.fillStyle = rgbDe(cerca); c.fillRect(0, H * .9 - 2, W, H); let x = -6; const luces = [];
  while (x < W) { const w = 20 + r() * 26, a = 12 + r() * 24, y = H * .9 - a; c.fillRect(x, y, w + 1, a + 2); if (r() < .6) { c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x + w / 2, y - 9); c.lineTo(x + w + 2, y); c.fill(); } for (let k = x + 5; k < x + w - 6; k += 9) for (let j = y + 5; j < H * .9 - 6; j += 9) if (r() < .5) luces.push([k, j]); x += w; }
  c.fillRect(612, H * .9 - 62, 17, 64); c.beginPath(); c.moveTo(609, H * .9 - 62); c.lineTo(620.5, H * .9 - 86); c.lineTo(632, H * .9 - 62); c.fill(); luces.push([618, H * .9 - 54]);
  if (h < .5) { c.fillStyle = 'rgba(255,205,120,' + Math.min(1, .35 + Math.max(0, .5 - h) * .6) + ')'; luces.forEach(l => c.fillRect(l[0], l[1], 4, 4.5)); }
  if (codigo === 45 || codigo === 48) { g = c.createLinearGradient(0, H * .4, 0, H); g.addColorStop(0, 'rgba(200,205,220,0)'); g.addColorStop(.7, 'rgba(200,205,220,.5)'); g.addColorStop(1, 'rgba(200,205,220,.2)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  return { h };
}
/** Las capas que se mueven. Cada una lleva el dibujo dos veces seguidas: así la vuelta no se nota. */
function pintaCapas(codigo, h) {
  const n = $('nubes'), nub = nubosidad(codigo), r = dado(codigo + 5); let c = n.getContext('2d'); c.clearRect(0, 0, 1920, 300); n.hidden = !nub;
  const col = mezcla([40, 44, 78], codigo >= 51 ? [150, 158, 176] : [255, 250, 245], Math.max(0, Math.min(1, (h + .8) / 1.8)));
  for (let i = 0; i < Math.round(nub * 15); i++) { const x = r() * 960, y = 20 + r() * 170, s = .7 + r() * 1.1; for (let k = 0; k < 7; k++) { const a = (x + (k - 3) * 24 * s + 960) % 960, b = y + (r() - .5) * 20 * s, R = (24 + r() * 24) * s; for (const q of [-960, 0, 960, 1920]) { const g = c.createRadialGradient(a + q, b, 0, a + q, b, R); g.addColorStop(0, rgbDe(col, .34)); g.addColorStop(1, rgbDe(col, 0)); c.fillStyle = g; c.fillRect(a + q - R, b - R, 2 * R, 2 * R); } } }
  const l = $('cae'), nieve = esNieve(codigo), agua = esAgua(codigo); l.hidden = !nieve && !agua; l.className = nieve ? 'nieve' : ''; if (l.hidden) return; c = l.getContext('2d'); c.clearRect(0, 0, 960, 1080);
  c.strokeStyle = 'rgba(200,220,255,.4)'; c.fillStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.2;
  for (let i = 0; i < (nieve ? 90 : codigo >= 63 ? 130 : 75); i++) { const x = r() * 960, y = r() * 540, k = 8 + r() * 14, s = 1 + r() * 2; for (const q of [-540, 0, 540, 1080]) { c.beginPath(); if (nieve) { c.arc(x, y + q, s, 0, 7); c.fill(); } else { c.moveTo(x, y + q); c.lineTo(x - k * .18, y + q + k); c.stroke(); } } }
}

// ---------- Las tarjetas ----------
function pintaHoras(p, d) {
  const i = Math.max(0, ahoraEn(p, d)), h = p.hourly, N = 12, c = $('pHoras').getContext('2d'), W = 800, H = 250, T = h.temperature_2m.slice(i, i + N), mn = Math.min(...T), mx = Math.max(...T), X = k => 34 + k * (W - 68) / (N - 1), Y = v => 126 - (mx - mn < 1 ? .5 : (v - mn) / (mx - mn)) * 70;
  c.clearRect(0, 0, W, H); c.textAlign = 'center';
  T.forEach((_, k) => { const ll = h.precipitation_probability[i + k] || 0; if (ll >= 10) { const a = ll / 100 * 62; c.fillStyle = 'rgba(96,180,255,.55)'; c.fillRect(X(k) - 14, 206 - a, 28, a); } });
  const linea = () => { c.beginPath(); c.moveTo(X(0), Y(T[0])); for (let k = 1; k < T.length; k++) { const m = (X(k - 1) + X(k)) / 2; c.bezierCurveTo(m, Y(T[k - 1]), m, Y(T[k]), X(k), Y(T[k])); } };
  linea(); c.lineTo(X(T.length - 1), 206); c.lineTo(X(0), 206); let g = c.createLinearGradient(0, 50, 0, 206); g.addColorStop(0, 'rgba(255,200,110,.38)'); g.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = g; c.fill();
  linea(); g = c.createLinearGradient(0, 50, 0, 130); g.addColorStop(0, '#ffb454'); g.addColorStop(1, '#7cc4ff'); c.strokeStyle = g; c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
  T.forEach((v, k) => { c.fillStyle = '#fff'; c.font = '600 30px Roboto,"Noto Sans",sans-serif'; if (k % 2 === 0 || k === T.length - 1) c.fillText(gr(v), X(k), Y(v) - 16); c.fillStyle = 'rgba(255,255,255,.75)'; c.font = '26px Roboto,"Noto Sans",sans-serif'; if (k % 2 === 0) c.fillText(k ? +h.time[i + k].slice(11, 13) + ' h' : 'Ahora', X(k) + (k ? 0 : 6), 238); });
  c.fillStyle = '#fff'; c.beginPath(); c.arc(X(0), Y(T[0]), 8, 0, 7); c.fill();
}
const hijo = (p, e, t, cl) => { const x = document.createElement(e); if (t !== undefined) x.textContent = t; if (cl) x.className = cl; p.appendChild(x); return x; };
function pintaDias(p, d) {
  const D = p.daily, hoy = p.hourly.time[Math.max(0, ahoraEn(p, d))].slice(0, 10), i = Math.max(0, D.time.indexOf(hoy)), l = D.time.slice(i, i + 5), B = $('pDias'); B.textContent = '';
  l.forEach((x, k) => { const q = i + k, f = new Date(x + 'T12:00:00'), e = hijo(B, 'div'); hijo(e, 'b', k ? mayusc(SEM[f.getDay()].slice(0, 3)) : 'Hoy'); hijo(e, 'i', cielo(D.weather_code[q])[1]); hijo(e, 'span', gr(D.temperature_2m_max[q])); hijo(e, 'em', gr(D.temperature_2m_min[q])); hijo(e, 'small', D.precipitation_probability_max[q] >= 20 ? '💧' + Math.round(D.precipitation_probability_max[q]) + '%' : ' '); });
}
function pintaSol(d, orto, ocaso) {
  const c = $('pSol').getContext('2d'), f = (d - orto) / (ocaso - orto), R = 128, x0 = 200, y0 = 150; c.clearRect(0, 0, 400, 170); c.lineCap = 'round'; c.lineWidth = 6;
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.arc(x0, y0, R, Math.PI, 0); c.stroke(); const k = Math.max(0, Math.min(1, f));
  if (k > 0) { c.strokeStyle = '#ffc35a'; c.beginPath(); c.arc(x0, y0, R, Math.PI, Math.PI * (1 + k)); c.stroke(); }
  if (f >= 0 && f <= 1) { const a = Math.PI * (1 + f); c.fillStyle = '#fff2c4'; c.beginPath(); c.arc(x0 + R * Math.cos(a), y0 + R * Math.sin(a), 14, 0, 7); c.fill(); }
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '600 32px Roboto,"Noto Sans",sans-serif'; const q = Math.round((f < 0 ? orto - d : f <= 1 ? ocaso - d : 0) / 6e4);
  c.fillText(q > 0 ? (q >= 60 ? Math.floor(q / 60) + ' h ' : '') + q % 60 + ' min' : nombreLuna(d)[0], x0, y0 - 34); c.font = '26px Roboto,"Noto Sans",sans-serif'; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText(f < 0 ? 'para que amanezca' : f <= 1 ? 'de sol quedan' : 'ya es de noche', x0, y0 - 4);
}

// ---------- Juntarlo todo ----------
const P = { ve: false, p: null, t: 0, pide: 0, min: -1, carta: -1, giro: 0, efe: null, cielo: '', capas: '' };
/** Las cartas que van pasando abajo a la izquierda: [icono, título, texto]. */
function cartas(d) {
  const f = proxima(d), L = nombreLuna(d), q = hastaLlena(d), l = [[f.i, cuentaFiesta(f), '']], n = notas.length;
  (P.efe || []).forEach((e, k) => l.splice(1 + k * 2, 0, ['📖', 'Tal día como hoy, en ' + e[0], e[1]]));
  l.splice(2, 0, [L[0], L[1], q === 0 ? 'Esta noche es la buena.' : q === 1 ? 'Mañana, luna llena.' : 'La próxima luna llena, en ' + q + ' días.']);
  if (n) l.splice(3, 0, ['📝', n === 1 ? 'Tienes una nota' : 'Tienes ' + n + ' notas', notas[n - 1]]);
  l.push(['💡', 'Prueba a decir', elige(['«Estoy aburrido, ponme algo de risa»', '«Abre el Juego Sofía»', '«Cuéntame un chiste»', '«¿Qué tal el día?»', '«Avísame en diez minutos del horno»'])]); return l;
}
function pasaCarta() {
  const l = cartas(new Date()), x = l[P.carta = (P.carta + 1) % l.length], e = $('pCarta'); e.classList.add('fuera');
  setTimeout(() => { $('pcI').textContent = x[0]; $('pcT').textContent = x[1]; $('pcX').textContent = x[2]; $('pcX').hidden = !x[2]; e.classList.remove('fuera'); }, 350);
}
const solDe = d => {   // si no hay previsión, horas corrientes
  if (P.p) { const D = P.p.daily, i = D.time.indexOf(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')); if (i >= 0) return [+new Date(D.sunrise[i]), +new Date(D.sunset[i])]; }
  return [7.5, 19.5].map(h => +new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(h), 30));
};
function pintaPanel() {
  const d = new Date(), c = ciudad(), p = P.p, h = d.getHours(), n = lee('nombre', ''), [a, b] = solDe(d), cod = p ? p.current.weather_code : 1, k = [cod, a, Math.floor(d / 3e5)].join();
  if (k !== P.cielo) { P.cielo = k; const x = pintaCielo(d, a, b, cod), q = cod + ',' + Math.round(x.h * 3); if (q !== P.capas) { P.capas = q; pintaCapas(cod, x.h); } $('rayo').hidden = cod < 95; }   // es lo que más cuesta: cada cinco minutos
  $('pHola').textContent = (h < 6 || h > 20 ? 'Buenas noches' : h < 14 ? 'Buenos días' : 'Buenas tardes') + (n ? ', ' + n : ''); $('pFecha').textContent = mayusc(SEM[d.getDay()]) + ', ' + d.getDate() + ' de ' + MES[d.getMonth()];
  $('panel').className = p ? '' : 'solo';
  if (!p) { $('pIcono').textContent = '📍'; $('pGrados').textContent = ''; $('pCielo').textContent = c ? 'El tiempo no me llega ahora' : 'Dime dónde vives'; $('pConsejo').textContent = c ? 'Lo intento otra vez en un rato.' : 'Pulsa OK y di, por ejemplo: «Vivo en Valencia».'; return; }
  const q = p.current; $('pIcono').textContent = q.is_day === 0 && q.weather_code <= 1 ? nombreLuna(d)[0] : cielo(q.weather_code)[1]; $('pGrados').textContent = gr(q.temperature_2m); $('pCielo').textContent = c.n + ' · ' + cielo(q.weather_code)[2].replace(/^con /, ''); $('pConsejo').textContent = consejo(p, d);
  pintaHoras(p, d); pintaDias(p, d); pintaSol(d, a, b); $('pOrto').textContent = '🌅 ' + hm(new Date(a)); $('pOcaso').textContent = '🌇 ' + hm(new Date(b));
  $('pMas').textContent = ''; const uv = p.daily.uv_index_max[Math.max(0, p.daily.time.indexOf(p.hourly.time[Math.max(0, ahoraEn(p, d))].slice(0, 10)))] || 0;
  [['🌡️', 'Sensación', gr(q.apparent_temperature)], ['💨', 'Viento', Math.round(q.wind_speed_10m) + ' km/h'], ['💧', 'Humedad', Math.round(q.relative_humidity_2m) + ' %'], q.is_day === 0 ? [nombreLuna(d)[0]].concat(/^Cuarto/.test(nombreLuna(d)[1]) ? nombreLuna(d)[1].split(' ') : ['Luna', nombreLuna(d)[1].replace(/luna /i, '').toLowerCase()]) : ['😎', 'Sol (UV)', uv < 3 ? 'flojo' : uv < 6 ? 'medio' : uv < 8 ? 'alto' : 'muy alto']].forEach(x => { const f = hijo($('pMas'), 'p'); hijo(f, 'i', x[0]); hijo(f, 'span', x[1]); hijo(f, 'b', x[2]); });
}
/** Pide la previsión cada media hora, y las efemérides una vez al día. Si no hay internet, vale la última de hace menos de seis horas. */
function datosPanel(ya) {
  const c = ciudad(), t = Date.now(), d = new Date();
  if (!P.p) { const g = lee('panel', null); if (g && c && g.c === c.n && t - g.t < 216e5) { P.p = g.p; P.t = g.t; } }
  if (c && (ya || t - P.t > 18e5) && t - P.pide > (ya ? 0 : 12e4)) {
    P.pide = t; previsionPanel(c).then(p => { if (ciudad().n !== c.n) return; P.p = p; P.t = Date.now(); guarda('panel', { c: c.n, t: P.t, p }); if (P.ve) pintaPanel(); }).catch(() => { if (Date.now() - P.t > 216e5 && P.p) { P.p = null; if (P.ve) pintaPanel(); } });
  }
  const k = d.getMonth() + 1 + '/' + d.getDate(), g = lee('efe', null);
  if (g && g.k === k) P.efe = g.l; else if (P.efeK !== k) { P.efeK = k; P.efe = null; talDia(d).then(x => { P.efe = efemerides(x); guarda('efe', { k, l: P.efe }); }).catch(() => { P.efe = null; setTimeout(() => { P.efeK = ''; }, 18e5); }); }
}
/** Cada segundo, mientras se ve. */
function latePanel() {
  if (!P.ve || E.fuera) return; const d = new Date(), m = d.getMinutes(); if (++P.giro % 14 === 0) pasaCarta();
  if (m !== P.min) { P.min = m; $('pHora').textContent = hm(d); datosPanel(); if (m % 5 === 0 || P.p) pintaPanel(); }
}
function verPanel(si) {
  if (si === P.ve) return; P.ve = si; document.body.className = si ? 'panel' : ''; $('panel').hidden = !si;
  $(si ? 'cabeza' : 'centro').insertBefore($('bola'), $(si ? 'cabeza' : 'centro').firstChild);
  if (si) { P.min = new Date().getMinutes(); $('pHora').textContent = hm(new Date()); datosPanel(); pintaPanel(); if (P.carta < 0) pasaCarta(); }
}
/** Lo que dice con «¿Qué tal el día?». */
function resumen() {
  const d = new Date(), h = d.getHours(), n = lee('nombre', ''), p = P.p, c = ciudad(), f = proxima(d), l = [(h < 6 || h > 20 ? 'Buenas noches' : h < 14 ? 'Buenos días' : 'Buenas tardes') + (n ? ', ' + n : '') + '. Hoy es ' + SEM[d.getDay()] + ', ' + d.getDate() + ' de ' + MES[d.getMonth()] + '.'];
  if (p && c) { const D = p.daily, i = Math.max(0, D.time.indexOf(p.hourly.time[Math.max(0, ahoraEn(p, d))].slice(0, 10))), g = x => Math.round(x) < 0 ? 'menos ' + -Math.round(x) : Math.round(x); l.push('En ' + c.n + ' hay ' + g(p.current.temperature_2m) + ' grados, ' + cielo(p.current.weather_code)[2] + '. Hoy, entre ' + g(D.temperature_2m_min[i]) + ' y ' + g(D.temperature_2m_max[i]) + '.', consejo(p, d)); }
  if (f.q < 15) l.push(cuentaFiesta(f) + '.'); if (avisos.length) l.push(avisos.length === 1 ? 'Tienes un aviso puesto.' : 'Tienes ' + avisos.length + ' avisos puestos.'); if (notas.length) l.push(notas.length === 1 ? 'Y una nota apuntada.' : 'Y ' + notas.length + ' notas apuntadas.');
  return l.join(' ').replace('!.', '!');
}
if (typeof module !== 'undefined') module.exports = { luna, nombreLuna, hastaLlena, pascua, proxima, cuentaFiesta, efemerides, consejo, tonos };
