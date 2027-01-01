// Prueba del servidor de Lucecita (sin Telegram de verdad).  Uso: node desarrollo/prueba_servidor_lucecita.mjs
import { monta } from './lucecita_simulado.mjs';
let fallos = 0; const ok = (c, t) => { console.log((c ? 'OK    ' : 'FALLO ') + t); if (!c) fallos++; };
const x = await monta(), { m, luz, api, dice, toca, enviados, exec, pide } = x, H = 3600e3, MIN = 60e3;
let t = Date.parse('2027-01-12T09:00:00Z'); luz.ahora = () => t;       // martes, 10:00 en España
const pasa = async h => { for (const fin = t + h * H; t < fin;) { t += 5 * MIN; await luz.repasa(); } }, saca = () => enviados.splice(0), dato = (b, q) => b.find(y => y.text.includes(q)).callback_data;
const TOK = '123456:' + 'a'.repeat(35);
ok((await api('instalar', '', { clave: 'mala', bot: TOK })).st === 403, 'sin la clave no se instala'); ok((await api('instalar', '', { clave: x.CLAVE, bot: 'hola' })).st === 400, 'código de bot mal copiado');
let r = await api('instalar', '', { clave: x.CLAVE, bot: 'Done! t.me/lucecita_bot. Use this token to access the HTTP API:\n' + TOK.slice(0, 25) + ' ' + TOK.slice(25) + '\nKeep your token secure' }); ok(exec("SELECT v FROM ajustes WHERE k = 'bot'").toArray()[0].v === TOK, 'vale pegar el mensaje entero de BotFather'); ok(r.bot === 'lucecita_prueba_bot' && r.alta.includes('#alta='), 'bot conectado'); const alta = r.alta.split('#alta=')[1];
ok(alta === await m.codigoAlta(x.CLAVE) && !alta.includes(x.CLAVE), 'el enlace de invitación no lleva la clave');
ok((await api('alta', '', { nombre: 'X', alta: 'nada' })).st === 403, 'sin invitación no se entra'); ok((await api('alta', '', { nombre: ' ', alta })).st === 400 && (await api('alta', '', { nombre: 'A', tel: '12', alta })).st === 400, 'nombre y teléfono se comprueban');
const K = (await api('alta', '', { nombre: 'Carlos', tel: '600 111 222', alta })).clave; ok((await api('yo', K)).tel === '34600111222' && x.alarma(), 'cuenta creada y reloj en marcha'); ok((await api('yo', 'otra')).st === 401, 'con otra clave no se ve');
ok((await x.tele({ message: {} }, 'falso')).status === 403, 'solo Telegram puede mandar mensajes');
let y = await api('yo', K); await dice(1, '/start ' + y.enlace.split('start=')[1]); y = await api('yo', K); ok(y.telegram && !y.enlace, 'Telegram conectado'); await dice(99, '/start u' + exec('SELECT cod FROM usuarios').toArray()[0].cod); ok(saca().at(-1).texto.includes('ya se ha usado'), 'nadie más puede usar ese enlace');
for (const n of ['Marta', 'Luis', 'Inés']) y = await api('gente', K, { nombre: n }); const [gm, gl, gi] = y.gente;
ok((await api('hablar', K, { como: 'chat' })).st === 400 && !enviados.length, 'sin aceptar, a nadie le llega nada');
for (const [c, g] of [[2, gm], [3, gl], [4, gi]]) { await dice(c, '/start ' + g.enlace.split('start=')[1]); const b = enviados.at(-1).bot; if (c < 4) await toca(c, dato(b, 'Sí')); else await toca(c, dato(b, 'no')); } y = await api('yo', K);
ok(y.gente.map(g => g.estado).join() === 'si,si,no' && y.gente[0].enlace === '', 'dos aceptan y una no'); ok(saca().some(e => e.chat === '1' && e.texto.includes('ha aceptado')), 'Carlos se entera');
await toca(66, 'si:' + gm.enlace.split('start=g')[1]); ok(exec("SELECT chat FROM gente WHERE nombre='Marta'").toArray()[0].chat === '2', 'otro no ocupa el sitio de Marta'); saca();
// me apetece hablar
r = await api('hablar', K, { como: 'cafe' }); let e = saca(); ok(r.avisados === 2 && e.every(z => z.texto.includes('tomar un café')) && e[0].bot[1].url.startsWith('https://wa.me/34600111222?text='), 'me apetece hablar, con enlace a WhatsApp');
await toca(3, dato(e[1].bot, 'Voy yo')); let s = saca(); ok(s.some(z => z.chat === '1' && z.texto === 'Luis te escribe ahora.') && s.some(z => z.chat === '2' && z.texto.includes('Luis ya se encarga')), 'se encarga Luis y los demás lo saben');
await toca(2, dato(e[0].bot, 'Voy yo')); s = saca(); ok(s.length === 1 && s[0].texto.includes('Ya se encarga Luis'), 'el segundo no lo pisa'); await toca(66, dato(e[0].bot, 'Voy yo')); ok(saca()[0].texto.includes('ya no vale'), 'un desconocido no puede contestar');
ok((await api('yo', K)).hablar.quien === 'Luis', 'sale en la página');
// silencio
await pasa(30); e = saca(); ok(!e.some(z => z.texto.includes('no sabemos')), 'sin el atajo puesto no da falsos avisos');
t = Date.parse('2027-01-14T07:30:00Z'); const S = y.senal; ok((await pide('/s/inventado')).status === 404 && (await pide(S + '?b=6')).status === 200, 'señal del móvil'); saca(); exec('UPDATE usuarios SET prox = ?', t + 99 * 24 * H);
await pasa(11.5); ok(!saca().length, '11 horas y media: nada'); await pasa(1); e = saca(); ok(e.length === 1 && e[0].chat === '1' && e[0].texto.includes('Hoy no sabemos de ti'), 'a las 12 horas pregunta primero a Carlos');
await pasa(1); e = saca(); ok(e.length === 1 && e[0].chat === '2' && e[0].texto.includes('13 horas') && e[0].texto.includes('6 % de batería'), 'una hora después avisa a Marta: ' + e[0]?.texto.split('\n')[2]);
await pasa(1); const e2 = saca(); ok(e2.length === 1 && e2[0].chat === '3', 'si no responde, a Luis'); await pasa(12); ok(!saca().length, 'y no insiste más');
await pide(S); e = saca(); ok(e.length === 2 && e.every(z => z.texto.includes('ya ha dado señales')), 'al volver, los avisados se enteran');
t = Date.parse('2027-01-18T07:30:00Z'); await pide(S); await pasa(12.5); saca(); await toca(1, 'bien'); await pasa(2); ok(saca().every(z => z.chat === '1'), '«Estoy bien» lo para todo');
t = Date.parse('2027-01-19T07:30:00Z'); await pide(S); await pasa(13.2); e = saca().filter(z => z.chat === '2'); await toca(2, dato(e[0].bot, 'Me encargo')); saca(); await pasa(1.5); ok(!saca().length, 'si Marta se encarga, no se avisa a más gente'); await toca(2, dato(e[0].bot, 'Ya hemos')); await pasa(1); ok(exec('SELECT fase FROM usuarios').toArray()[0].fase === 0, '«Ya hemos hablado» cierra el aviso'); saca();
t = Date.parse('2027-01-20T16:00:00Z'); await pide(S); await pasa(14); ok(!saca().length, 'de noche no cuenta'); // 17:00 a 07:00
await pasa(7.2); ok(saca().length === 1, 'y por la mañana sigue contando');
// turnos
await pide(S); saca(); t = Date.parse('2027-01-25T12:00:00Z'); await pide(S); await api('ajustes', K, { ritmo: 'dia', horas: 24 }); const turnos = [];
for (let d = 0; d < 4; d++) { for (let h = 0; h < 24; h++) { await pide(S); await pasa(1); } turnos.push(...saca().map(z => z.chat)); } ok(turnos.join() === '2,3,2,3' || turnos.join() === '3,2,3,2' || /^([23]),(?!\1)[23],\1$/.test(turnos.join()), 'se turnan: ' + turnos);
for (let h = 0; h < 24 && !enviados.length; h++) { await pide(S); await pasa(1); } e = saca(); ok(new Date(t).getUTCHours() === 17 || new Date(t).getUTCHours() === 18, 'a las seis de la tarde'); await toca(+e[0].chat, dato(e[0].bot, 'no puedo')); s = saca().filter(z => z.chat !== 'aviso'); ok(s.length === 1 && s[0].chat !== e[0].chat, '«Hoy no puedo» pasa a otro'); await toca(+s[0].chat, dato(s[0].bot, 'Ya le he')); ok((await api('yo', K)).gente.some(g => g.pregunto === t), 'queda apuntado quién preguntó'); saca();
// bajas, entrar y borrar
x.bloqueados.add('2'); await api('hablar', K, { como: 'chat' }); ok((await api('yo', K)).gente[0].estado === 'baja', 'quien bloquea el bot sale de la lista'); x.bloqueados.clear(); await dice(3, '/baja'); ok((await api('yo', K)).gente[1].estado === 'baja', '/baja'); saca();
await api('ajustes', K, { fuera: true }); t += 40 * H; await pasa(2); ok(!saca().length, 'estando fuera no pregunta nadie');
ok((await api('prueba', K, {})).ok && saca()[0].texto.startsWith('PRUEBA'), 'aviso de prueba'); await dice(1, '/entrar'); const k2 = saca()[0].bot[0].url.split('#k=')[1]; ok((await api('yo', k2)).nombre === 'Carlos', 'entrar desde otro móvil'); await dice(77, 'hola'); ok(saca()[0].texto.includes('024'), 'a un desconocido le da los teléfonos de ayuda');
ok(['constructor', 'x'].every(v => v) && (await api('ajustes', K, { ritmo: 'constructor' })).st === 400, 'ajustes raros, no');
const K2 = (await api('alta', '', { nombre: '<b>Ana</b>', alta })).clave; await api('quitar', K2, { id: gm.id }); ok((await api('yo', K)).gente.length === 3 && (await api('yo', K2)).gente.length === 0, 'cada uno ve y toca solo lo suyo');
await api('borrar', K, {}); ok((await api('yo', K)).st === 401 && (await api('yo', k2)).st === 401 && !exec('SELECT * FROM gente').toArray().length && !exec('SELECT * FROM eventos').toArray().length, 'borrar lo borra todo'); ok((await pide('/')).headers.get('content-security-policy').includes("default-src 'none'"), 'página protegida');
const ho = a => m.despierto(Date.parse(a[0]), Date.parse(a[1])) / H; ok(ho(['2027-07-01T06:00:00Z', '2027-07-02T06:00:00Z']) === 15 && ho(['2027-01-01T22:30:00Z', '2027-01-02T08:00:00Z']) === 1, 'hora de verano y de invierno');
console.log(fallos ? fallos + ' FALLOS' : 'Todo bien'); process.exit(fallos ? 1 : 0);
