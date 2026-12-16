// Servidor de certificados (Cloudflare Worker + KV) para la página «Prueba tu iPhone».
// Guarda cada certificado con un código único y la fecha del servidor, para que al escanear
// el QR se pueda comprobar que existe y que no se ha cambiado.
//
// Qué hay que poner en Cloudflare (ver GUIA_CERTIFICADOS.md):
//   Enlace KV llamado CERTS          (Settings → Bindings → KV namespace)
//   ALLOWED_ORIGIN (texto, opcional) por defecto https://alvarobonilla1980.github.io
//   MAX_POR_HORA   (texto, opcional) certificados por hora y por conexión; por defecto 20
//
// Rutas:
//   GET    /             → comprobar que funciona
//   POST   /c            → guardar  { datos }            → { id, creado, borrar }
//   GET    /c/<código>   → leer                          → { datos, creado }
//   DELETE /c/<código>   → borrar (cabecera x-borrar: la clave que dio POST)
//
// Lista compartida de «Reparación de estanterías» (mismo KV, claves «est:…»):
//   POST   /est/alta     → crea la lista y da el código del equipo (solo la primera vez)
//   GET    /est          → reparadas  { r: [{ id, fecha, nota, quien, hecho, foto }] }
//   PUT    /est/r/<id>   → marcar reparada { fecha, nota, quien, hecho, foto: base64 | null | "igual" }
//   DELETE /est/r/<id>   → volver a pendientes
//   GET    /est/f/<id>   → la foto (JPEG)
//   Todas menos «alta» llevan la cabecera x-equipo con el código del equipo.

const ORIGEN_DEF = 'https://alvarobonilla1980.github.io';
const LETRAS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // sin 0/O, 1/I/L para que no se confundan
const MAX_BYTES = 4000;

const aleatorio = n => {
  const b = crypto.getRandomValues(new Uint8Array(n));
  return [...b].map(x => LETRAS[x % LETRAS.length]).join('');
};
const esTexto = (v, max) => v === undefined || (typeof v === 'string' && v.length <= max);
const esNum = v => v === null || v === undefined || (typeof v === 'number' && isFinite(v));

