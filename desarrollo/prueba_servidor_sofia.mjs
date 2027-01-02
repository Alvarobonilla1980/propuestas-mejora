// Prueba del servidor de la IA de SOFIA, con una IA de mentira.  Uso: node desarrollo/prueba_servidor_sofia.mjs
import w, { Cuenta, limpia, entera } from '../worker/sofia-ia.js';
let mal = 0; const ok = (c, t, x) => { if (!c) { mal++; console.log('FALLO', t, x ?? ''); } };
const nuevo = (run) => { const s = new Map(), c = new Cuenta({ storage: { get: async k => structuredClone(s.get(k)), put: async (k, v) => { s.set(k, structuredClone(v)); } } }, {}); return { s, env: { AI: { run }, CUENTA: { idFromName: x => x, get: () => c } } }; };
const pide = async (env, b, ip = '1.1.1.1', m = 'POST') => { const r = await w.fetch(new Request('https://s/', { method: m, headers: { 'cf-connecting-ip': ip }, body: m === 'POST' ? typeof b === 'string' ? b : JSON.stringify(b) : undefined }), env); return { st: r.status, cors: r.headers.get('access-control-allow-origin'), ...(await r.json().catch(() => ({}))) }; };
let visto; const bien = async (m, o) => { visto = o; return { choices: [{ message: { content: '**Porque** la luz azul se dispersa más. 😀' } }], usage: { prompt_tokens: 300, completion_tokens: 30, total_tokens: 330 } }; };
let { env, s } = nuevo(bien), r = await pide(env, { p: '¿Por qué el cielo es azul?', h: [['hola', 'Hola.'], ['mal'], 'x'] });
ok(r.st === 200 && r.r === 'Porque la luz azul se dispersa más.' && r.cors === '*', 'contesta limpio', r);
ok(visto.messages.length === 4 && visto.messages.at(-1).content.includes('cielo') && /20\d\d/.test(visto.messages[0].content), 'lleva la fecha y solo la conversación válida', visto.messages);
ok(Math.abs(s.get('d').gasto - (300 * 9091e-6 + 30 * 27273e-6)) < .001, 'apunta lo gastado de verdad', s.get('d').gasto);
ok(!JSON.stringify([...s]).includes('cielo') && !JSON.stringify([...s]).includes('1.1.1.1'), 'no guarda ni la pregunta ni la conexión');
for (const b of ['{', {}, { p: '  ' }, { p: 5 }, 'null', { p: 'x'.repeat(7000) }]) ok((await pide(env, b)).st === 400, 'rechaza', b); ok((await pide(env, 0, '1', 'GET')).st === 405, 'GET no');
({ env, s } = nuevo(bien)); let n = 0; for (let i = 0; i < 14; i++) n += (await pide(env, { p: 'a' })).st === 200; ok(n >= 10 && n < 14, 'freno por minuto', n); ok((await pide(env, { p: 'a' }, '2.2.2.2')).st === 200, 'otra casa sigue');
({ env, s } = nuevo(bien)); await pide(env, { p: 'a' }); let d = s.get('d'); d.gasto = 7970; r = await pide(env, { p: 'a' }); ok(r.st === 429 && r.e === 'hoy', 'tope del día', r); d = s.get('d'); d.dia = '2020-01-01'; ok((await pide(env, { p: 'a' })).st === 200 && s.get('d').gasto < 10, 'al día siguiente vuelve');
({ env, s } = nuevo(async () => { throw Error('3036: You have used up your daily free allocation'); })); r = await pide(env, { p: 'a' }); ok(r.st === 429 && r.e === 'hoy', 'Cloudflare dice basta', r);
({ env, s } = nuevo(async () => ({ response: '' }))); r = await pide(env, { p: 'a' }); ok(r.st === 502 && s.get('d').gasto === 40, 'respuesta vacía, y cuenta lo apartado', r);
ok(limpia('## Hola\n- uno\n- [dos](http://x)') === 'Hola uno dos', 'limpia', limpia('## Hola\n- uno\n- [dos](http://x)')); ok(entera('Una frase. Otra a med') === 'Una frase.', 'sin frases a medias'); ok(entera('Sin punto') === 'Sin punto…', 'sin punto');
console.log(mal ? 'FALLOS: ' + mal : 'Todo bien'); process.exit(mal ? 1 : 0);
