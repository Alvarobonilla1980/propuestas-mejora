// Prueba de la base de datos común de competencias.  Uso: node desarrollo/prueba_servidor_competencias.mjs
// Con «d1» al final prueba la variante con base de datos D1.
import worker, { Base } from '../worker/competencias.js';
import { d1, enlaceBase } from './d1_simulado.mjs';
const env = { CLAVE_ALTA: 'codigo-de-prueba-1' }; let mira;
if (process.argv[2] === 'd1') { env.DB = d1(); mira = async t => (await env.DB.prepare(t).all()).results; } else { env.BASE = enlaceBase(Base, env); mira = async t => env.BASE.exec(t).toArray(); }
const O = 'https://alvarobonilla1980.github.io';
let fallos = 0; const ok = (c, t) => { console.log((c ? 'OK   ' : 'FALLO ') + t); if (!c) fallos++; };
const p = async (met, ruta, token, body, ip = '1.1.1.1', origen = O) => {
  const r = await worker.fetch(new Request('https://s' + ruta, { method: met, headers: { Origin: origen, 'cf-connecting-ip': ip, ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined }), env);
  return { st: r.status, ...(await r.json()) };
};
const K = n => String(n).repeat(64).slice(0, 64), id = n => String(n).padStart(20, '0');
const ev = (n, centro, x = {}) => ({ base: 0, datos: { id: id(n), estado: 'cerrada', centro, nombre: 'Prueba', ...x } });
ok((await p('POST', '/alta', '', { codigo: 'malo', usuario: 'jefa', nombre: 'J', clave: K(1) })).st === 401, 'sin el código no se crea el administrador');
let r = await p('POST', '/alta', '', { codigo: env.CLAVE_ALTA, usuario: 'admin1', nombre: 'Admin', clave: K(1) }); const A = r.token;
ok(r.st === 200 && r.yo.rol === 'admin', 'primer administrador');
ok((await p('POST', '/alta', '', { codigo: env.CLAVE_ALTA, usuario: 'otro', nombre: 'O', clave: K(1) })).st === 409, 'el código solo sirve una vez');
ok((await p('GET', '/ev', '')).st === 401 && (await p('GET', '/ev', 'inventado')).st === 401, 'sin entrar no se ve nada');
ok((await p('GET', '/ev', A, null, '1.1.1.1', 'https://otra.web')).st === 403, 'otra web no puede usarlo');
const alta = async (usuario, rol, centro) => {
  await p('POST', '/usuarios', A, { nuevo: true, usuario, nombre: usuario, rol, centro, clave: K(2) });
  const t = (await p('POST', '/entrar', '', { usuario, clave: K(2) })).token;
  ok((await p('GET', '/ev', t)).st === 403, usuario + ': con la contraseña provisional no ve nada'); ok((await p('POST', '/clave', t, { vieja: K(2), nueva: K(3) })).st === 200, usuario + ': la cambia'); return t;
};
const J1 = await alta('jefe1', 'jefe', 'Centro Uno'), J2 = await alta('jefe2', 'jefe', 'CENTRO UNO'), J3 = await alta('jefe3', 'jefe', 'Centro Dos'), R = await alta('resp1', 'responsable', 'Centro Uno');
r = await p('PUT', '/ev/' + id(1), J1, ev(1, 'centro uno')); ok(r.st === 200 && r.rev === 1 && r.autor === 'jefe1', 'guarda en su centro');
ok((await p('PUT', '/ev/' + id(2), J1, ev(2, 'Centro Dos'))).st === 403, 'no puede guardar en otro centro');
ok((await p('PUT', '/ev/' + id(2), J1, ev(2, 'Centro Uno', { estado: 'abierta' }))).st === 400, 'solo se guardan cerradas');
ok((await p('GET', '/ev?desde=0', J2)).ev.length === 1 && (await p('GET', '/ev?desde=0', J3)).ev.length === 0, 'cada uno ve solo su centro');
ok((await p('PUT', '/ev/' + id(1), J2, { ...ev(1, 'Centro Uno'), base: 1 })).st === 403, 'otro jefe no la cambia');
ok((await p('DELETE', '/ev/' + id(1), J2)).st === 403 && (await p('PUT', '/ev/' + id(1), J3, { ...ev(1, 'Centro Dos'), base: 1 })).st === 403, 'ni la elimina, ni se la lleva a otro centro');
r = await p('PUT', '/ev/' + id(1), R, { ...ev(1, 'Centro Uno', { resp: 'R' }), base: 1 }); ok(r.rev === 2 && r.autor === 'jefe1', 'el responsable sí, y sigue constando quién la hizo');
ok((await p('PUT', '/ev/' + id(1), J1, { ...ev(1, 'Centro Uno'), base: 1 })).st === 409, 'no se pisa un cambio que no se había visto');
ok((await p('GET', '/ev?desde=2', J1)).ev.length === 0, 'solo baja lo nuevo');
ok((await p('GET', '/usuarios', R)).st === 403 && (await p('POST', '/usuarios', J1, { usuario: 'jefe1', nombre: 'x', rol: 'admin' })).st === 403 && (await p('GET', '/actividad', J1)).st === 403, 'solo el administrador lleva los usuarios');
ok((await p('DELETE', '/ev/' + id(1), J1)).st === 200, 'quien la hizo la elimina'); r = await p('GET', '/ev?desde=2', J2); ok(r.ev[0].borrada === 1 && r.ev[0].datos === null, 'los demás se enteran y no quedan datos');
ok((await mira('SELECT datos FROM ev'))[0].datos === '', 'los datos se borran de verdad'); ok((await p('PUT', '/ev/' + id(1), J1, { ...ev(1, 'Centro Uno'), base: 3 })).st === 410, 'una eliminada no vuelve');
for (let i = 10; i < 60; i++) await p('PUT', '/ev/' + id(i), J1, ev(i, 'Centro Uno'));
r = await p('GET', '/ev?desde=0', A); const r2 = await p('GET', '/ev?desde=' + r.ev.at(-1).rev, A); ok(r.mas && !r2.mas && r.ev.length + r2.ev.length === 51, 'por páginas');
ok((await p('POST', '/usuarios', A, { usuario: 'admin1', nombre: 'A', rol: 'jefe', centro: 'x' })).st === 400, 'el administrador no se puede quitar a sí mismo');
await p('POST', '/usuarios', A, { usuario: 'jefe1', nombre: 'j', rol: 'jefe', centro: 'Centro Uno', activo: false });
ok((await p('GET', '/ev', J1)).st === 401 && (await p('POST', '/entrar', '', { usuario: 'jefe1', clave: K(3) })).st === 401, 'un usuario desactivado se queda fuera al momento');
for (let i = 0; i < 6; i++) await p('POST', '/entrar', '', { usuario: 'jefe2', clave: K(9) }, '2.2.2.2');
ok((await p('POST', '/entrar', '', { usuario: 'jefe2', clave: K(3) }, '2.2.2.2')).st === 429, 'freno a los 6 fallos'); ok((await p('POST', '/entrar', '', { usuario: 'jefe2', clave: K(3) }, '3.3.3.3')).st === 200, 'desde otro sitio puede entrar');
await p('POST', '/salir', J2); ok((await p('GET', '/ev', J2)).st === 401, 'salir');
ok((await p('PUT', '/listas', A, { puesto: ['P1'] })).st === 200 && (await p('GET', '/ev', J3)).listas.puesto[0] === 'P1', 'listas comunes');
ok((await p('GET', '/actividad', A)).actividad.some(a => a.que === 'elimina' && a.usuario === 'jefe1'), 'queda apuntado quién hizo qué');
ok(!JSON.stringify(await mira('SELECT * FROM usuarios')).includes(K(3)) && !JSON.stringify(await mira('SELECT * FROM sesiones')).includes(R), 'ni claves ni sesiones a la vista en la base de datos');
console.log(fallos ? '\nFALLOS: ' + fallos : '\nTodo bien'); process.exit(fallos ? 1 : 0);
