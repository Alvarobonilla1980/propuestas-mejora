// Base de datos común de «Evaluación de competencia» (Cloudflare Worker).
// Se publica con: python3 desarrollo/publicar_servidor_competencias.py  (a mano: GUIA_BASE_COMUN.md)   Prueba: node desarrollo/prueba_servidor_competencias.mjs
//
// Necesita:  BASE        enlace a la clase Base (Durable Object con SQLite, limitado a la UE). Es lo que está en marcha.
//            DB          o, en su lugar, una base de datos D1. Las tablas se crean solas en los dos casos.
//            CLAVE_ALTA  secreto. Sirve una sola vez, para crear el primer administrador.
//            ORIGEN      opcional: dirección de la app, si no es la de GitHub Pages.
//
// Quién puede qué:  admin        ve y cambia todo, y lleva los usuarios
//                   responsable  ve y cambia las evaluaciones de su centro
//                   jefe         ve las de su centro y solo cambia las que ha hecho
//
// La contraseña nunca llega aquí: el móvil manda una clave derivada (PBKDF2, 600.000 vueltas) y se guarda su huella con sal.

const ORIGEN = 'https://alvarobonilla1980.github.io';
const ROLES = ['admin', 'responsable', 'jefe'];
const DIAS = 30, MIN = 60e3;          // duración de la sesión sin usarla
const MAX = 400000, PAGINA = 40;      // tamaño máximo de una evaluación y cuántas van por página
const TABLAS = [
  `CREATE TABLE IF NOT EXISTS usuarios (usuario TEXT PRIMARY KEY, nombre TEXT NOT NULL, rol TEXT NOT NULL, centro TEXT NOT NULL, sal TEXT NOT NULL, clave TEXT NOT NULL, cambiar INTEGER NOT NULL, activo INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sesiones (token TEXT PRIMARY KEY, usuario TEXT NOT NULL, caduca INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS ev (id TEXT PRIMARY KEY, centro TEXT NOT NULL, autor TEXT NOT NULL, rev INTEGER NOT NULL, borrada INTEGER NOT NULL, datos TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS ev_rev ON ev (rev)`,
  `CREATE TABLE IF NOT EXISTS intentos (quien TEXT PRIMARY KEY, n INTEGER NOT NULL, hasta INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS actividad (n INTEGER PRIMARY KEY AUTOINCREMENT, cuando INTEGER NOT NULL, usuario TEXT NOT NULL, que TEXT NOT NULL, id TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS ajustes (k TEXT PRIMARY KEY, v TEXT NOT NULL)`,
];

class Mal extends Error { constructor(st, m) { super(m); this.st = st; } }
const plano = s => s.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const huella = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const azar = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const igual = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const pideUsuario = v => { if (typeof v !== 'string' || !/^[a-z0-9._-]{3,30}$/.test(v)) throw new Mal(400, 'El usuario lleva de 3 a 30 letras o números, sin espacios ni tildes'); return v; };
const pideClave = v => { if (typeof v !== 'string' || !/^[0-9a-f]{64}$/.test(v)) throw new Mal(400, 'Falta la contraseña'); return v; };
const texto = (v, n, q) => { if (typeof v !== 'string' || !v.trim() || v.length > n) throw new Mal(400, 'Falta ' + q); return v.trim(); };