// Comprueba que lo que llega tiene la forma de un certificado de la página (versión 1).
function valida(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return 'Datos vacíos.';
  if (d.v !== 1) return 'Versión desconocida.';
  if (typeof d.r !== 'string' || !/^[bfs-]{1,40}$/.test(d.r)) return 'Resultados no válidos.';
  if (typeof d.m !== 'string' || !d.m.trim() || d.m.length > 40) return 'Falta el modelo.';
  if (!esTexto(d.f, 10) || !esTexto(d.p, 40)) return 'Datos no válidos.';
  if (d.i !== undefined && !/^\d{1,4}$/.test(d.i)) return 'IMEI no válido.';
  if (d.n !== undefined) {
    if (typeof d.n !== 'object' || Array.isArray(d.n)) return 'Notas no válidas.';
    for (const [k, t] of Object.entries(d.n)) if (!/^\d{1,2}$/.test(k) || !esTexto(t, 80)) return 'Notas no válidas.';
  }
  if (d.b !== undefined) {
    if (!Array.isArray(d.b) || d.b.length !== 5) return 'Batería no válida.';
    if (!d.b.slice(0, 4).every(esNum) || !(d.b[4] === null || esTexto(d.b[4], 10))) return 'Batería no válida.';
  }
  if (d.s !== undefined && d.s !== 'a') return 'Sistema no válido.';   // 'a' = Android; sin «s» = iPhone
  if (d.x !== undefined) {   // datos extra del archivo de análisis (ver extraCert() en iphone/index.html)
    if (!d.x || typeof d.x !== 'object' || Array.isArray(d.x)) return 'Datos extra no válidos.';
    for (const [k, v] of Object.entries(d.x)) {
      const ok = 'caekrlw'.includes(k) && k.length === 1 ? (v === 0 || v === 1)
        : 'utg'.includes(k) && k.length === 1 ? (Number.isInteger(v) && v >= -50 && v <= 100000)
        : k === 'o' ? (typeof v === 'string' && /^[0-9.]{1,12}$/.test(v))
        : k === 'p' ? (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) : false;
      if (!ok) return 'Datos extra no válidos.';
    }
  }
  const permitidas = ['v', 's', 'f', 'm', 'r', 'i', 'p', 'n', 'b', 'x'];
  if (Object.keys(d).some(k => !permitidas.includes(k))) return 'Campos no permitidos.';
  return '';
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const permitidos = (env.ALLOWED_ORIGIN || ORIGEN_DEF).split(',').map(s => s.trim()).filter(Boolean);
    const cors = {
      'Access-Control-Allow-Origin': permitidos.includes('*') ? '*' : permitidos.includes(origin) ? origin : permitidos[0],
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type, x-borrar, x-equipo',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };
    const json = (o, status = 200, extra = {}) =>
      new Response(JSON.stringify(o), { status, headers: { ...cors, 'content-type': 'application/json; charset=utf-8', ...extra } });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (!env.CERTS) return json({ error: 'Falta el enlace KV "CERTS" en Cloudflare.' }, 500);

    const ruta = new URL(req.url).pathname.replace(/\/+$/, '') || '/';

    if (ruta === '/' && req.method === 'GET') return json({ ok: true, servicio: 'certificados' });

    // Guardar un certificado nuevo (solo desde la página permitida)
    if (ruta === '/c' && req.method === 'POST') {
      if (!permitidos.includes('*') && !permitidos.includes(origin)) return json({ error: 'Origen no permitido.' }, 403);
      const texto = await req.text();
      if (texto.length > MAX_BYTES) return json({ error: 'Certificado demasiado grande.' }, 413);
      let cuerpo;
      try { cuerpo = JSON.parse(texto); } catch (e) { return json({ error: 'No es JSON.' }, 400); }
      const datos = cuerpo && cuerpo.datos;
      const fallo = valida(datos);
      if (fallo) return json({ error: fallo }, 400);

      // límite por conexión y hora, para que nadie llene el almacén
      const ip = req.headers.get('CF-Connecting-IP') || 'sin-ip';
      const hora = new Date().toISOString().slice(0, 13);
      const claveRl = `rl:${hora}:${ip}`;
      const usados = parseInt(await env.CERTS.get(claveRl) || '0', 10);
      if (usados >= (parseInt(env.MAX_POR_HORA, 10) || 20)) return json({ error: 'Demasiados certificados seguidos. Prueba dentro de una hora.' }, 429);
      await env.CERTS.put(claveRl, String(usados + 1), { expirationTtl: 3700 });

      let id = '';
      for (let i = 0; i < 5 && !id; i++) {
        const prueba = aleatorio(8);
        if (!(await env.CERTS.get('c:' + prueba))) id = prueba;
      }
      if (!id) return json({ error: 'No se ha podido crear el código. Prueba otra vez.' }, 500);
      const borrar = aleatorio(16);
      const creado = new Date().toISOString();
      await env.CERTS.put('c:' + id, JSON.stringify({ datos, creado, borrar }));
      return json({ id, creado, borrar }, 201);
    }

    if (ruta === '/est' || ruta.startsWith('/est/')) return estanterias(req, env, ruta, json, permitidos.includes('*') || permitidos.includes(origin), cors);

    const m = ruta.match(/^\/c\/([2-9A-HJKMNP-Z]{8})$/i);
    if (m) {
      const id = m[1].toUpperCase();
      const guardado = await env.CERTS.get('c:' + id);
      if (req.method === 'GET') {
        if (!guardado) return json({ error: 'No existe ningún certificado con este código.' }, 404);
        const { datos, creado } = JSON.parse(guardado);
        return json({ id, datos, creado }, 200, { 'cache-control': 'no-store' });
      }
      if (req.method === 'DELETE') {
        if (!guardado) return json({ ok: true });
        if (req.headers.get('x-borrar') !== JSON.parse(guardado).borrar) return json({ error: 'Clave de borrado incorrecta.' }, 403);
        await env.CERTS.delete('c:' + id);
        return json({ ok: true });
      }
    }
    return json({ error: 'Ruta desconocida.' }, 404);
  },
};

