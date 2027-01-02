// La IA de SOFIA para la tele (Cloudflare Worker con Workers AI, plan gratuito).
// Se publica con: python3 desarrollo/publicar_servidor_sofia.py   Prueba: node desarrollo/prueba_servidor_sofia.mjs
//
// Necesita:  AI      enlace a Workers AI.
//            CUENTA  enlace a la clase Cuenta (Durable Object): lleva lo gastado hoy, para no pasar nunca de lo gratis.
//
// POST /  {"p": "pregunta", "h": [["pregunta anterior", "respuesta"], …]}  ->  {"r": "respuesta"}  o  {"e": "motivo"}
//         con "o": 1 (desde la 0.5), si lo que se pide es una orden para la tele  ->  {"o": "abre Netflix"}
// POST /voz  {"t": "frase"}  ->  el sonido (PCM de 16 bits, un canal; cabecera x-ritmo)  o  {"e": "motivo"}
//         La voz Marta, por Speko (de pago con saldo). Necesita el secreto SPEKO; sin él contesta {"e": "sin"} y la tele usa su voz.
// La dirección es pública (va dentro de la app): por eso hay un tope al día para todos y otro por conexión.
// No se guarda ninguna pregunta ni respuesta. De cada conexión solo queda una huella que cambia cada día, para contar.

const MODELO = '@cf/google/gemma-4-26b-a4b-it', ENTRA = 9091e-6, SALE = 27273e-6;   // puntos por ficha; si cambias de modelo, cambia los tres
const TOPE = 8000;              // puntos al día (Cloudflare regala 10.000)
const POR_MINUTO = 10, POR_DIA = 300, RESERVA = 40, LARGO = 400, FICHAS = 260;
const VOZ_DIA = 8000, VOZ_CASA = 6000, VOZ_MINUTO = 40, VOZ_LARGO = 260;   // letras al día en total (unos 0,13 $), por conexión, frases por minuto y letras por frase
const CAB = { 'access-control-allow-origin': '*', 'cache-control': 'no-store' };
const di = (o, st = 200) => Response.json(o, { status: st, headers: CAB });

const quien = hoy => `Eres SOFIA, la asistente de una tele en una casa de España. Te hablan con el micrófono del mando y tu respuesta se lee en voz alta.
Responde en español de España, con naturalidad, en una a tres frases cortas. Solo texto corrido: sin listas, asteriscos, emojis, enlaces ni títulos. Para recetas o pasos puedes usar hasta cinco frases.
Puede haber niños delante: todo apto para la familia.
Si no lo sabes o no estás segura, dilo; no inventes datos. No tienes internet ni noticias: lo de hoy, la programación de la tele, resultados o precios no los conoces. Hoy es ${hoy}.
En esta conversación solo puedes hablar: nunca digas que has puesto, abierto, apuntado o apagado algo.
La frase viene de un reconocimiento de voz y puede traer palabras mal oídas.
Si es algo de salud o una urgencia, recomienda un médico o el 112.`;

const ORDENES = `
EXCEPCIÓN: si la persona te PIDE que hagas algo que está en esta lista, aunque lo diga con rodeos o con palabras mal oídas, contesta únicamente una línea que empiece por «ORDEN:» y copie una de estas formas, sin nada más:
ORDEN: pon <lo que quiere ver u oír> en YouTube
ORDEN: abre <nombre de la app>
ORDEN: sube el volumen | ORDEN: baja el volumen
ORDEN: pon la tele
ORDEN: qué tiempo hace <hoy o mañana> en <ciudad, si la dice>
ORDEN: avísame en <número> minutos de <qué>
ORDEN: apunta <texto>
ORDEN: abre Saltos | ORDEN: abre Parejas
Ejemplos: «estoy aburrida, quiero reírme un rato» -> ORDEN: pon monólogos de humor en YouTube. «Que se oiga más, hombre» -> ORDEN: sube el volumen. «Que no se me queme el arroz, diez minutos» -> ORDEN: avísame en 10 minutos de mirar el arroz.
Si es una pregunta, un chiste, un cuento, una receta o charla, contesta normal, sin ORDEN. Si pide algo que no está en la lista, di que eso no lo sabes hacer.`;
/** La orden que propone la IA, o ''. */
export const orden = t => { const m = String(t || '').match(/^[\s*«"]*ORDEN:\s*([^\n|<>]{2,120})/i); return m ? m[1].replace(/[\s.*»"]+$/, '') : ''; };

