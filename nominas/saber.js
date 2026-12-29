// Lo que la app sabe de nóminas: explicación de cada concepto y respuestas con las cuentas hechas (sin IA).
// Los textos usan **negrita** y saltos de línea; siempre se pintan como texto, nunca como HTML.
import { MESES, TIPOS, PROPORCIONAL, r2, dias, diasMes, suma, hay, cotiza, conBaja, comprobar } from './lector.js?v=11';

export const eur = x => { const [a, b] = Math.abs(x).toFixed(2).split('.'); return (x < 0 ? '-' : '') + a.replace(/\B(?=(\d{3})+$)/g, '.') + ',' + b + ' €'; };
export const pc = x => String(r2(x)).replace('.', ',') + ' %';
export const mesDe = r => MESES[r.mes - 1] + ' de ' + r.anyo;
export const norma = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const plural = (k, a, b) => k + ' ' + (k === 1 ? a : b);

// n: nombre fácil · q: qué es · e: qué pasa con el ERTE (1 baja, 0 no baja) · d: sin confirmar
export const CON = {
  '1000': { n: 'Sueldo base', q: 'Lo que marca el convenio para tu categoría, sin extras.', e: 1 },
  '1001': { n: 'Antigüedad', q: 'Un extra por los años que llevas en la empresa. Según el convenio, sube cada 3 años (un trienio).', e: 1 },
  '1299': { n: 'Complemento del puesto', q: 'Un extra por el puesto que haces. Si cambias de puesto, puede cambiar.', e: 1 },
  '1311': { n: 'Plus de carretillero', q: 'Un extra por llevar carretilla. Por un mes entero (unidad 1) son 100 € con elevadora y 80 € con remolcadora. Con ERTE baja en proporción. A veces sale en dos líneas.', e: 1 },
  '1280': { n: 'Transporte', q: 'Una ayuda para ir al trabajo, igual para todos. En 2026 son 91,77 € por un mes entero (unidad 1).', e: 1 },
  '1410': { n: 'Paga extra de junio, repartida', q: 'La paga de junio no te llega de golpe: te la van pagando de enero a junio, un trozo cada mes.', e: 1 },
  '1411': { n: 'Paga extra de diciembre, repartida', q: 'La paga de diciembre no te llega de golpe: te la van pagando de julio a diciembre, un trozo cada mes.', e: 1 },
  '1244': { n: 'Categoría superior', q: 'Te lo pagan por cada día que haces un trabajo de más categoría que la tuya.' },
  '1256': { n: 'Nocturnidad', q: 'Un extra por trabajar de noche. Se multiplica lo que pone en unidades por su precio.', e: 0 },
  '1257': { n: 'Nocturnidad (por días)', q: 'Un extra por los días que trabajas de noche.', e: 0 },
  '1258': { n: 'Nocturnidad del mes', q: 'Un extra por estar en turno de noche.', e: 0 },
  '1224': { n: 'Festivo (días)', q: 'Un extra por trabajar en festivo.', e: 0 }, '1228': { n: 'Festivo (horas)', q: 'Un extra por las horas trabajadas en festivo.', e: 0 },
  '1291': { n: 'Horas extra', q: 'En la nómina se llama «Plus Complementario», pero son las horas de más que has hecho.', e: 0 },
  '1365': { n: 'Desplazamiento', q: 'Parece un pago por venir días sueltos, por ejemplo a hacer horas extra. No está confirmado: si dudas, pregunta en Recursos Humanos.', e: 0, d: 1 },
  '1292': { n: 'Ayuda social para la familia', q: 'Una ayuda de la empresa. Se pide presentando la factura, por ejemplo del comedor o de los libros de los hijos.', e: 0 },
  '1294': { n: 'Ayuda asistencial y sanitaria', q: 'Una ayuda social de la empresa para gastos de salud.', e: 0 },
  '1353': { n: 'Premio', q: 'Un premio puntual de la empresa.', e: 0 },
  '1360': { n: 'Complemento hasta el salario mínimo', q: 'Lo que falta para que llegues al salario mínimo.', e: 1 },
  '1316': { n: 'Regalo o pago en especie', q: 'Algo que te han dado y no es dinero. No lo cobras en el banco, pero sí se paga Seguridad Social por ello.' },
  '1204': { n: 'Atrasos', q: 'Dinero de meses anteriores que te pagan ahora.' },
  '9AT1': { n: 'Atrasos', q: 'Dinero de meses anteriores que te pagan ahora, por ejemplo cuando sube el convenio y la subida cuenta desde enero.' },
  '9AT2': { n: 'Ajuste de meses anteriores', q: 'Te quitan algo que te habían adelantado otro mes.' },
  '/561': { n: 'Adelanto para otro mes', q: 'La empresa te lo adelanta este mes y te lo descontará más adelante.' },
  '1431': { n: 'Complemento de la empresa por el ERTE', q: 'Un dinero que añade la empresa para compensar parte de lo que pierdes con el ERTE. No paga Seguridad Social.' },
  'PC10': { n: 'Complemento por baja', q: 'Lo que cobras por los días de baja médica: más o menos el 75 % de un día normal, desde el primer día (artículo 118 del convenio).' },
  'PA20': { n: 'Pago por baja (accidente o enfermedad profesional)', q: 'Lo que cobras por los días de baja: más o menos el 75 % de un día normal, desde el día siguiente al accidente. Lo adelanta la empresa.' },
  '/3P3': { n: 'Lo que te paga la Seguridad Social', q: 'Solo es información: ese dinero te llega aparte, por ejemplo en el permiso por nacimiento.' },
  '1804': { n: 'Horas no pagadas', q: 'Horas que faltaste y no se pagan. Por eso sale restando.' },
  '/398': { n: 'Seguridad Social', q: 'Tu parte para la sanidad, la jubilación, el paro y la formación.' },
  '9CO1': { n: 'Seguridad Social de los atrasos', q: 'Lo mismo que la Seguridad Social normal, pero por los atrasos.' },
  '/401': { n: 'IRPF (Hacienda)', q: 'Un adelanto del impuesto de la renta. Si te quitan de más, Hacienda te lo devuelve al hacer la declaración.' },
  '1815': { n: 'Payflow', q: 'Dinero de tu sueldo que ya pediste por adelantado con la app Payflow. No lo pierdes: ya lo cobraste.' },
  '/GMB': { n: 'Retención para otro', q: 'Una parte de tu sueldo que la empresa tiene que mandar a otro sitio, normalmente por un embargo.' },
  '1705': { n: 'Ajuste de retención o embargo', q: 'Un ajuste relacionado con una retención. Pregunta en Recursos Humanos de qué es.', d: 1 },
};
export const nombre = x => (CON[x.c] || {}).n || x.n;
export const AUS = { '0099': 'Vacaciones', '5000': 'ERTE', '1000': 'Baja por enfermedad', '0279': 'Baja por enfermedad', '3500': 'Permiso por nacimiento' };

