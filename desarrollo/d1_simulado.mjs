// Base de datos D1 simulada con el SQLite de Node (22 o más), para las pruebas.
// Ejecutado con un puerto sirve el worker de competencias:  node desarrollo/d1_simulado.mjs 8799 https://origen
import { DatabaseSync } from 'node:sqlite';
import http from 'node:http';
import { pathToFileURL } from 'node:url';
export function d1() {
  const db = new DatabaseSync(':memory:');
  const haz = (sql, v) => { const s = db.prepare(sql); if (/^\s*SELECT|RETURNING/i.test(sql)) return { results: s.all(...v), meta: { changes: 0 } }; const r = s.run(...v); return { results: [], meta: { changes: Number(r.changes) } }; };
  const prep = (sql, v = []) => ({ bind: (...x) => prep(sql, x), run: async () => haz(sql, v), all: async () => haz(sql, v), first: async () => haz(sql, v).results[0] || null, _: () => haz(sql, v) });
  return { prepare: prep, batch: async l => { db.exec('BEGIN'); try { const r = l.map(x => x._()); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } } };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { default: worker } = await import('../worker/competencias.js');
  const env = { DB: d1(), CLAVE_ALTA: 'codigo-de-prueba-1', ORIGEN: process.argv[3] };
  http.createServer(async (q, r) => {
    const t = []; for await (const c of q) t.push(c);
    const a = await worker.fetch(new Request('http://x' + q.url, { method: q.method, headers: q.headers, body: t.length ? Buffer.concat(t) : undefined }), env);
    r.writeHead(a.status, Object.fromEntries(a.headers)); r.end(Buffer.from(await a.arrayBuffer()));
  }).listen(+process.argv[2], '127.0.0.1', () => console.log('listo'));
}
