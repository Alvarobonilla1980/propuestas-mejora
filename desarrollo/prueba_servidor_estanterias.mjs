// Prueba de la lista compartida de estanterías (rutas /est de worker/certificados.js) con un KV simulado.
// Ejecutar desde la raíz del repositorio:  node desarrollo/prueba_servidor_estanterias.mjs
import worker from '../worker/certificados.js';

const kv = new Map(); // clave -> { v, meta }
const env = { CERTS: {
  get: async (k, tipo) => { const e = kv.get(k); if (!e) return null; return tipo === 'arrayBuffer' ? (typeof e.v === 'string' ? new TextEncoder().encode(e.v).buffer : e.v) : (typeof e.v === 'string' ? e.v : new TextDecoder().decode(e.v)); },
  put: async (k, v, o = {}) => { kv.set(k, { v, meta: o.metadata }); },
  delete: async k => { kv.delete(k); },
  list: async ({ prefix }) => ({ keys: [...kv.keys()].filter(k => k.startsWith(prefix)).sort().map(name => ({ name, metadata: kv.get(name).meta })), list_complete: true }),
} };
const ORIGEN = 'https://alvarobonilla1980.github.io';
const pide = (ruta, op = {}) => worker.fetch(new Request('https://cert.prueba' + ruta, { ...op, headers: { Origin: ORIGEN, ...(op.headers || {}) } }), env);
let fallos = 0;
const comprueba = (c, t) => { console.log((c ? 'OK   ' : 'FALLO ') + t); if (!c) fallos++; };

let r = await pide('/est/alta', { method: 'POST' });
const { clave } = await r.json();
comprueba(r.status === 201 && /^[2-9A-Z]{10}$/.test(clave), 'crea la lista y da el código ' + clave);
comprueba((await pide('/est/alta', { method: 'POST' })).status === 409, 'no deja crearla dos veces');
comprueba((await pide('/est')).status === 401, 'sin código no se ve');
comprueba((await pide('/est', { headers: { 'x-equipo': 'MALO' } })).status === 401, 'con un código malo no se ve');
const eq = { 'x-equipo': clave.toLowerCase() };
const foto = Buffer.from([0xff, 0xd8, 1, 2, 3, 0xff, 0xd9]).toString('base64');
r = await pide('/est/r/e12', { method: 'PUT', headers: eq, body: JSON.stringify({ fecha: '2026-12-16', nota: 'Diagonal cambiada', quien: 'Álvaro', hecho: 5, foto }) });
comprueba(r.status === 200, 'marca una reparada con foto');
await pide('/est/r/e3', { method: 'PUT', headers: eq, body: JSON.stringify({ fecha: '2026-12-15', nota: '', foto: null }) });
r = await (await pide('/est', { headers: eq })).json();
comprueba(r.r.length === 2 && r.r.find(x => x.id === 'e12').quien === 'Álvaro' && r.r.find(x => x.id === 'e12').foto === 1 && r.r.find(x => x.id === 'e3').foto === 0, 'la lista tiene las dos, con quién y si hay foto');
r = await pide('/est/f/e12', { headers: eq });
comprueba(r.status === 200 && Buffer.from(await r.arrayBuffer()).toString('base64') === foto, 'devuelve la foto igual');
await pide('/est/r/e12', { method: 'PUT', headers: eq, body: JSON.stringify({ fecha: '2026-12-16', nota: 'otra nota', foto: 'igual' }) });
r = await pide('/est/f/e12', { headers: eq });
comprueba(r.status === 200 && Buffer.from(await r.arrayBuffer()).toString('base64') === foto, 'al cambiar la nota mantiene la foto');
comprueba((await pide('/est/r/e12', { method: 'PUT', headers: eq, body: JSON.stringify({ fecha: 'mal' }) })).status === 400, 'rechaza fecha mala');
comprueba((await pide('/est/r/x1', { method: 'PUT', headers: eq, body: '{}' })).status === 404, 'rechaza ids raros');
comprueba((await pide('/est/r/e3', { method: 'PUT', headers: { ...eq, Origin: 'https://otra.web' }, body: JSON.stringify({ fecha: '2026-12-15' }) })).status === 403, 'rechaza otras webs');
comprueba((await pide('/est/r/e3', { method: 'DELETE', headers: eq })).status === 200, 'vuelve a pendientes');
r = await (await pide('/est', { headers: eq })).json();
comprueba(r.r.length === 1, 'queda una');
comprueba((await pide('/')).status === 200, 'los certificados siguen funcionando');
console.log(fallos ? `\n${fallos} FALLO(S)` : '\nTODO BIEN');
process.exit(fallos ? 1 : 0);