// Tabla de centros especiales de empleo 2026 (DOGV 21/08/2026): [sueldo base, trienio]. La misma que usa «Mi Convenio».
export const TABLA = { anyo: 2026, f: { 'Jefe/a de administración': [1785.72, 48.57], 'Jefe/a de producción': [1739.54, 46.92], 'Adjunto/a de producción': [1646.27, 45.80], 'Mando intermedio': [1632.42, 42.89],
  'Titulado/a superior': [2259.52, 60.50], 'Titulado/a medio': [1762.48, 43.78], 'Técnico/a especialista': [1465.70, 38.18], 'Oficial/a especialista u oficial de 1ª': [1306.71, 36.42],
  'Auxiliar especialista': [1287.00, 32.96], 'Auxiliar general o de servicios': [1269.58, 30.13], 'Operario/a u operario/a de 1ª': [1257.68, 24.87], 'Operario/a de 2ª': [1238.10, 23.87], 'Operario/a con necesidad de apoyo': [1221.00, 23.05],
  'Oficial administrativo/a de 1ª': [1306.71, 36.58], 'Oficial administrativo/a de 2ª': [1276.06, 32.65], 'Auxiliar administrativo/a': [1273.01, 30.13],
  'Técnico/a ayudante': [1453.36, 38.18], 'Oficial de 2ª': [1278.14, 32.64], 'Conductor/a': [1275.04, 32.75] } };
export function convenio(r) {
  if (r.anyo !== TABLA.anyo && r.anyo !== 2027) return null;
  const b = (r.conceptos.find(x => x.c === '1000') || {}).v, a = (r.conceptos.find(x => x.c === '1001') || {}).v;
  if (!b) return null;
  const c = Object.entries(TABLA.f).filter(([k, v]) => Math.abs(v[0] - b) < .01 || (r.anyo === 2027 && /^Operario/.test(k) && Math.abs(v[0] * (1 + SMI_2027 / 100) - b) < .02));
  if (!c.length) return { ok: false, base: b };
  for (const [k, v] of c) { const t = a ? a / v[1] : 0; if (Math.abs(t - Math.round(t)) < .002) return { ok: true, cat: k, base: b, tri: Math.round(t), ant: a || 0, vt: v[1] }; }
  return { ok: true, cat: c.map(x => x[0]).join(' / '), base: b, tri: null, ant: a };
}

