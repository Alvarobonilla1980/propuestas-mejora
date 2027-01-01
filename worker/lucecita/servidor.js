// Servidor de «Lucecita» (Cloudflare Worker + Durable Object con SQLite, limitado a la UE).
// Publicar: python3 desarrollo/publicar_servidor_lucecita.py    Prueba: node desarrollo/prueba_servidor_lucecita.mjs
//
// Necesita:  BASE   enlace a la clase Luz
//            CLAVE  secreto. Abre /instalar (donde se pone el código del bot de Telegram) y, su huella, el enlace para apuntarse.
//
// Qué hace:  turno     le recuerda a uno de tu gente que te pregunte qué tal (se van turnando)
//            hablar    «me apetece hablar»: se lo dice a todos y el primero que puede se encarga
//            silencio  si no llega ninguna señal de tu móvil en X horas, primero te pregunta a ti y luego avisa a tu gente, de uno en uno
// Nadie recibe nada hasta que acepta en Telegram, y con /baja se borra.
import PAGINA from './pagina.html';
import ICONO from './icono.png';

const MIN = 60e3, H = 60 * MIN, DIA = 24 * H;
const TOPE_USUARIOS = 100, TOPE_GENTE = 8, TOPE_HABLAR = 5;     // etapa de pruebas
const RITMO = {dia: 1, var: 3, sem: 7};                          // días entre turno y turno
const HORA_TURNO = 18, NOCHE = [23, 8];                          // hora de España
const TABLAS = [
  `CREATE TABLE IF NOT EXISTS ajustes (k TEXT PRIMARY KEY, v TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS usuarios (id TEXT PRIMARY KEY, nombre TEXT NOT NULL, tel TEXT NOT NULL, horas INTEGER NOT NULL, ritmo TEXT NOT NULL, fuera INTEGER NOT NULL, chat TEXT, cod TEXT NOT NULL UNIQUE, senal TEXT NOT NULL UNIQUE, autom INTEGER NOT NULL, ultima INTEGER NOT NULL, bateria INTEGER, fase INTEGER NOT NULL, fase_en INTEGER NOT NULL, ev TEXT, prox INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sesiones (clave TEXT PRIMARY KEY, usuario TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS gente (id TEXT PRIMARY KEY, usuario TEXT NOT NULL, nombre TEXT NOT NULL, cod TEXT NOT NULL UNIQUE, chat TEXT, estado TEXT NOT NULL, turno INTEGER NOT NULL, pregunto INTEGER NOT NULL, creado INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS eventos (id TEXT PRIMARY KEY, usuario TEXT NOT NULL, tipo TEXT NOT NULL, cuando INTEGER NOT NULL, quien TEXT, avisados TEXT NOT NULL)`,
];
class Mal extends Error { constructor(st, m) { super(m); this.st = st; } }
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const huella = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const azar = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const igual = (a, b) => { a = String(a); b = String(b); if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const nombreDe = v => { const t = typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : ''; if (!t || t.length > 24) throw new Mal(400, 'Escribe un nombre de hasta 24 letras'); return t; };
const telDe = v => { let t = String(v || '').replace(/[\s().-]/g, '').replace(/^(\+|00)/, ''); if (!t) return ''; if (/^[6789]\d{8}$/.test(t)) t = '34' + t; if (!/^\d{10,15}$/.test(t)) throw new Mal(400, 'Ese teléfono no parece correcto'); return t; };
export const codigoAlta = async clave => (await huella('alta:' + clave)).slice(0, 20);

// --- Horas de España ---
const desfase = t => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/Madrid', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric'}).formatToParts(t).map(x => [x.type, +x.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(t / 1000) * 1000; };
const horaLocal = t => new Date(t + desfase(t)).getUTCHours();
const deNoche = t => { const h = horaLocal(t); return h >= NOCHE[0] || h < NOCHE[1]; };
// Tiempo entre dos momentos sin contar la noche (con 4 días basta)
export const despierto = (a, b) => {
  a = Math.max(a, b - 4 * DIA); const d = desfase(b); let s = 0;
  for (let dia = Math.floor((a + d) / DIA); dia * DIA <= b + d; dia++) s += Math.max(0, Math.min(b + d, dia * DIA + NOCHE[0] * H) - Math.max(a + d, dia * DIA + NOCHE[1] * H));
  return s;
};
const turnoEn = (t, dias) => { const d = desfase(t), x = Math.floor((t + d) / DIA) * DIA + dias * DIA + HORA_TURNO * H; return x - desfase(x - d); };

export class Luz {
  constructor(state, env) { this.state = state; this.env = env; this.sql = state.storage.sql; for (const t of TABLAS) this.sql.exec(t); this.ahora = () => Date.now(); }
  q(s, ...v) { return this.sql.exec(s, ...v).toArray(); }
  uno(s, ...v) { return this.q(s, ...v)[0] || null; }
  aj(k) { return this.uno('SELECT v FROM ajustes WHERE k = ?', k)?.v || ''; }
  pon(k, v) { this.q('INSERT OR REPLACE INTO ajustes VALUES (?, ?)', k, v); }
  gente(u) { return this.q("SELECT * FROM gente WHERE usuario = ? AND estado = 'si' ORDER BY creado", u.id); }

  async fetch(req) {
    try { return await this.atiende(req); }
    catch (e) { if (e instanceof Mal) return Response.json({error: e.message}, {status: e.st}); console.error(e.message); return Response.json({error: 'Algo ha fallado. Prueba otra vez.'}, {status: 500}); }
  }
  async alarm() { try { await this.repasa(); } finally { await this.despertador(); } }
  async despertador() { if (this.uno('SELECT id FROM usuarios LIMIT 1') && !await this.state.storage.getAlarm()) await this.state.storage.setAlarm(Date.now() + 5 * MIN); }

  async atiende(req) {
    const url = new URL(req.url), ruta = url.pathname, t = this.ahora();
    const datos = async () => { const s = await req.text(); if (s.length > 20000) throw new Mal(413, 'Demasiado grande'); try { const d = JSON.parse(s || '{}'); if (d && typeof d === 'object') return d; } catch (e) {} throw new Mal(400, 'Datos mal formados'); };
    if (ruta.startsWith('/s/')) {                                // señal del móvil (Atajos). Solo sirve para decir «hay actividad»
      const u = this.uno('SELECT * FROM usuarios WHERE senal = ?', ruta.slice(3)); if (!u) throw new Mal(404, 'Enlace no válido');
      const b = url.searchParams.get('b'); await this.senal(u, true, /^\d{1,3}$/.test(b || '') ? Math.min(100, +b) : null); return new Response('ok');
    }
    if (ruta === '/telegram' && req.method === 'POST') {
      if (!this.aj('gancho') || !igual(req.headers.get('x-telegram-bot-api-secret-token') || '', this.aj('gancho'))) throw new Mal(403, 'No');
      await this.recibe(await datos()); return new Response('ok');
    }
    if (ruta === '/api/instalar' && req.method === 'POST') {
      const d = await datos(); this.frena('inst:' + (req.headers.get('x-ip') || ''), 10, H);
      if (!this.env.CLAVE || !igual(d.clave || '', this.env.CLAVE)) throw new Mal(403, 'La clave no es correcta');
      const pegado = String(d.bot || '').replace(/[\s\u200b-\u200d\u2060\ufeff]/g, ''), posibles = [/\d{5,}:[\w-]{35}/, /\d{5,}:[\w-]{30,}/].map(x => x.exec(pegado)?.[0]).filter((x, i, a) => x && a.indexOf(x) === i);   // vale pegar el mensaje entero de BotFather, y al copiar en el iPhone se cuelan espacios en medio
      if (!posibles.length) throw new Mal(400, 'Ahí no está el código. Es el que empieza por números y lleva dos puntos. Puedes pegar el mensaje entero de BotFather.');
      let bot, yo = {}; for (bot of posibles) { yo = await this.tg('getMe', {}, bot); if (yo.ok) break; }
      if (!yo.ok) throw yo.error_code ? new Mal(400, 'Telegram dice que ese código no existe: alguna letra está mal. En Telegram, toca encima del código y se copia solo.') : new Mal(502, 'No hemos podido hablar con Telegram. Espera un minuto y prueba otra vez.');
      const g = azar(24), w = await this.tg('setWebhook', {url: url.origin + '/telegram', secret_token: g, allowed_updates: ['message', 'callback_query', 'my_chat_member'], drop_pending_updates: true}, bot);
      if (!w.ok) throw new Mal(502, 'Telegram no ha podido conectar. Prueba otra vez.');
      this.pon('bot', bot); this.pon('bot_nombre', yo.result.username); this.pon('gancho', g); this.pon('origen', url.origin);
      await this.tg('setMyCommands', {commands: [{command: 'hablar', description: 'Me apetece hablar'}, {command: 'entrar', description: 'Abrir Lucecita en otro móvil'}, {command: 'baja', description: 'Dejar de recibir mensajes'}]});
      return Response.json({bot: yo.result.username, alta: url.origin + '/#alta=' + await codigoAlta(this.env.CLAVE)});
    }
    if (ruta === '/api/alta' && req.method === 'POST') {
      const d = await datos(); this.frena('alta:' + (req.headers.get('x-ip') || ''), 10, H);
      if (!this.env.CLAVE || !igual(d.alta || '', await codigoAlta(this.env.CLAVE))) throw new Mal(403, 'De momento solo se entra con el enlace de invitación');
      if (this.uno('SELECT count(*) n FROM usuarios').n >= TOPE_USUARIOS) throw new Mal(403, 'Las pruebas están completas');
      const id = azar(8), nombre = nombreDe(d.nombre), tel = telDe(d.tel);
      this.q('INSERT INTO usuarios VALUES (?, ?, ?, 12, ?, 0, NULL, ?, ?, 0, ?, NULL, 0, 0, NULL, ?)', id, nombre, tel, 'var', azar(8), azar(12), t, turnoEn(t, 1));
      await this.despertador(); return Response.json({clave: await this.sesion(id)});
    }
    if (!ruta.startsWith('/api/')) throw new Mal(404, 'No existe');

    // --- Con la sesión de la persona ---
    const k = (req.headers.get('authorization') || '').replace('Bearer ', ''), u = k && this.uno('SELECT u.* FROM usuarios u JOIN sesiones s ON s.usuario = u.id WHERE s.clave = ?', await huella(k));
    if (!u) throw new Mal(401, 'Vuelve a entrar con /entrar en Telegram');
    if (req.method === 'GET' && ruta === '/api/yo') { await this.senal(u, false); return this.ficha(u.id); }
    if (req.method !== 'POST') throw new Mal(405, 'No');
    const d = await datos();
    if (ruta === '/api/ajustes') {
      if ('nombre' in d) this.q('UPDATE usuarios SET nombre = ? WHERE id = ?', nombreDe(d.nombre), u.id);
      if ('tel' in d) this.q('UPDATE usuarios SET tel = ? WHERE id = ?', telDe(d.tel), u.id);
      if ('horas' in d) { if (![8, 12, 24].includes(d.horas)) throw new Mal(400, 'Horas no válidas'); this.q('UPDATE usuarios SET horas = ? WHERE id = ?', d.horas, u.id); }
      if ('ritmo' in d) { if (!Object.hasOwn(RITMO, d.ritmo)) throw new Mal(400, 'Ritmo no válido'); this.q('UPDATE usuarios SET ritmo = ?, prox = ? WHERE id = ?', d.ritmo, turnoEn(t, d.ritmo === 'sem' ? 3 : 1), u.id); }
      if ('fuera' in d) this.q('UPDATE usuarios SET fuera = ?, ultima = ?, prox = max(prox, ?) WHERE id = ?', d.fuera ? 1 : 0, t, turnoEn(t, 1), u.id);
      return this.ficha(u.id);
    }
    if (ruta === '/api/gente') {
      if (this.uno('SELECT count(*) n FROM gente WHERE usuario = ?', u.id).n >= TOPE_GENTE) throw new Mal(400, 'Puedes tener hasta ' + TOPE_GENTE + ' personas');
      this.q("INSERT INTO gente VALUES (?, ?, ?, ?, NULL, 'espera', 0, 0, ?)", azar(8), u.id, nombreDe(d.nombre), azar(8), t); return this.ficha(u.id);
    }
    if (ruta === '/api/icono') return Response.json({clave: await this.sesion(u.id)});     // la app puesta en la pantalla de inicio no comparte datos con Safari
    if (ruta === '/api/quitar') { this.q('DELETE FROM gente WHERE id = ? AND usuario = ?', String(d.id || ''), u.id); return this.ficha(u.id); }
    if (ruta === '/api/hablar') { const n = await this.hablar(u, d.como); return Response.json({avisados: n}); }
    if (ruta === '/api/prueba') {
      if (!u.chat) throw new Mal(400, 'Primero conecta tu Telegram'); this.frena('prueba:' + u.id, 10, H);
      const r = await this.manda(u.chat, 'PRUEBA. Así le llegaría a tu gente:\n\n' + this.textoSilencio(u), this.botonesWa(u)); if (!r) throw new Mal(502, 'Telegram no ha podido entregarlo');
      return Response.json({ok: true});
    }
    if (ruta === '/api/borrar') { for (const s of ['DELETE FROM gente WHERE usuario = ?', 'DELETE FROM eventos WHERE usuario = ?', 'DELETE FROM sesiones WHERE usuario = ?', 'DELETE FROM usuarios WHERE id = ?']) this.q(s, u.id); return Response.json({ok: true}); }
    throw new Mal(404, 'No existe');
  }

  async sesion(id) { const c = azar(24); this.q('INSERT INTO sesiones VALUES (?, ?)', await huella(c), id); this.q('DELETE FROM sesiones WHERE usuario = ? AND rowid NOT IN (SELECT rowid FROM sesiones WHERE usuario = ? ORDER BY rowid DESC LIMIT 10)', id, id); return c; }
  frenos = new Map();
  frena(k, max, ms) { const t = Date.now(), f = this.frenos.get(k); if (this.frenos.size > 5000) this.frenos.clear(); if (!f || f.t < t - ms) this.frenos.set(k, {t, n: 1}); else if (++f.n > max) throw new Mal(429, 'Demasiadas veces. Espera un rato.'); }
  ficha(id) {
    const u = this.uno('SELECT * FROM usuarios WHERE id = ?', id), bot = this.aj('bot_nombre'), lk = c => bot ? `https://t.me/${bot}?start=${c}` : '';
    const h = this.uno("SELECT e.cuando, e.quien, g.nombre FROM eventos e LEFT JOIN gente g ON g.id = e.quien WHERE e.usuario = ? AND e.tipo = 'hablar' AND e.cuando > ? ORDER BY e.cuando DESC LIMIT 1", id, this.ahora() - 6 * H);
    return Response.json({nombre: u.nombre, tel: u.tel, horas: u.horas, ritmo: u.ritmo, fuera: !!u.fuera, telegram: !!u.chat, autom: !!u.autom, ultima: u.ultima, bot, enlace: u.chat ? '' : lk('u' + u.cod), senal: '/s/' + u.senal,
      hablar: h ? {quien: h.nombre || ''} : null,
      gente: this.q('SELECT * FROM gente WHERE usuario = ? ORDER BY creado', id).map(g => ({id: g.id, nombre: g.nombre, estado: g.estado, pregunto: g.pregunto, enlace: g.estado === 'espera' ? lk('g' + g.cod) : ''}))});
  }

  // --- Señales, silencio y turnos ---
  async senal(u, autom, bateria = null) {
    const t = this.ahora(); if (t - u.ultima < 5 * MIN && !u.fase && u.autom >= (autom ? 1 : 0) && bateria === null) return;
    this.q('UPDATE usuarios SET ultima = ?, autom = max(autom, ?), bateria = ?, fase = 0, ev = NULL WHERE id = ?', t, autom ? 1 : 0, bateria, u.id);
    if (u.fase >= 2 && u.ev) { const e = this.uno('SELECT * FROM eventos WHERE id = ?', u.ev); for (const g of this.gente(u)) if (e && JSON.parse(e.avisados).includes(g.id)) await this.manda(g.chat, `Buenas noticias: ${u.nombre} ya ha dado señales. ¡Gracias por estar ahí!`); }
  }
  async repasa() {
    const t = this.ahora(); this.q('DELETE FROM eventos WHERE cuando < ?', t - 30 * DIA);
    for (const {id} of this.q('SELECT id FROM usuarios WHERE fuera = 0')) {
      try { await this.silencio(this.uno('SELECT * FROM usuarios WHERE id = ?', id), t); const u = this.uno('SELECT * FROM usuarios WHERE id = ?', id); if (u && t >= u.prox && !deNoche(t)) await this.turno(u, t); } catch (e) { console.error('repaso', e.message); }
    }
  }
  // fase 0 todo bien · 1 preguntado a la persona · 2 avisando a su gente · 3 avisados todos
  async silencio(u, t) {
    if (!u || !u.autom || u.fase === 3 || deNoche(t)) return;
    if (u.fase === 0) {
      if (despierto(u.ultima, t) < u.horas * H) return;
      this.q('UPDATE usuarios SET fase = 1, fase_en = ? WHERE id = ?', t, u.id);
      if (u.chat) await this.manda(u.chat, `Hoy no sabemos de ti, ${u.nombre}. ¿Qué tal?\n\nSi no contestas, en una hora le diremos a tu gente que te pregunte.`, [[{text: 'Estoy bien', callback_data: 'bien'}], [{text: 'Me apetece hablar', callback_data: 'hablar'}]]);
      return;
    }
    if (despierto(u.fase_en, t) < H) return;
    const e = u.ev && this.uno('SELECT * FROM eventos WHERE id = ?', u.ev); if (e && e.quien) return;
    const id = e ? e.id : this.evento(u, 'silencio', t), ya = e ? JSON.parse(e.avisados) : [];
    this.q('UPDATE usuarios SET fase = 2, fase_en = ?, ev = ? WHERE id = ?', t, id, u.id);
    for (const g of this.gente(u)) if (!ya.includes(g.id)) { ya.push(g.id); if (await this.manda(g.chat, this.textoSilencio(u), [...this.botonesWa(u), [{text: 'Me encargo yo', callback_data: 'voy:' + id}], [{text: 'Ya hemos hablado', callback_data: 'hecho:' + id}]], g)) { this.q('UPDATE eventos SET avisados = ? WHERE id = ?', JSON.stringify(ya), id); return; } }
    this.q('UPDATE usuarios SET fase = 3 WHERE id = ?', u.id);
  }
  textoSilencio(u) { const h = Math.max(1, Math.round((this.ahora() - u.ultima) / H)); return `Hoy no sabemos de ${u.nombre}.\n\nLleva ${h === 1 ? '1 hora' : h + ' horas'} sin usar el móvil${u.bateria !== null && u.bateria <= 15 ? ` (le quedaba un ${u.bateria} % de batería)` : ''}. Puede que no sea nada, pero es buen momento para preguntarle qué tal.\n\nSi no contesta y te preocupa, acércate o llama al 112.`; }
  async turno(u, t, ev = null) {
    const id = ev ? ev.id : this.evento(u, 'turno', t), ya = ev ? JSON.parse(ev.avisados) : [];
    if (!ev) this.q('UPDATE usuarios SET prox = ? WHERE id = ?', turnoEn(t, RITMO[u.ritmo]), u.id);
    if (u.fase) return;
    for (const g of this.gente(u).sort((a, b) => a.turno - b.turno)) if (!ya.includes(g.id)) {
      ya.push(g.id); this.q('UPDATE eventos SET avisados = ? WHERE id = ?', JSON.stringify(ya), id); this.q('UPDATE gente SET turno = ? WHERE id = ?', t, g.id);
      if (await this.manda(g.chat, `Hola, ${g.nombre}. Hoy te toca a ti preguntar por ${u.nombre}.\n\nUn mensaje corto basta.`, [...this.botonesWa(u), [{text: 'Ya le he escrito', callback_data: 'hecho:' + id}], [{text: 'Hoy no puedo', callback_data: 'no:' + id}]], g)) return;
    }
  }
  async hablar(u, como) {
    const t = this.ahora(), que = {chat: 'escribirse un rato', llamada: 'una llamada', cafe: 'tomar un café'}[como] || '', g0 = this.gente(u);
    if (!g0.length) throw new Mal(400, 'Todavía no ha aceptado nadie de tu gente');
    if (this.uno("SELECT count(*) n FROM eventos WHERE usuario = ? AND tipo = 'hablar' AND cuando > ?", u.id, t - DIA).n >= TOPE_HABLAR) throw new Mal(429, 'Ya se lo hemos dicho varias veces hoy. Prueba a escribirles tú.');
    await this.senal(u, false); const id = this.evento(u, 'hablar', t), av = [];
    for (const g of g0) if (await this.manda(g.chat, `A ${u.nombre} le apetece hablar${que ? ': ' + que : ''}.\n\n¿Puedes tú?`, [[{text: 'Voy yo', callback_data: 'voy:' + id}], ...this.botonesWa(u)], g)) av.push(g.id);
    this.q('UPDATE eventos SET avisados = ? WHERE id = ?', JSON.stringify(av), id); return av.length;
  }
  evento(u, tipo, t) { const id = azar(8); this.q('INSERT INTO eventos VALUES (?, ?, ?, ?, NULL, ?)', id, u.id, tipo, t, '[]'); return id; }
  botonesWa(u) { return u.tel ? ['Me he acordado de ti, ¿cómo estás?', '¿Qué tal te ha ido el día?'].map(f => [{text: '💬 ' + f, url: `https://wa.me/${u.tel}?text=${encodeURIComponent(f)}`}]) : []; }

  // --- Telegram ---
  async tg(metodo, d, bot = this.aj('bot')) {
    if (!bot) return {ok: false};
    try { const r = await fetch(`https://api.telegram.org/bot${bot}/${metodo}`, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(d), signal: AbortSignal.timeout(10000)}); return await r.json(); }
    catch (e) { console.error('telegram', metodo); return {ok: false}; }   // sin detalles: la dirección lleva el código del bot
  }
  async manda(chat, text, botones = null, g = null) {
    const r = await this.tg('sendMessage', {chat_id: chat, text, ...(botones && botones.length ? {reply_markup: {inline_keyboard: botones}} : {})});
    if (r.error_code === 403 && g) this.q("UPDATE gente SET estado = 'baja', chat = NULL WHERE id = ?", g.id);
    return !!r.ok;
  }
  async recibe(x) {
    if (x.callback_query) return this.boton(x.callback_query);
    if (x.my_chat_member?.new_chat_member?.status === 'kicked') return this.baja(String(x.my_chat_member.chat.id));
    const m = x.message; if (!m || m.chat?.type !== 'private') return;
    const chat = String(m.chat.id), txt = String(m.text || ''), ini = /^\/start ([ug])([0-9a-f]{16})$/.exec(txt), u = this.uno('SELECT * FROM usuarios WHERE chat = ?', chat);
    if (ini && ini[1] === 'u') {
      const q = this.uno('SELECT * FROM usuarios WHERE cod = ?', ini[2]); if (!q) return this.manda(chat, 'Este enlace ya no vale. Abre Lucecita y toca otra vez «Conectar Telegram».');
      if (q.chat && q.chat !== chat) return this.manda(chat, 'Este enlace ya se ha usado.');
      this.q('UPDATE usuarios SET chat = NULL WHERE chat = ?', chat); this.q('UPDATE usuarios SET chat = ? WHERE id = ?', chat, q.id);
      return this.manda(chat, `Hola, ${q.nombre}. Ya estamos conectados.\n\nPor aquí te preguntaremos qué tal si un día no sabemos de ti. Ya puedes volver a Lucecita.`);
    }
    if (ini) {
      const g = this.uno('SELECT g.*, u.nombre AS de FROM gente g JOIN usuarios u ON u.id = g.usuario WHERE g.cod = ?', ini[2]); if (!g || (g.chat && g.chat !== chat)) return this.manda(chat, 'Esta invitación ya no vale. Pide que te manden otra.');
      if (g.estado === 'si') return this.manda(chat, `Ya formas parte de la gente de ${g.de}. ¡Gracias!`);
      return this.manda(chat, `${g.de} te ha puesto en su gente de Lucecita.\n\nDe vez en cuando te recordaremos que le preguntes qué tal, y te avisaremos si le apetece hablar o si un día no sabemos nada.\n\nGuardamos solo el nombre que te puso y este chat. Puedes dejarlo cuando quieras con /baja.\n\n¿Te parece bien?`, [[{text: 'Sí, cuenta conmigo', callback_data: 'si:' + g.cod}], [{text: 'Ahora no', callback_data: 'nones:' + g.cod}]]);
    }
    if (txt.startsWith('/baja')) { const n = this.baja(chat); return this.manda(chat, n ? 'Hecho. Ya no te escribiremos más. Gracias por haber estado ahí.' : 'No estabas apuntado a nada.'); }
    if (u && txt.startsWith('/entrar')) return this.manda(chat, 'Toca para abrir Lucecita. No compartas este enlace: entra en tu cuenta.', [[{text: 'Abrir Lucecita', url: this.aj('origen') + '/#k=' + await this.sesion(u.id)}]]);
    if (u && txt.startsWith('/hablar')) return this.pideHablar(u);
    if (u) { await this.senal(u, false); return this.manda(chat, 'Apuntado: sabemos que estás ahí.\n\nSi quieres compañía, toca /hablar y se lo diremos a tu gente.'); }
    return this.manda(chat, 'Hola, soy Lucecita. Para empezar necesitas el enlace que te haya mandado alguien.\n\nSi lo estás pasando mal: 024 (gratis, 24 horas). En una emergencia, 112.');
  }
  baja(chat) { const n = this.q('SELECT id FROM gente WHERE chat = ?', chat).length + this.q('SELECT id FROM usuarios WHERE chat = ?', chat).length; this.q("UPDATE gente SET estado = 'baja', chat = NULL WHERE chat = ?", chat); this.q('UPDATE usuarios SET chat = NULL WHERE chat = ?', chat); return n; }
  async pideHablar(u) { try { const n = await this.hablar(u); return this.manda(u.chat, n ? 'Se lo hemos dicho a tu gente. En cuanto alguien pueda, te avisamos.' : 'Ahora no hemos podido avisar a nadie. Cruz Roja te escucha: 900 107 917.'); } catch (e) { if (e instanceof Mal) return this.manda(u.chat, e.message + '.\n\nSi necesitas hablar ahora, Cruz Roja te escucha: 900 107 917.'); throw e; } }
  async boton(c) {
    const chat = String(c.message?.chat?.id ?? ''), [que, id] = String(c.data || '').split(':'), fin = text => this.tg('answerCallbackQuery', {callback_query_id: c.id, text});
    const limpia = () => this.tg('editMessageReplyMarkup', {chat_id: chat, message_id: c.message.message_id, reply_markup: {inline_keyboard: []}});
    if (!chat) return fin('');
    if (que === 'bien' || que === 'hablar') {
      const u = this.uno('SELECT * FROM usuarios WHERE chat = ?', chat); if (!u) return fin('Ya no vale'); await limpia();
      if (que === 'hablar') { await fin(''); return this.pideHablar(u); }
      await this.senal({...u, ultima: 0}, false); await fin(''); return this.manda(chat, '¡Qué bien! Nos alegramos.');
    }
    if (que === 'si' || que === 'nones') {
      const g = this.uno('SELECT * FROM gente WHERE cod = ?', id || ''); if (!g || (g.chat && g.chat !== chat)) return fin('Esta invitación ya no vale');
      await limpia(); await fin(''); const u = this.uno('SELECT * FROM usuarios WHERE id = ?', g.usuario);
      if (que === 'nones') { this.q("UPDATE gente SET estado = 'no', chat = NULL WHERE id = ?", g.id); return this.manda(chat, 'Sin problema. No te escribiremos.'); }
      if (g.estado === 'si') return;
      this.q("UPDATE gente SET estado = 'si', chat = ? WHERE id = ?", chat, g.id); await this.manda(chat, `¡Gracias! Ya eres de la gente de ${u.nombre}.`);
      if (u.chat) await this.manda(u.chat, `${g.nombre} ha aceptado. Ya está en tu gente.`); return;
    }
    const e = this.uno('SELECT * FROM eventos WHERE id = ?', id || ''), g = e && this.uno("SELECT * FROM gente WHERE usuario = ? AND chat = ? AND estado = 'si'", e.usuario, chat); if (!g || !JSON.parse(e.avisados).includes(g.id)) return fin('Este mensaje ya no vale');
    const u = this.uno('SELECT * FROM usuarios WHERE id = ?', e.usuario), t = this.ahora();
    if (que === 'no') { if (e.tipo !== 'turno' || e.quien) return fin('Ya se ha encargado alguien'); await limpia(); await fin('Sin problema, se lo pedimos a otra persona'); return this.turno(u, t, e); }
    if (e.quien && e.quien !== g.id && que === 'voy') { const o = this.uno('SELECT nombre FROM gente WHERE id = ?', e.quien); return fin(`Ya se encarga ${o ? o.nombre : 'otra persona'}. ¡Gracias!`); }
    const nuevo = !e.quien; if (nuevo) this.q('UPDATE eventos SET quien = ? WHERE id = ?', g.id, id); this.q('UPDATE gente SET pregunto = ? WHERE id = ?', t, g.id);
    if (que === 'hecho') { await limpia(); await fin('¡Gracias!'); if (e.tipo === 'silencio' && u.ev === id) await this.senal(u, false); return this.manda(chat, '¡Gracias! A veces un mensaje cambia el día.'); }
    await fin('¡Gracias!'); if (!nuevo) return;
    if (e.tipo === 'hablar' && u.chat) await this.manda(u.chat, `${g.nombre} te escribe ahora.`);
    for (const o of this.gente(u)) if (o.id !== g.id && JSON.parse(e.avisados).includes(o.id)) await this.manda(o.chat, `${g.nombre} ya se encarga de hablar con ${u.nombre}.`);
  }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), cab = {'strict-transport-security': 'max-age=31536000', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY'};
    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/instalar')) { const n = azar(12); return new Response(PAGINA.replaceAll('%NONCE%', n), {headers: {...cab, 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache', 'content-security-policy': `default-src 'none'; script-src 'nonce-${n}'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`}}); }
    if (url.pathname === '/icono.png') return new Response(ICONO, {headers: {...cab, 'content-type': 'image/png', 'cache-control': 'max-age=86400'}});
    const h = new Headers(req.headers); h.set('x-ip', req.headers.get('cf-connecting-ip') || '');
    const ns = env.BASE.jurisdiction('eu'), r = await ns.get(ns.idFromName('lucecita')).fetch(new Request(req, {headers: h})), s = new Response(r.body, r);
    for (const k in cab) s.headers.set(k, cab[k]); s.headers.set('cache-control', 'no-store'); return s;
  },
};