// ---------- Reparación de estanterías ----------
const MAX_FOTO = 2_000_000; // bytes de la foto ya en base64 (el móvil la manda reducida, unos 300 KB)
let claveEquipo = null;      // se guarda un rato en memoria para no leer el KV en cada petición
const corta = (s, n) => (typeof s === 'string' ? s : '').slice(0, n);

async function estanterias(req, env, ruta, json, origenOk, cors) {
  if (req.method !== 'GET' && !origenOk) return json({ error: 'Origen no permitido.' }, 403);
  if (ruta === '/est/alta' && req.method === 'POST') {
    if (await env.CERTS.get('est:clave')) return json({ error: 'La lista compartida ya existe. Pide el enlace a quien la creó.' }, 409);
    const clave = aleatorio(10);
    await env.CERTS.put('est:clave', clave);
    claveEquipo = clave;
    return json({ clave }, 201);
  }
  if (!claveEquipo) claveEquipo = await env.CERTS.get('est:clave');
  const dada = (req.headers.get('x-equipo') || '').toUpperCase();
  if (!claveEquipo || !dada || dada !== claveEquipo) {
    claveEquipo = await env.CERTS.get('est:clave'); // por si ha cambiado
    if (!claveEquipo || dada !== claveEquipo) return json({ error: 'Código del equipo incorrecto.' }, 401);
  }
  const sinCache = { 'cache-control': 'no-store' };

  // Un solo resumen («est:indice») con todas las reparadas: así cada móvil gasta una lectura al mirar
  // (el plan gratis deja 100 000 lecturas al día, pero solo 1000 listados).
  const leeIndice = async () => JSON.parse((await env.CERTS.get('est:indice')) || '{}');
  if (ruta === '/est' && req.method === 'GET') {
    const i = await leeIndice();
    return json({ r: Object.entries(i).map(([id, m]) => ({ id, ...m })), ahora: new Date().toISOString() }, 200, sinCache);
  }
  const m = ruta.match(/^\/est\/([rf])\/(e\d{1,3})$/);
  if (!m) return json({ error: 'Ruta desconocida.' }, 404);
  const clave = 'est:r:' + m[2];

  if (m[1] === 'f' && req.method === 'GET') {
    const v = await env.CERTS.get(clave, 'arrayBuffer');
    if (!v || !v.byteLength) return json({ error: 'Sin foto.' }, 404);
    return new Response(v, { headers: { ...cors, 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=86400' } });
  }
  if (m[1] !== 'r') return json({ error: 'Ruta desconocida.' }, 404);
  if (req.method === 'DELETE') {
    await env.CERTS.delete(clave);
    const i = await leeIndice();
    if (i[m[2]]) { delete i[m[2]]; await env.CERTS.put('est:indice', JSON.stringify(i)); }
    return json({ ok: true });
  }
  if (req.method === 'PUT') {
    const texto = await req.text();
    if (texto.length > MAX_FOTO + 2000) return json({ error: 'Foto demasiado grande.' }, 413);
    let d; try { d = JSON.parse(texto); } catch (e) { return json({ error: 'No es JSON.' }, 400); }
    if (!d || typeof d !== 'object' || !/^\d{4}-\d{2}-\d{2}$/.test(d.fecha || '')) return json({ error: 'Fecha no válida.' }, 400);
    let foto;
    if (d.foto === 'igual') foto = (await env.CERTS.get(clave, 'arrayBuffer')) || new ArrayBuffer(0);
    else if (typeof d.foto === 'string' && d.foto) {
      try { foto = Uint8Array.from(atob(d.foto), c => c.charCodeAt(0)).buffer; } catch (e) { return json({ error: 'Foto no válida.' }, 400); }
    } else foto = new ArrayBuffer(0);
    const meta = { fecha: d.fecha, nota: corta(d.nota, 200), quien: corta(d.quien, 40), hecho: Number(d.hecho) || Date.now(), foto: foto.byteLength > 0 ? 1 : 0 };
    if (foto.byteLength) await env.CERTS.put(clave, foto); else await env.CERTS.delete(clave);
    const i = await leeIndice(); i[m[2]] = meta;
    await env.CERTS.put('est:indice', JSON.stringify(i));
    return json({ ok: true, ...meta });
  }
  return json({ error: 'Ruta desconocida.' }, 404);
}