// ───── Cálculo de un mes a partir de una nómina
export const PRECIO_HORA = 10.75;
// Cambios de 2027. El acuerdo del ERTE sale de un comunicado del sindicato a la plantilla (16/12/2026), no de la nómina.
export const EXTRA_2027 = 1.4, JORNADA = 1672, SMI_2027 = 5.3;
const FUENTE = '\n\nSale del comunicado de UGT del 16 de diciembre de 2026. Es el acuerdo del ERTE de esta empresa: si trabajas en otra, no te vale.';
export const ACUERDO = {
  complemento: 'La empresa garantiza el **85 % del salario bruto**. Si hay ayuda de la Generalitat (GVA) y se cumplen los requisitos, será como mínimo el **90 %**.',
  gva: 'Si hay ayuda de la Generalitat (GVA), la empresa te **adelanta el 75 %**:\n• Es voluntario y se firma por escrito.\n• Hay que devolverlo: por transferencia en los **5 días siguientes** a cobrar la ayuda, o descontado de la nómina, hasta en **3 veces**.\n• Si te deniegan la ayuda, no hay adelanto.',
  finde: 'Depende de los días que trabajes esa semana:\n• **3 días o más**: el fin de semana **no** cuenta como ERTE.\n• **2 días o menos**: el fin de semana **sí** cuenta como ERTE.',
  smi: 'Desde el **1 de enero de 2027** las categorías de **operario** suben un **5,3 %**, lo mismo que el salario mínimo.',
  propios: 'Los **3 días de asuntos propios** se pueden cambiar por días de ERTE. Se pide por escrito.',
  resto: 'El ERTE **no te quita** antigüedad, ni vacaciones, ni días de asuntos propios.',
  antig: 'La **antigüedad** se cobra **entera** (unidad 1), aunque tengas días de ERTE. Hasta 2026 bajaba con el ERTE.',
};
// Hora normal = lo fijo de todo el año entre la jornada del convenio (sin antigüedad, igual que en «Mi Convenio»)
export function extra2027(r) {
  const v = c => Math.max(0, ...r.conceptos.filter(x => x.c === c && x.v).map(x => x.v)), b = v('1000');
  return b ? r2((b * 14 + v('1299') * 12) / JORNADA * EXTRA_2027) : null;
}
// Días que cuentan como ERTE en una semana de lunes a viernes
export const erteSemana = d => d >= 3 ? d + 2 : d;
export const PAGO_BAJA = .75;
// Desde 2027 la antigüedad va entera aunque haya ERTE (comunicado de UGT, punto 6: «se conserva la antigüedad»; confirmado por Álvaro)
export function simula(r, { erte = 0, horas = 0, precio = PRECIO_HORA, otros = 0, ss: tipo, baja = 0, anyo = r.anyo } = {}, N = diasMes(r)) {
  const k = Math.max(0, N - erte - baja) / N, ka = anyo >= 2027 ? (N - baja) / N : k, val = {}, nom = {};
  for (const x of r.conceptos) if ((x.fijo || PROPORCIONAL.includes(x.c)) && x.v) { val[x.c] = Math.max(val[x.c] || 0, x.v); nom[x.c] = x.fijo ? x.n : nombre(x); }
  const paga = r2(((val['1000'] || 0) + (val['1001'] || 0)) / 6 * k), partes = Object.keys(val).map(c => [nom[c], r2(val[c] * (c === '1001' ? ka : k))]);
  const base = partes.reduce((s, x) => s + x[1], 0); partes.push(['Paga extra repartida', paga]);
  // Baja: 75 % de lo de un día entero (artículo 118). La Seguridad Social se paga por el día entero
  const lleno = Object.values(val).reduce((s, v) => s + v, 0) + ((val['1000'] || 0) + (val['1001'] || 0)) / 6, dia = lleno / N, pagoBaja = r2(dia * PAGO_BAJA * baja);
  const bruto = base + paga + horas * precio + otros + pagoBaja, ir = r.conceptos.find(x => x.c === '/401'), ss = tipo || TIPOS[r.anyo] || 6.5;
  const quitaSS = (bruto - pagoBaja + dia * baja) * ss / 100, quitaIR = ir && ir.u ? bruto * ir.u / 100 : 0;
  return { partes, baja: pagoBaja, fijo: r2(base + paga), horas: r2(horas * precio), bruto: r2(bruto), ss: r2(quitaSS), irpf: r2(quitaIR), neto: r2(bruto - quitaSS - quitaIR), k, N };
}

// ───── Comparar dos meses. Devuelve los cambios de más a menos importantes
export function compara(r, a) {
  const g = (x, c) => suma(x, ...c);
  const cods = [...new Set([...r.conceptos, ...a.conceptos].filter(x => x.t !== 'info').map(x => x.c))], o = {};
  for (const c of cods) {
    const s = [...r.conceptos, ...a.conceptos].find(x => x.c === c), signo = s.t === 'menos' ? -1 : 1;
    const nom = c === '1410' || c === '1411' ? 'Paga extra repartida' : c === '1204' || c === '9AT1' ? 'Atrasos' : c === '9CO1' ? 'Seguridad Social' : nombre(s);
    o[nom] = r2((o[nom] || 0) + signo * (g(r, [c]) - g(a, [c])));
  }
  return { dif: r2(r.neto - a.neto), cambios: Object.entries(o).filter(x => Math.abs(x[1]) >= .5).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])),
    e: dias(r, '5000'), ea: dias(a, '5000') };
}
export const anterior = (r, todas) => todas.filter(x => x.id < r.id).sort((a, b) => b.id.localeCompare(a.id))[0];