let listas = null;   // base de datos con las tablas ya creadas
async function atiende(req, env) {
  const db = env.DB; if (!db) throw new Mal(503, 'Falta enlazar la base de datos (DB)');
  if (listas !== db) { await db.batch(TABLAS.map(t => db.prepare(t))); listas = db; }
  const q = (sql, ...v) => db.prepare(sql).bind(...v), url = new URL(req.url), ruta = req.method + ' ' + url.pathname, ahora = Date.now();
  const cuerpo = async () => {
    const t = await req.text(); if (t.length > MAX) throw new Mal(413, 'Demasiado grande');
    try { const d = JSON.parse(t); if (d && typeof d === 'object' && !Array.isArray(d)) return d; } catch (e) {}
    throw new Mal(400, 'Datos mal formados');
  };
  const apunta = (u, que, id = '') => q('INSERT INTO actividad (cuando, usuario, que, id) VALUES (?, ?, ?, ?)', ahora, u, que, id);
  const publico = u => ({usuario: u.usuario, nombre: u.nombre, rol: u.rol, centro: u.centro, cambiar: u.cambiar});
  const sesion = async u => {
    const token = azar(32);
    await db.batch([q('DELETE FROM sesiones WHERE caduca < ?', ahora), q('INSERT INTO sesiones VALUES (?, ?, ?)', await huella(token), u.usuario, ahora + DIAS * 1440 * MIN), apunta(u.usuario, 'entra')]);
    return {token, yo: publico(u)};
  };
  // Freno a quien prueba contraseñas: 6 fallos por usuario y conexión, 40 por conexión, 60 por usuario; espera 15 min.
  const ip = req.headers.get('x-ip') || '?';
  const frenos = u => [['a:' + u + ':' + ip, 6], ['i:' + ip, 40], ['u:' + u, 60]];
  const mira = async u => {
    for (const [k, max] of frenos(u)) { const f = await q('SELECT n, hasta FROM intentos WHERE quien = ?', k).first(); if (f && f.hasta > ahora && f.n >= max) throw new Mal(429, 'Demasiados intentos. Espera 15 minutos.'); }
  };
  const falla = async (u, m) => {
    await db.batch([q('DELETE FROM intentos WHERE hasta <= ?', ahora), ...frenos(u).map(([k]) => q('INSERT INTO intentos VALUES (?, 1, ?) ON CONFLICT (quien) DO UPDATE SET n = n + 1', k, ahora + 15 * MIN))]);
    throw new Mal(401, m);
  };

  if (ruta === 'POST /alta') {   // primer administrador
    const d = await cuerpo(); await mira('alta');
    if (!env.CLAVE_ALTA || env.CLAVE_ALTA.length < 12) throw new Mal(503, 'Falta CLAVE_ALTA en el servidor (12 letras o más)');
    if (!igual(await huella(String(d.codigo)), await huella(env.CLAVE_ALTA))) return falla('alta', 'El código de alta no es correcto');
    const sal = azar(16), u = {usuario: pideUsuario(d.usuario), nombre: texto(d.nombre, 200, 'el nombre'), rol: 'admin', centro: '', cambiar: 0};
    const r = await q(`INSERT INTO usuarios SELECT ?, ?, 'admin', '', ?, ?, 0, 1 WHERE NOT EXISTS (SELECT 1 FROM usuarios)`, u.usuario, u.nombre, sal, await huella(sal + pideClave(d.clave))).run();
    if (!r.meta.changes) throw new Mal(409, 'El primer administrador ya está creado');
    return sesion(u);
  }
  if (ruta === 'POST /entrar') {
    const d = await cuerpo(), usuario = pideUsuario(d.usuario), clave = pideClave(d.clave); await mira(usuario);
    const u = await q('SELECT * FROM usuarios WHERE usuario = ?', usuario).first();
    if (!igual(await huella((u ? u.sal : 'x') + clave), u ? u.clave : 'x'.repeat(64)) || !u.activo) return falla(usuario, 'Usuario o contraseña incorrectos');
    await q('DELETE FROM intentos WHERE quien = ?', 'a:' + usuario + ':' + ip).run();
    return sesion(u);
  }

  // ── Desde aquí hace falta haber entrado
  const token = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  const th = token && await huella(token);
  const yo = th && await q('SELECT u.*, s.caduca FROM sesiones s JOIN usuarios u ON u.usuario = s.usuario WHERE s.token = ? AND s.caduca > ? AND u.activo = 1', th, ahora).first();
  if (!yo) throw new Mal(401, 'Tienes que volver a entrar');
  if (yo.caduca < ahora + (DIAS - 1) * 1440 * MIN) await q('UPDATE sesiones SET caduca = ? WHERE token = ?', ahora + DIAS * 1440 * MIN, th).run();
  const admin = yo.rol === 'admin', miCentro = plano(yo.centro);

  if (ruta === 'POST /salir') { await q('DELETE FROM sesiones WHERE token = ?', th).run(); return {ok: true}; }
  if (ruta === 'POST /clave') {
    const d = await cuerpo(); await mira(yo.usuario);
    if (!igual(await huella(yo.sal + pideClave(d.vieja)), yo.clave)) return falla(yo.usuario, 'La contraseña actual no es correcta');
    if (d.nueva === d.vieja) throw new Mal(400, 'La contraseña nueva tiene que ser distinta');
    const sal = azar(16);
    await db.batch([q('UPDATE usuarios SET sal = ?, clave = ?, cambiar = 0 WHERE usuario = ?', sal, await huella(sal + pideClave(d.nueva)), yo.usuario), q('DELETE FROM sesiones WHERE usuario = ? AND token <> ?', yo.usuario, th), apunta(yo.usuario, 'cambia su contraseña')]);
    return {ok: true};
  }
  if (yo.cambiar) throw new Mal(403, 'Primero cambia la contraseña');

  if (ruta === 'GET /ev') {
    const desde = Math.max(0, parseInt(url.searchParams.get('desde'), 10) || 0);
    const {results} = await (admin ? q('SELECT * FROM ev WHERE rev > ? ORDER BY rev LIMIT ?', desde, PAGINA) : q('SELECT * FROM ev WHERE rev > ? AND centro = ? ORDER BY rev LIMIT ?', desde, miCentro, PAGINA)).all();
    const l = await q(`SELECT v FROM ajustes WHERE k = 'listas'`).first();
    return {yo: publico(yo), ev: results.map(e => ({id: e.id, rev: e.rev, autor: e.autor, borrada: e.borrada, datos: e.borrada ? null : JSON.parse(e.datos)})), mas: results.length === PAGINA, listas: l ? JSON.parse(l.v) : {}};
  }
  const m = url.pathname.match(/^\/ev\/([0-9a-f]{20})$/);
  if (m && (req.method === 'PUT' || req.method === 'DELETE')) {
    const id = m[1], hay = await q('SELECT centro, autor, rev, borrada FROM ev WHERE id = ?', id).first();
    if (hay && !admin && (hay.centro !== miCentro || (yo.rol === 'jefe' && hay.autor !== yo.usuario))) throw new Mal(403, 'Esa evaluación solo la puede cambiar quien la hizo o un responsable');
    if (req.method === 'DELETE') {   // se borran los datos de verdad; solo queda la marca para avisar a los demás móviles
      if (hay && !hay.borrada) await db.batch([q(`UPDATE ev SET borrada = 1, datos = '', rev = (SELECT MAX(rev) + 1 FROM ev) WHERE id = ?`, id), apunta(yo.usuario, 'elimina', id)]);
      return {ok: true};
    }
    const d = await cuerpo(), e = d.datos, base = d.base;
    if (!e || typeof e !== 'object' || e.id !== id || e.estado !== 'cerrada' || !Number.isInteger(base) || base < 0) throw new Mal(400, 'Evaluación mal formada');
    const centro = plano(texto(e.centro, 200, 'el centro'));
    if (!admin && centro !== miCentro) throw new Mal(403, 'Solo puedes guardar evaluaciones de tu centro');
    if (hay && hay.borrada) throw new Mal(410, 'Esa evaluación se eliminó');
    if (hay && hay.centro !== centro) throw new Mal(403, 'No se puede pasar una evaluación a otro centro: elimínala y hazla de nuevo');   // los móviles del centro viejo no se enterarían
    // Solo entra si nadie la ha cambiado desde la versión que tenía este móvil.
    const r = await q(`INSERT INTO ev SELECT ?, ?, ?, (SELECT COALESCE(MAX(rev), 0) + 1 FROM ev), 0, ? WHERE true
      ON CONFLICT (id) DO UPDATE SET centro = excluded.centro, rev = excluded.rev, datos = excluded.datos WHERE ev.rev = ? AND ev.borrada = 0 RETURNING rev, autor`,
      id, centro, yo.usuario, JSON.stringify(e), base).first();
    if (!r) throw new Mal(409, 'Alguien la ha cambiado antes');
    await apunta(yo.usuario, hay ? 'cambia' : 'guarda', id).run();
    return {rev: r.rev, autor: r.autor};
  }

  // ── Solo administradores
  if (/^(GET|POST) \/usuarios$|^GET \/actividad$|^PUT \/listas$/.test(ruta) && !admin) throw new Mal(403, 'Solo para administradores');
  if (ruta === 'GET /usuarios') return {usuarios: (await q('SELECT usuario, nombre, rol, centro, activo FROM usuarios ORDER BY nombre').all()).results};
  if (ruta === 'GET /actividad') return {actividad: (await q('SELECT cuando, usuario, que, id FROM actividad ORDER BY n DESC LIMIT 200').all()).results};
  if (ruta === 'PUT /listas') {
    const d = await cuerpo(), v = {};
    for (const k of ['centro', 'puesto', 'linea', 'turno']) v[k] = (Array.isArray(d[k]) ? d[k] : []).filter(x => typeof x === 'string').map(x => x.slice(0, 120)).slice(0, 500);
    await db.batch([q(`INSERT INTO ajustes VALUES ('listas', ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v`, JSON.stringify(v)), apunta(yo.usuario, 'publica las listas')]);
    return {ok: true};
  }
  if (ruta === 'POST /usuarios') {   // crea o cambia; con «clave» pone una contraseña provisional
    const d = await cuerpo(), usuario = pideUsuario(d.usuario), nombre = texto(d.nombre, 200, 'el nombre'), activo = d.activo === false ? 0 : 1;
    if (!ROLES.includes(d.rol)) throw new Mal(400, 'Falta el tipo de usuario');
    const centro = d.rol === 'admin' ? '' : texto(d.centro, 200, 'el centro de trabajo');
    const hay = await q('SELECT rol, centro, activo FROM usuarios WHERE usuario = ?', usuario).first();
    if (d.nuevo && hay) throw new Mal(409, 'Ese usuario ya existe');
    if (!hay && !d.nuevo) throw new Mal(404, 'Ese usuario no existe');
    if (usuario === yo.usuario && (d.rol !== 'admin' || !activo || d.clave)) throw new Mal(400, 'No puedes quitarte a ti mismo de administrador');   // así siempre queda uno
    const sal = azar(16), qs = [];
    if (!hay) qs.push(q('INSERT INTO usuarios VALUES (?, ?, ?, ?, ?, ?, 1, 1)', usuario, nombre, d.rol, centro, sal, await huella(sal + pideClave(d.clave))));
    else {
      qs.push(q('UPDATE usuarios SET nombre = ?, rol = ?, centro = ?, activo = ? WHERE usuario = ?', nombre, d.rol, centro, activo, usuario));
      if (d.clave) qs.push(q('UPDATE usuarios SET sal = ?, clave = ?, cambiar = 1 WHERE usuario = ?', sal, await huella(sal + pideClave(d.clave)), usuario));
      if (d.clave || !activo) qs.push(q('DELETE FROM sesiones WHERE usuario = ?', usuario));
    }
    await db.batch([...qs, apunta(yo.usuario, !hay ? 'crea usuario' : !activo ? 'desactiva usuario' : d.clave ? 'contraseña nueva a' : 'cambia usuario', usuario)]);
    return {ok: true};
  }
  throw new Mal(404, 'No encontrado');
}

