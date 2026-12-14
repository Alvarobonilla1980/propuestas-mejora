// Prueba del servidor de certificados (worker/certificados.js) con un almacén KV simulado.
// Ejecutar desde la raíz del repositorio:  node desarrollo/prueba_servidor_certificados.mjs
import worker from '../worker/certificados.js';

const kv = new Map();
const env = { CERTS: { get: async k => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); }, delete: async k => { kv.delete(k); } }, MAX_POR_HORA: '3' };
const ORIGEN = 'https://alvarobonilla1980.github.io';
const pide = (ruta, op = {}) => worker.fetch(new Request('https://cert.prueba' + ruta, { ...op, headers: { Origin: ORIGEN, 'CF-Connecting-IP': '1.2.3.4', ...(op.headers || {}) } }), env);
const datos = { v: 1, f: '2026-12-14', m: 'iPhone 13, 128 GB', r: 'bfbbbbbbbbbbbbbbbbbs', i: '4821', n: { 1: 'Esquina' }, b: [93, 700, 4271, 1730937600, '2026-12-12'] };
let fallos = 0;
const comprueba = (c, t) => { console.log((c ? 'OK   ' : 'FALLO ') + t); if (!c) fallos++; };

let r = await pide('/', {});
comprueba(r.status === 200, 'responde en /');
r = await pide('/c', { method: 'POST', body: JSON.stringify({ datos }) });
const c = await r.json();
comprueba(r.status === 201 && /^[2-9A-HJKMNP-Z]{8}$/.test(c.id) && c.borrar && c.creado, 'guarda y da código ' + c.id);
r = await pide('/c/' + c.id.toLowerCase());
const g = await r.json();
comprueba(r.status === 200 && g.datos.m === datos.m && g.creado === c.creado && !g.borrar, 'lo devuelve sin la clave de borrado');
comprueba((await pide('/c/ZZZZZZZZ')).status === 404, 'un código que no existe da 404');
comprueba((await pide('/c', { method: 'POST', body: JSON.stringify({ datos: { ...datos, r: '<script>' } }) })).status === 400, 'rechaza datos raros');
comprueba((await pide('/c', { method: 'POST', body: JSON.stringify({ datos: { ...datos, extra: 1 } }) })).status === 400, 'rechaza campos de más');
comprueba((await pide('/c', { method: 'POST', body: JSON.stringify({ datos }), headers: { Origin: 'https://otra.web' } })).status === 403, 'rechaza otras webs');
comprueba((await pide('/c', { method: 'POST', body: 'x'.repeat(5000) })).status === 413, 'rechaza lo demasiado grande');
comprueba((await pide('/c', { method: 'POST', body: JSON.stringify({ datos: { ...datos, x: { o: 'abc' } } }) })).status === 400, 'rechaza datos extra raros');
comprueba((await pide('/c', { method: 'POST', body: JSON.stringify({ datos: { ...datos, s: 'z' } }) })).status === 400, 'rechaza un sistema desconocido');
comprueba((await pide('/c', { method: 'POST', body: JSON.stringify({ datos: { ...datos, s: 'a', b: [91, 312, 4410, null, '2026-12-14'], x: { r: 0, l: 1, w: 0, e: 0, k: 0, o: '14', p: '2026-11-01', g: 256 } } }) })).status === 201, 'acepta un certificado de Android con sus datos');
await pide('/c', { method: 'POST', body: JSON.stringify({ datos }) });
comprueba((await pide('/c', { method: 'POST', body: JSON.stringify({ datos }) })).status === 429, 'limita los certificados por hora');
comprueba((await pide('/c/' + c.id, { method: 'DELETE', headers: { 'x-borrar': 'mala' } })).status === 403, 'no borra sin la clave');
comprueba((await pide('/c/' + c.id, { method: 'DELETE', headers: { 'x-borrar': c.borrar } })).status === 200, 'borra con la clave');
comprueba((await pide('/c/' + c.id)).status === 404, 'después de borrar ya no existe');
console.log(fallos ? `\n${fallos} FALLO(S)` : '\nTODO BIEN');
process.exit(fallos ? 1 : 0);