// ───── Respuestas
const lista = r => (r.conceptos.filter(x => x.t === 'mas').map(x => '• ' + nombre(x) + ': ' + eur(x.i)).join('\n'));
function porque(r, todas) {
  const a = anterior(r, todas);
  if (!a) return 'Para saber por qué ha cambiado necesito también la nómina del mes anterior. **Añádela en Inicio** y te lo digo.';
  const c = compara(r, a), v = c.dif >= 0 ? 'más' : 'menos';
  let t = `En ${mesDe(r)} cobraste **${eur(Math.abs(c.dif))} ${v}** que en ${mesDe(a)} (${eur(r.neto)} contra ${eur(a.neto)}).`;
  if (c.e !== c.ea) t += `\n\nEl ERTE cuenta: tuviste **${plural(c.e, 'día', 'días')}** y el mes anterior ${c.ea}.`;
  t += '\n\nLo que más ha cambiado:\n' + c.cambios.slice(0, 6).map(([n, i]) => `• ${n}: ${i > 0 ? '+' : ''}${eur(i)}`).join('\n');
  if (c.dif < 0 && hay(a, '9AT1', '1204')) t += '\n\nEl mes anterior llevaba atrasos, que son un pago suelto.';
  return t;
}
function erte(r) {
  const e = dias(r, '5000'), N = diasMes(r), b = r.conceptos.find(x => x.c === '1000' && x.v);
  if (!e) return `En ${mesDe(r)} **no tuviste ERTE**.\n\nCuando hay, te quitan esos días del sueldo base, la antigüedad, el transporte, los pluses fijos y la paga extra. Esos días los paga el SEPE aparte.`;
  let t = `En ${mesDe(r)} tuviste **${plural(e, 'día', 'días')} de ERTE** de ${N}.`;
  if (b && !conBaja(r)) {
    const p = simula(r), q = simula(r, { erte: e });
    t += `\n\nPor eso te pagan ${N - e} de ${N} días. Ejemplo, tu sueldo base: ${eur(b.v)} × ${N - e} ÷ ${N} = **${eur(b.v * (N - e) / N)}**.\n\nEn total, la empresa te paga unos **${eur(p.bruto - q.bruto)} menos** (antes de descuentos).`;
  }
  const c = suma(r, '1431'); if (c) t += `\n\nLa empresa ha añadido ${eur(c)} de complemento por el ERTE.`;
  return t + '\n\nEl dinero de esos días lo paga el **SEPE**, aparte. No sale en la nómina.';
}
function ss(r) {
  const s = suma(r, '/398'), tp = TIPOS[r.anyo]; let t = `Te quitan **${eur(s)}** de Seguridad Social.`;
  if (tp && !conBaja(r)) t += ` Es el **${pc(tp)}** de ${eur(cotiza(r))}, lo que has ganado y cotiza.`;
  t += '\n\nSirve para la sanidad, la jubilación, el paro y la formación.';
  if (hay(r, '9CO1')) t += `\n\nAdemás hay ${eur(suma(r, '9CO1'))} por la Seguridad Social de los atrasos.`;
  if (dias(r, '5000') && r.base) t += `\n\nOjo: abajo de la nómina pone una base de ${eur(r.base)}, más alta. **No es un error**: ahí se cuentan también los días de ERTE, pero a ti solo te descuentan por lo que te paga la empresa.`;
  return t;
}
function irpf(r) {
  const x = r.conceptos.find(y => y.c === '/401');
  return (x ? `Te quitan **${eur(x.i)}** de IRPF, el **${pc(x.u)}** de ${eur(x.v)}. Es un adelanto para Hacienda.` : `En ${mesDe(r)} **no te quitan IRPF**. El IRPF es un adelanto para Hacienda. No te lo quitan cuando el sueldo del año es bajo o por tu situación personal.`)
    + '\n\nSi has estado en ERTE, para Hacienda tienes **dos pagadores**: la empresa y el SEPE. Puede que tengas que hacer la declaración aunque no te quiten nada. El límite cambia cada año: míralo en la Agencia Tributaria.';
}
function extra(r, todas, h = r) {
  const x = r.conceptos.filter(y => y.c === '1291'), t = suma(r, '1291'), pr = r.anyo >= 2027 ? extra2027(r) || PRECIO_HORA : PRECIO_HORA, n = t / pr;
  let s = x.length ? `En ${mesDe(r)} cobraste **${eur(t)}** de horas extra (en la nómina pone «Plus Complementario»).` + (Math.abs(n - Math.round(n)) < .01 ? ` Salen **${plural(Math.round(n), 'hora', 'horas')}** a ${eur(pr)}.` : '') : `En ${mesDe(r)} **no salen horas extra**. Si hiciste, puede que te las paguen el mes siguiente.`;
  return s + '\n\n**En 2027:** ' + textoExtra(h) + '\n\nRecuerda: según el artículo 37 del convenio, las personas con discapacidad que trabajan en un centro especial de empleo no pueden hacer horas extraordinarias. Si tienes dudas, pregunta a tu sindicato.';
}
function paga(r) {
  const x = r.conceptos.find(y => y.c === '1410' || y.c === '1411');
  return 'Las dos pagas extra te las dan **repartidas**: la de junio de enero a junio, y la de diciembre de julio a diciembre. Por eso no hay un mes con paga doble.' +
    (x ? `\n\nEste mes has cobrado un trozo de **${eur(x.i)}**.\n\nLa cuenta: (sueldo base + antigüedad) ÷ 6. Si hay ERTE, baja.` : '');
}
function atrasos(r) {
  const t = suma(r, '9AT1', '1204');
  return (t ? `En ${mesDe(r)} te pagaron **${eur(t)}** de atrasos.` : `En ${mesDe(r)} no hay atrasos.`) + '\n\nLos atrasos son dinero de meses anteriores. Lo normal es que salgan cuando se publica la subida del convenio y cuenta desde enero.' +
    (r.anyo === 2026 && r.mes === 9 && t ? '\n\nEn 2026 la tabla nueva se publicó el 21 de agosto y cuenta desde el 1 de enero. Por eso lo normal es que lleguen en septiembre.' : '');
}
function conv(r, todas, h = r) {
  const c = convenio(r), t = h !== r && convenio(h), toca = t && t.ok ? `\n\nEn la tabla de 2026, el sueldo base entero de «${t.cat}» es **${eur(t.base)}**` + (t.tri ? ` y ${plural(t.tri, 'trienio', 'trienios')} son ${eur(t.ant)}` : '') + '. Si ese no es tu puesto, cámbialo en «Mis datos».' : '';
  if (r.anyo === 2027 && c && !c.ok) return `Tu sueldo base entero es ${eur(c.base)}. Todavía no tengo la tabla del convenio de 2027 para compararlo. Pregunta a tu sindicato.`;
  if (!c) return 'Solo tengo la tabla del convenio de **2026** (centros especiales de empleo de la Comunitat Valenciana). Abre una nómina de ese año y lo compruebo.' + toca;
  if (!c.ok) return `Tu sueldo base entero es ${eur(c.base)} y **no coincide con ninguna categoría de la tabla de 2026**.` + (r.mes < 9 ? '\n\nHasta agosto es normal: la tabla nueva se publicó el 21 de agosto y la diferencia llega después como atrasos.' : '\n\nPuede ser otra categoría, otro convenio o una jornada más corta. Pregunta en Recursos Humanos o a tu sindicato.') + toca;
  return `**Sí, coincide con la tabla de 2026.** Tu sueldo base entero es ${eur(c.base)}, el de «${c.cat}».` + (c.tri ? `\n\nTu antigüedad (${eur(c.ant)}) son **${plural(c.tri, 'trienio', 'trienios')}** de ${eur(c.vt)}. Cada trienio son 3 años.` : '') + '\n\nEsto no comprueba los pluses, solo sueldo base y antigüedad.';
}
function cuadra(r) {
  const c = comprobar(r), m = c.filter(x => !x.ok);
  return m.length ? '**Hay algo que no me cuadra.** Míralo en «Mi nómina», en «¿Está bien hecha?», y pregunta en Recursos Humanos. También puede ser que yo no haya leído bien el PDF.' : `**Las cuentas cuadran.** He repasado ${c.length} cosas: lo que ganas, lo que te quitan, lo que cobras${c.some(x => x.k === 'ss') ? ', la Seguridad Social' : ''}${c.some(x => x.k === 'dias') ? ' y los días de ERTE' : ''}.\n\nLo que no puedo saber es si están todas tus horas y pluses. Eso compáralo con lo que tengas apuntado.`;
}
function anual(r, todas) {
  const t = todas.filter(x => x.anyo === r.anyo), s = f => r2(t.reduce((k, x) => k + f(x), 0)), m = new Set(t.map(x => x.mes)).size;
  return `De ${r.anyo} tengo **${plural(m, 'mes', 'meses')}**:\n• Has cobrado: **${eur(s(x => x.neto))}**\n• Has ganado antes de descuentos: ${eur(s(x => x.devengado))}\n• Seguridad Social: ${eur(s(x => suma(x, '/398', '9CO1')))}\n• IRPF: ${eur(s(x => suma(x, '/401')))}\n• Días de ERTE: ${s(x => dias(x, '5000'))}\n\nNo cuenta lo que te haya pagado el SEPE.`;
}
function vacas(r) {
  const v = r.ausencias.filter(x => x.c === '0099');
  return (v.length ? 'En esta nómina salen estas vacaciones:\n' + v.map(x => '• ' + (x.a === x.b ? 'El ' + fecha(x.a) : 'Del ' + fecha(x.a) + ' al ' + fecha(x.b))).join('\n') : `En ${mesDe(r)} no salen vacaciones.`) + '\n\nEn vacaciones cobras el sueldo base entero. Hasta principios de 2025 el plus de carretillero bajaba en vacaciones; desde entonces no.';
}
export const fecha = s => { const [, m, d] = s.split('-'); return +d + ' de ' + MESES[m - 1]; };
function quitan(r) {
  const x = r.conceptos.filter(y => y.t === 'menos');
  return `Te quitan **${eur(r.deducciones)}** en total:\n` + x.map(y => `• ${nombre(y)}: ${eur(y.i)}`).join('\n') + (hay(r, '1815') ? '\n\nLo de Payflow no lo pierdes: ya lo cobraste por adelantado.' : '');
}
function resumen(r) {
  const e = dias(r, '5000');
  return `Fácil, en 3 pasos:\n\n**1. Lo que ganas: ${eur(r.devengado)}.** Es tu sueldo más los pluses.${e ? ` Este mes hay ${plural(e, 'día', 'días')} de ERTE, que la empresa no paga.` : ''}\n\n**2. Lo que te quitan: ${eur(r.deducciones)}.** ${r.conceptos.filter(x => x.t === 'menos').map(nombre).join(', ') || 'Nada'}.\n\n**3. Lo que te llega al banco: ${eur(r.neto)}.**`;
}
const cuanto = r => `En ${mesDe(r)} cobras **${eur(r.neto)}**.\n\nHas ganado ${eur(r.devengado)} y te quitan ${eur(r.deducciones)}.`;
// h: la misma nómina con los sueldos de la tabla de 2026 (si es de antes de la tabla); r si ya los lleva
const conTabla = (r, h) => h !== r && h.anyo === TABLA.anyo ? `\n\nHe usado los sueldos de la tabla de 2026, no los de tu nómina de ${mesDe(r)}.` : '';
function siErte(o, d, r = o) {
  const N = diasMes(r); d = Math.min(d, N); const s = simula(r, { erte: d }), z = simula(r);
  return `Con **${plural(d, 'día', 'días')} de ERTE** en un mes de ${N} días cobrarías de la empresa unos **${eur(s.neto)}**. Sin ERTE serían unos ${eur(z.neto)}.\n\nFalta sumar lo que te pague el SEPE. No cuento horas extra ni ayudas. En «Calcular» puedes marcar los días en un calendario.\n\nOjo con el fin de semana: si en una semana trabajas 2 días o menos, sábado y domingo también cuentan como ERTE.` + conTabla(o, r);
}