/** Deja el texto listo para leerlo en voz alta. */
export function limpia(t) {
  return String(t || '').replace(/<think>[\s\S]*?<\/think>/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/^\s*(?:[-*•]|#+|\d+\.)\s+/gm, '').replace(/[*_`#]+/g, '').replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();
}
/** Si se quedó a medias o no cabe en la pantalla, hasta la última frase entera. */
export const entera = (t, max = 600) => t.length > max ? entera(t.slice(0, max).replace(/\S*$/, '').trim() + ' ') : /[.!?…»"]$/.test(t) ? t : (t.match(/^[\s\S]*[.!?…](?=\s)/) || [t + '…'])[0];

const trozo = v => typeof v === 'string' ? v.trim().slice(0, LARGO) : '';

/** Quién llama (una huella que cambia cada día) y la cuenta de lo gastado. */
async function cuenta(q, env) {
  const dia = new Date().toISOString().slice(0, 10), h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(dia + '|' + (q.headers.get('cf-connecting-ip') || '')));
  return { dia, ip: [...new Uint8Array(h)].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join(''), c: env.CUENTA.get(env.CUENTA.idFromName('todo')) };
}
/** Saca el sonido de un WAV. Devuelve [bytes, ritmo], o null si no es PCM de 16 bits y un canal. */
export function pcm(b, tipo = '') {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), s = i => String.fromCharCode(...b.subarray(i, i + 4));
  if (b.length < 44 || s(0) !== 'RIFF') { const r = /(?:pcm|l16).*?rate=(\d+)/i.exec(tipo); return r && b.length > 1 ? [b.subarray(0, b.length & ~1), +r[1]] : null; }
  let ritmo = 0;
  for (let i = 12; i + 8 <= b.length;) {
    const n = v.getUint32(i + 4, true);
    if (s(i) === 'fmt ') { if (v.getUint16(i + 10, true) !== 1 || v.getUint16(i + 22, true) !== 16) return null; ritmo = v.getUint32(i + 12, true); }
    if (s(i) === 'data') { const c = b.subarray(i + 8, Math.min(b.length, i + 8 + n)); return ritmo && c.length > 1 ? [c.subarray(0, c.length & ~1), ritmo] : null; }
    i += 8 + n + (n & 1);
  }
  return null;
}
async function voz(b, q, env) {
  const t = typeof (b && b.t) === 'string' ? b.t.trim() : ''; if (!t || t.length > VOZ_LARGO || !/[\p{L}\d]/u.test(t)) return di({ e: 'mal' }, 400);
  if (!env.SPEKO) return di({ e: 'sin' }, 503);
  const { dia, ip, c } = await cuenta(q, env), no = await c.pideVoz(dia, ip, t.length); if (no) return di({ e: no }, 429);
  try {
    const r = await fetch('https://api.speko.dev/v1/synthesize', { method: 'POST', signal: AbortSignal.timeout(9000), headers: { authorization: 'Bearer ' + env.SPEKO, 'content-type': 'application/json' },
      body: JSON.stringify({ text: t, intent: { language: 'es-ES' }, voice: 'es-ES-Marta:MAI-Voice-2.1', speed: .87, constraints: { allowedProviders: { tts: ['azure'] } } }) });
    if (!r.ok) { const x = (await r.text()).slice(0, 300); return di({ e: r.status === 402 || /credit|balance|insufficient/i.test(x) ? 'saldo' : 'fallo', st: r.status }, 502); }
    const x = pcm(new Uint8Array(await r.arrayBuffer()), r.headers.get('content-type') || ''); if (!x) return di({ e: 'fallo', st: 0 }, 502);
    return new Response(x[0], { headers: { ...CAB, 'content-type': 'application/octet-stream', 'x-ritmo': String(x[1]) } });
  } catch (e) { return di({ e: 'fallo' }, 502); }
}

export default {
  async fetch(q, env) {
    if (q.method === 'OPTIONS') return new Response(null, { headers: { ...CAB, 'access-control-allow-headers': 'content-type' } });
    if (q.method !== 'POST') return di({ e: 'Solo para la app SOFIA' }, 405);
    let b; try { const t = await q.text(); if (t.length > 6000) throw 0; b = JSON.parse(t); } catch (e) { return di({ e: 'mal' }, 400); }
    if (new URL(q.url).pathname === '/voz') return voz(b, q, env);
    const p = trozo(b && b.p); if (!p) return di({ e: 'mal' }, 400);
    const antes = (Array.isArray(b.h) ? b.h.slice(-3) : []).filter(x => Array.isArray(x) && trozo(x[0]) && trozo(x[1]));
    const { dia, ip, c } = await cuenta(q, env), no = await c.pide(dia, ip);
    if (no) return di({ e: no }, 429);
    let gasto = RESERVA;
    try {
      const hoy = new Intl.DateTimeFormat('es-ES', { dateStyle: 'full', timeZone: 'Europe/Madrid' }).format(new Date());
      const r = await env.AI.run(MODELO, { messages: [{ role: 'system', content: quien(hoy) + (b.o === 1 ? ORDENES : '') }, ...antes.flatMap(x => [{ role: 'user', content: trozo(x[0]) }, { role: 'assistant', content: trozo(x[1]) }]), { role: 'user', content: p }], max_tokens: FICHAS, temperature: .4, chat_template_kwargs: { enable_thinking: false } });
      const u = r.usage || {}; if (u.total_tokens) gasto = (u.prompt_tokens || 0) * ENTRA + (u.completion_tokens || 0) * SALE;
      const y = r.response || (r.choices && r.choices[0] && r.choices[0].message && r.choices[0].message.content), z = b.o === 1 ? orden(y) : ''; if (z) return di({ o: z });
      const x = limpia(y); if (!x) throw Error('vacía');
      return di({ r: entera(x) });
    } catch (e) {
      const t = String(e); return /3036|daily free allocation|neurons/i.test(t) ? di({ e: 'hoy' }, 429) : di({ e: 'fallo' }, 502);
    } finally { await c.apunta(dia, gasto); }
  }
};

// En las pruebas (Node) no existe cloudflare:workers
const { DurableObject } = await import('cloudflare:workers').catch(() => ({ DurableObject: class { constructor(c, e) { this.ctx = c; this.env = e; } } }));
export class Cuenta extends DurableObject {
  async hoy(dia) { const d = await this.ctx.storage.get('d'); return d && d.dia >= dia ? d : { dia, gasto: 0, ip: {} }; }
  /** Aparta el gasto antes de preguntar. Devuelve el motivo si no se puede, o '' si sí. */
  async pide(dia, ip) {
    const d = await this.hoy(dia), m = Math.floor(Date.now() / 60e3), x = d.ip[ip] || { n: 0, m, k: 0 };
    if (x.m !== m) { x.m = m; x.k = 0; }
    if (d.gasto + RESERVA > TOPE || x.n >= POR_DIA) return 'hoy';
    if (x.k >= POR_MINUTO) return 'espera';
    x.n++; x.k++; d.ip[ip] = x; d.gasto += RESERVA; await this.ctx.storage.put('d', d); return '';
  }
  /** Lo mismo para la voz, que gasta saldo: cuenta letras. */
  async pideVoz(dia, ip, n) {
    let d = await this.ctx.storage.get('v'); if (!d || d.dia < dia) d = { dia, n: 0, ip: {} }; const m = Math.floor(Date.now() / 60e3), x = d.ip[ip] || { n: 0, m, k: 0 };
    if (x.m !== m) { x.m = m; x.k = 0; }
    if (d.n + n > VOZ_DIA || x.n + n > VOZ_CASA) return 'hoy';
    if (x.k >= VOZ_MINUTO) return 'espera';
    x.n += n; x.k++; d.ip[ip] = x; d.n += n; await this.ctx.storage.put('v', d); return '';
  }
  /** Cambia lo apartado por lo gastado de verdad. */
  async apunta(dia, gasto) { const d = await this.hoy(dia); d.gasto = Math.max(0, d.gasto + gasto - RESERVA); await this.ctx.storage.put('d', d); }
}
