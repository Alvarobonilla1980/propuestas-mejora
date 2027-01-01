// Lucecita en el ordenador, con un Telegram de mentira y un reloj que se puede mover.  Lo usan las pruebas.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import http from 'node:http'; import { DatabaseSync } from 'node:sqlite'; import { pathToFileURL } from 'node:url';
const raiz = path.join(import.meta.dirname, '..', 'worker', 'lucecita'), CLAVE = 'clave-de-prueba-123456';
export async function monta() {
  const t = fs.mkdtempSync(path.join(os.tmpdir(), 'luz-')), f = path.join(t, 's.mjs');
  fs.writeFileSync(f, fs.readFileSync(raiz + '/servidor.js', 'utf8').replace("import PAGINA from './pagina.html';", 'const PAGINA = ' + JSON.stringify(fs.readFileSync(raiz + '/pagina.html', 'utf8')) + ';').replace("import ICONO from './icono.png';", 'const ICONO = new Uint8Array(1);'));
  const m = await import(pathToFileURL(f)), db = new DatabaseSync(':memory:'), env = { CLAVE }, enviados = [], bloqueados = new Set(); let alarma = null;
  const exec = (q, ...v) => { const s = db.prepare(q); const r = /^\s*SELECT/i.test(q) ? s.all(...v) : (s.run(...v), []); return { toArray: () => r }; };
  const luz = new m.Luz({ storage: { sql: { exec }, getAlarm: async () => alarma, setAlarm: async x => { alarma = x; } } }, env);
  env.BASE = { jurisdiction: j => { if (j !== 'eu') throw Error('eu'); return { idFromName: n => n, get: () => luz }; } };
  const de = globalThis.fetch; let gancho = '';
  globalThis.fetch = async (u, o) => {
    if (!String(u).startsWith('https://api.telegram.org/')) return de(u, o);
    const met = String(u).split('/').pop(), d = JSON.parse(o.body); let r = { ok: true, result: {} };
    if (met === 'getMe') r.result.username = 'lucecita_prueba_bot'; if (met === 'setWebhook') gancho = d.secret_token;
    if (met === 'sendMessage') { if (bloqueados.has(d.chat_id)) r = { ok: false, error_code: 403 }; else enviados.push({ chat: d.chat_id, texto: d.text, bot: (d.reply_markup?.inline_keyboard || []).flat() }); }
    if (met === 'answerCallbackQuery' && d.text) enviados.push({ chat: 'aviso', texto: d.text, bot: [] });
    return Response.json(r);
  };
  const pide = (ruta, o = {}) => m.default.fetch(new Request('https://luz' + ruta, { ...o, headers: { 'cf-connecting-ip': '1.1.1.1', ...o.headers } }), env);
  const api = async (ruta, clave, d) => { const r = await pide('/api/' + ruta, { method: d ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + clave }, body: d ? JSON.stringify(d) : undefined }); return { st: r.status, ...(await r.json()) }; };
  const tele = (x, g = gancho) => pide('/telegram', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': g }, body: JSON.stringify(x) });
  const dice = (chat, text) => tele({ message: { chat: { id: chat, type: 'private' }, text } }), toca = (chat, data) => tele({ callback_query: { id: 'q', data, message: { message_id: 1, chat: { id: chat } } } });
  return { m, luz, CLAVE, exec, enviados, bloqueados, pide, api, tele, dice, toca, alarma: () => alarma };
}
export const sirve = (x, puerto) => new Promise(ok => { const s = http.createServer(async (q, r) => { const t = []; for await (const c of q) t.push(c); const a = await x.pide(q.url, { method: q.method, headers: q.headers, body: t.length ? Buffer.concat(t) : undefined }); r.writeHead(a.status, Object.fromEntries(a.headers)); r.end(Buffer.from(await a.arrayBuffer())); }).listen(puerto, '127.0.0.1', () => ok(s)); });