function textoExtra(r) { const p = extra2027(r); return 'Se pagan a la hora normal × 1,4' + (p ? `, unos **${eur(p)}** con tu sueldo (cuenta aproximada)` : '') + '.'; }
function subida(v, todas, r = v) {
  const c = convenio(r); let t = ACUERDO.smi;
  if (c && c.ok && /^Operario/.test(c.cat)) t += /apoyo/.test(c.cat) ? '\n\nTu categoría es «' + c.cat + '». El convenio no la nombra en esta subida: pregunta si te toca.' : `\n\nA ti te toca. Tu sueldo base pasaría de ${eur(c.base)} a unos **${eur(c.base * (1 + SMI_2027 / 100))}**.`;
  else if (c && c.ok) t += `\n\nTu categoría es «${c.cat}», que no es de operario. **Esta subida no te toca**, salvo que cambie la tabla del convenio.`;
  return t + FUENTE;
}
const TEMAS = [
  ['negar', /negar|obliga|despid|despedir|baja voluntaria|denunci/, () => 'Eso es un tema legal y no te lo puedo decir seguro. Pregunta a tu sindicato o a tu delegado antes de decidir nada.'],
  ['companero', /companer|\botros? cobran?|mas que yo/, () => 'Dos personas del mismo puesto pueden cobrar distinto por:\n• La **antigüedad** (los trienios).\n• Los **pluses**: carretilla, puesto, noches…\n• Los **días de ERTE** o de baja.\n• Las **horas extra**.\n• El **IRPF**, que depende de la familia y del sueldo.\n\nComparad línea por línea en «Mi nómina».'],
  ['tarde', /(pag|cobr).*(tarde|retras)|retras.*(pag|nomina)|no me han pagado/, () => 'La ley dice que la nómina se paga puntualmente, en la fecha acordada o la de costumbre. Si se retrasa, pregunta en Recursos Humanos y, si no lo arreglan, a tu sindicato.'],
  ['mal', /pagado mal|esta mal|me falta|faltan? (horas|dinero|un plus)|reclam/, r => cuadra(r) + '\n\n**Si crees que falta algo:**\n1. Apunta qué días y horas son.\n2. Díselo a Recursos Humanos por escrito.\n3. Si no te contestan, ve a tu sindicato. No lo dejes: para reclamar dinero suele haber un año.'],
  ['mayor', /(que|cual|cosa).*(mas dinero|mas me (da|suma)|mas gano)/, r => { const x = r.conceptos.filter(y => y.t === 'mas').sort((a, b) => b.i - a.i)[0]; return `Lo que más dinero te da es **${nombre(x).toLowerCase()}**: ${eur(x.i)}.`; }],
  ['nomina', /que es (una|la) nomina/, r => 'La nómina es el papel que explica cuánto te paga la empresa y por qué. Tiene tres partes: lo que **ganas**, lo que te **quitan** y lo que te **llega al banco**.\n\n' + resumen(r)],
  ['resumen', /explic\w* (la|mi|esta) nomina|resum|no entiendo (la|mi|esta|nada)|como a un nino/, resumen],
  ['derecho', /(cuant|dias).*vacaciones.*(corresponde|tengo|tocan|derecho|al ano)/, () => 'En los centros especiales de empleo, el convenio da **un mes** de vacaciones al año, mejor en verano, y **6 días laborables** más repartidos en el año (artículo 116). Además hay **3 días de asuntos propios** (artículo 117).'],
  ['conserva', /(antiguedad|trienio|vacacion).*\berte\b|\berte\b.*(antiguedad|trienio|vacacion)/, () => ACUERDO.resto + '\n\n• **Años**: los días de ERTE cuentan para el siguiente trienio.\n• **Dinero, desde 2027**: ' + ACUERDO.antig + '\n• **Vacaciones y asuntos propios**: te tocan los mismos días.' + FUENTE + ' El comunicado dice «se conserva la antigüedad», sin dar más detalles: compruébalo en tu nómina de enero.'],
  ['gva', /\bgva\b|generalitat|ayuda.*(erte|conselleria)/, () => ACUERDO.gva + FUENTE],
  ['finde', /fin(es)? de semana|\bfinde|(sabado|domingo).*erte|erte.*(sabado|domingo)/, () => ACUERDO.finde + '\n\nEjemplo: con 2 días de ERTE en la semana cuentan 2. Con 3 días cuentan 5, porque se suman sábado y domingo.' + FUENTE],
  ['propios', /asuntos propios/, () => ACUERDO.propios + ' ' + ACUERDO.resto + FUENTE],
  ['smi', /(\bsmi\b|salario minimo|sueldo|operari).*(sub|2027|5,3)|(sub|5,3).*(\bsmi\b|salario minimo|sueldo|operari)/, subida],
  ['85', /\b(85|90|75) ?(%|por ciento)|complement.*(erte|2027)|erte.*(complement|2027|garantiz)/, r => ACUERDO.complemento + (suma(r, '1431') ? `\n\nEn ${mesDe(r)} el complemento que cobraste fue de ${eur(suma(r, '1431'))}.` : '') + '\n\nEl comunicado no explica cómo se hace la cuenta. Pregúntalo a tu delegado o en Recursos Humanos.' + FUENTE],
  ['2027', /^(?!.*horas? extra).*2027|ano que viene|proximo ano|\bacuerdo\b|comunicado/, (r, todas, h = r) => '**Lo que cambia en 2027**\n\n**ERTE.** ' + ACUERDO.complemento + '\n\n**Fines de semana.** ' + ACUERDO.finde + '\n\n**Sueldo.** ' + ACUERDO.smi + '\n\n**Asuntos propios.** ' + ACUERDO.propios + '\n\n**Antigüedad.** ' + ACUERDO.antig + '\n\n**Tranquilidad.** ' + ACUERDO.resto + '\n\n**Horas extra.** ' + textoExtra(h) + FUENTE + ' Lo de las horas extra no viene en él.'],
  ['hola', /^(hola|buenas|buenos dias|hey|ey)\b.{0,12}$/, () => '¡Hola! Pregúntame lo que quieras de tu nómina. Por ejemplo: «¿por qué he cobrado menos?» o «¿qué es el IRPF?».'],
  ['gracias', /^(muchas )?gracias\b|^(ok|vale|perfecto|genial)\W*$/, () => '¡De nada! Si te queda alguna duda, aquí estoy.'],
  ['sepe', /\bsepe\b|\bparo\b/, () => 'Los días de ERTE los paga el **SEPE** en tu banco, aparte de la nómina. Suele llegar el mes siguiente.\n\nPor eso, para saber lo que has cobrado de verdad en un mes, suma la nómina y lo del SEPE.\n\nPara ver tus pagos entra en la web del SEPE o pregunta en tu oficina.'],
  ['base', /\bbase\b.*(cotiz|conting|mas alta|no coincide|error)|contingencias|\bbase de cotiz/, ss],
  ['empresa', /empresari|bonific|paga la empresa|cuesta.*empresa|parte de la empresa/, r => 'La columna «Empresario/a» es lo que paga la empresa por ti a la Seguridad Social. **A ti no te lo quitan.**' + (r.bonif ? `\n\nLa «bonificación» (${eur(r.bonif)}) es una ayuda que recibe la empresa para pagar esa parte. Es lo normal en un centro especial de empleo.` : '')],
  ['convenio', /convenio|categoria.*(bien|correct)|sueldo.*correct|cobro lo que (me )?toca|trienio|tabla salarial/, conv],
  ['cuadra', /(esta|estan|va) bien|cuadra|error|equivoc|correct|comprueb|mal hech/, cuadra],
  ['extra', /horas? extra|extraordinari|plus complementario|complementario|horas de mas/, extra],
  ['paga', /pagas?\b.*(extra|junio|diciembre|navidad|verano)|\bextras?\b.*pagas?|prorrat|paga doble/, paga],
  ['compara', /(cobr|gan|me ha[n]? pag|me ha venido|nomina|menos|mas).*(menos|mas\b|baja|poco|diferen)|por ?que.*(menos|mas|baja|poco)|que ha cambiado|compar|mes (pasado|anterior)/, porque],
  ['atrasos', /atraso/, atrasos],
  ['anual', /(todo|total|este|del|en el) ano\b|anual|al ano\b/, anual],
  ['erte', /\berte\b|\bere\b|0,\d\d|coeficiente|dias pagad/, erte],
  ['irpf', /irpf|hacienda|renta\b|impuesto|pagadores|declaracion/, irpf],
  ['ss', /seguridad social|cotiz|\b398\b|sanidad|jubilacion/, ss],
  ['vacas', /vacacion/, vacas],
  ['quitan', /quit|descuent|deduc|desc[uo]nt|restan/, quitan],
  ['ganado', /que he (ganado|cobrado)|de que se compone|devengad|bruto/, r => `Has ganado **${eur(r.devengado)}** antes de descuentos (en la nómina, «devengado»):\n${lista(r)}`],
  ['cuanto', /cuanto.*(cobr|gan)|neto|liquido|en el banco|en mano/, cuanto],
];
const ALIAS = { '1000': /sueldo base|salario base/, '1001': /antiguedad/, '1299': /complemento.*puesto|compl\w* puesto/, '1311': /carretill/, '1280': /transporte/, '1244': /categoria superior/, '1256': /noctur|noche/,
  '1224': /festivo/, '1365': /desplazamiento/, '1292': /ayuda|familia|comedor|libros/, '1353': /premio/, '1360': /salario minimo|\bsmi\b/, '1316': /especie/, '1431': /complemento.*(prestacion|erte)/, 'PC10': /\bit\b|baja (medica|por enfermedad)|estar? de baja/,
  '1815': /payflow|anticipo|adelant/, '/GMB': /embargo|retencion.*transferencia|retencion judicial/, '1804': /ausencia|no remunerada/, '/3P3': /pago directo|paternidad|maternidad|nacimiento/ };