// La base de datos dentro del propio servidor: el SQLite del Durable Object, usado igual que una D1.
export class Base {
  constructor(ctx, env) {
    const sql = ctx.storage.sql, haz = (t, v) => { const c = sql.exec(t, ...v), results = c.toArray(); return {results, meta: {changes: c.rowsWritten}}; };
    const prep = (t, v = []) => ({bind: (...x) => prep(t, x), run: async () => haz(t, v), all: async () => haz(t, v), first: async () => haz(t, v).results[0] || null, ya: () => haz(t, v)});
    this.env = {...env, DB: {prepare: prep, batch: async l => ctx.storage.transactionSync(() => l.map(x => x.ya()))}};
  }
  fetch(req) { return responde(req, this.env); }
}

export default {
  async fetch(req, env) {
    req = new Request(req); req.headers.set('x-ip', req.headers.get('cf-connecting-ip') || '?');   // siempre la de Cloudflare, no la que diga el móvil
    if (!env.BASE) return responde(req, env);
    const ue = env.BASE.jurisdiction('eu');
    return ue.get(ue.idFromName('comun')).fetch(req);
  },
};
async function responde(req, env) {
  const permitido = env.ORIGEN || ORIGEN, o = req.headers.get('origin');
  const cab = {'Access-Control-Allow-Origin': permitido, 'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE', 'Access-Control-Max-Age': '86400',
    Vary: 'Origin', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Type': 'application/json; charset=utf-8'};
  const da = (d, status = 200) => new Response(JSON.stringify(d), {status, headers: cab});
  if (req.method === 'OPTIONS') return new Response(null, {status: 204, headers: cab});
  if (new URL(req.url).pathname === '/' && req.method === 'GET') return da({app: 'competencias', baseDeDatos: !!env.DB, claveAlta: !!env.CLAVE_ALTA});
  if (o && o !== permitido) return da({error: 'Origen no permitido'}, 403);
  try { return da(await atiende(req, env)); }
  catch (e) { if (e instanceof Mal) return da({error: e.message}, e.st); console.error(e); return da({error: 'Fallo del servidor'}, 500); }
}
