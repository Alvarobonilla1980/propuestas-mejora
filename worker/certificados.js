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
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type, x-borrar',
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