function concepto(c, r) {
  const k = CON[c], x = r.conceptos.filter(y => y.c === c), t = r2(x.reduce((s, y) => s + y.i, 0));
  let s = `**${k.n}.** ${k.q}`;
  s += x.length ? `\n\nEn ${mesDe(r)}: **${eur(t)}**.` : `\n\nEn ${mesDe(r)} no te sale.`;
  if (x.length && k.e === 1 && dias(r, '5000')) s += ' Ha bajado porque hubo ERTE' + (x[0].v ? ` (entero serían ${eur(x[0].v)}).` : '.');
  if (x.length && k.e === 0 && x[0].v && x[0].u && c !== '1291' && ['1256', '1257', '1258', '1224', '1228'].includes(c)) s += ` Son ${String(x[0].u).replace('.', ',')} × ${eur(x[0].v)}.`;
  return s;
}

// Devuelve {t, k} si la app sabe contestar sola; null si no.
export function responde(preg, r, todas, h = r) {
  const q = norma(preg).replace(/[¿?¡!]/g, ' ').replace(/\s+/g, ' ').trim();
  const d = q.match(/(\d{1,2})\s*dias?.*\berte\b|\berte\b.*?(\d{1,2})\s*dias?/);
  if (d && /\bsi\b|cobrari|cuanto|que pasa/.test(q)) return { k: 'simula', t: siErte(r, +(d[1] || d[2]), h) };
  for (const [k, re, f] of TEMAS) if (!/horas? extra/.test(q) && ['companero', 'tarde', 'mal', 'mayor', 'nomina', 'negar', 'resumen', 'derecho', 'conserva', 'gva', 'finde', 'propios', 'smi', '85', '2027'].includes(k) && re.test(q)) return { k, t: f(r, todas, h) };
  const al = Object.entries(ALIAS).find(([, re]) => re.test(q)), pide = /que es|que son|que significa|explica|para que|porque sale|por que sale/.test(q);
  if (al && (pide || !/menos|convenio|trienio/.test(q)) && !/vacacion/.test(q)) return { k: al[0], t: concepto(al[0], r) };
  for (const [k, re, f] of TEMAS) if (re.test(q)) return { k, t: f(r, todas, h) };
  return null;
}

// Lo que se le pasa a la IA del móvil: los datos y las cuentas ya hechas. Sin datos personales.
export function contexto(r, todas) {
  const a = anterior(r, todas), p = [];
  p.push(`Nómina de ${mesDe(r)}. Cobra (neto): ${eur(r.neto)}. Ganado antes de descuentos: ${eur(r.devengado)}. Descuentos: ${eur(r.deducciones)}.`);
  p.push('Conceptos:\n' + r.conceptos.map(x => `- ${x.t === 'menos' ? 'Quitan' : x.t === 'info' ? 'Informativo' : 'Ganas'} ${nombre(x)}: ${eur(x.i)}. ${(CON[x.c] || {}).q || ''}`).join('\n'));
  p.push([erte(r), paga(r), irpf(r), a ? porque(r, todas) : '', 'Acuerdo del ERTE para 2027: ' + Object.values(ACUERDO).join(' ')].join('\n').replace(/\*\*/g, ''));
  return p.join('\n').slice(0, 3400);
}
export const REGLAS_IA = 'Eres el ayudante de la app «Mi nómina fácil». Explicas nóminas de España a un trabajador que no sabe de números. Responde en español, en 2 o 3 frases cortas y sencillas, sin tecnicismos. Usa SOLO los datos de abajo. No hagas cuentas ni inventes cifras, leyes o plazos. Si la respuesta no está en los datos, di: «Eso no lo sé seguro. Pregúntalo en Recursos Humanos o a tu sindicato».';
// Cifras en euros que dice la IA y no están en los datos
export function cifrasRaras(txt, ctx) {
  const f = s => (s.match(/\d[\d.]*(?:,\d+)?(?=\s*(?:€|euros?))/g) || []).map(x => parseFloat(x.replace(/\./g, '').replace(',', '.')));
  const ok = f(ctx); return [...new Set(f(txt).filter(x => !ok.some(y => Math.abs(x - y) < .5)))];
}

// Nómina inventada para probar la app
export const EJEMPLO = (() => {
  const N = 31, e = 5, k = (N - e) / N, c = (c, n, v, u = .84) => ({ c, n, t: 'mas', u, v, i: r2(v * k) });
  const con = [c('1000', 'Salario Base', 1257.68), c('1001', 'Antigüedad', 49.74), { c: '1411', n: 'P.E. Diciembre Prorrat.', t: 'mas', u: null, v: null, i: r2((1257.68 + 49.74) / 6 * k) },
    c('1280', 'Plus de Transporte', 91.77), c('1311', 'Plus Carretillero', 100), { c: '1291', n: 'Plus Complementario', t: 'mas', u: .84, v: 43, i: 43 }];
  const dev = r2(con.reduce((s, x) => s + x.i, 0)), q = r2(dev * .065);
  con.push({ c: '/398', n: 'Acum.TR.cotiz.Seg.Soc.', t: 'menos', u: null, v: 6.5, i: q });
  return { id: 'ejemplo', ejemplo: true, desde: 1, hasta: 31, mes: 10, anyo: 2026, conceptos: con, ausencias: [{ c: '5000', n: 'ERE/ERTE (DÍAS)', a: '2026-10-05', b: '2026-10-09' }],
    base: 1720, bonif: 562.44, devengado: dev, deducciones: q, neto: r2(dev - q), netoImpreso: true };
})();
