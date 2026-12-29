// Calendario del mes para calcular lo que se cobrará: qué días son ERTE y cuánto sale.
import { r2, TIPOS } from './lector.js?v=11';
import { simula, extra2027, convenio, SMI_2027, PRECIO_HORA, TABLA } from './saber.js?v=11';

// Paradas publicadas. Un mes por entrada: total = para todo; veh = solo Vehículos y auxiliares; ind = jornada industrial, que en esta empresa es ERTE para todos (dicho por un trabajador).
// Enero de 2027: UGT-Ford Informa del 16/12/2026 (acta del ERTE).
export const PARADAS = {
  '2027-01': { total: [7, 8, 18], veh: [11, 12, 13, 14, 15, 19, 25], ind: [4, 5], fuente: 'UGT-Ford Informa, 16/12/2026' },
};
// Festivos de toda la Comunitat Valenciana. Los locales y los de empresa los marca cada uno.
const FIJOS = ['01-01', '01-06', '05-01', '10-09', '10-12', '11-01', '12-06', '12-08', '12-25'];
const pascua = y => { const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b / 4 | 0) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c / 4 | 0) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, q = h + l - 7 * m + 114; return f8(y, q / 31 | 0, q % 31 + 1); };
const memoF = {}, festivos = y => memoF[y] ||= [...FIJOS, '03-19', mas(pascua(+y), -2).slice(5), mas(pascua(+y), 1).slice(5)];   // San José, Viernes Santo y Lunes de Pascua

export const TIPO = { T: ['Trabajo', 'Trab.'], E: ['ERTE', 'ERTE'], F: ['Festivo', 'Fest.'], V: ['Vacaciones', 'Vac.'], B: ['Baja médica', 'Baja'], A: ['Accidente laboral', 'Accid.'], L: ['Descanso pagado', 'Pagado'] };
export const f8 = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
const mas = (f, k) => new Date(Date.parse(f + 'T00:00Z') + k * 864e5).toISOString().slice(0, 10);
export const sem = f => (new Date(f + 'T00:00Z').getUTCDay() + 6) % 7;      // 0 = lunes
export const nDias = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();

// Lo que hay un día sin que nadie toque nada. sec: 'v' Vehículos, 'm' Motores, '' lo marca uno mismo
export function base(f, sec) {
  const p = PARADAS[f.slice(0, 7)], d = +f.slice(8);
  if (festivos(f.slice(0, 4)).includes(f.slice(5))) return 'F';
  if (sem(f) > 4) return 'L';
  if (p && sec && (p.total.includes(d) || (sec === 'v' && p.veh.includes(d)))) return 'E';
  if (p && sec && p.ind.includes(d)) return 'E';
  return 'T';
}
// Cómo queda un día. auto = la app lo cuenta como ERTE por las reglas, no porque esté marcado
export function dia(f, sec, marcas) {
  const de = g => marcas[g] || base(g, sec);
  if (marcas[f]) return { t: marcas[f] };
  const t = de(f), s = sem(f);
  // Fin de semana en medio de una baja: también es baja
  if (s > 4) { const v = marcas[mas(f, 4 - s)], l = marcas[mas(f, 7 - s)]; if ((v === 'B' || v === 'A') && v === l) return { t: v, auto: 1 }; }
  if (s > 4) {
    // Acuerdo de 2027: si en la semana se trabajan 2 días o menos, el fin de semana cuenta como ERTE
    const w = [0, 1, 2, 3, 4].map(k => de(mas(f, k - s))), n = w.filter(x => 'TVBA'.includes(x)).length;
    if (f >= '2027-01-01' && w.includes('E') && n <= 2) return { t: 'E', auto: 1 };
  } else if (t === 'F' && s > 0 && s < 4 && de(mas(f, -1)) === 'E' && de(mas(f, 1)) === 'E') return { t: 'E', auto: 1 };   // festivo en medio del ERTE: así vino en nóminas anteriores
  return { t };
}
export function mes(y, m, sec, marcas, horas) {
  const l = []; for (let d = 1; d <= nDias(y, m); d++) { const f = f8(y, m, d); l.push({ f, d, h: horas[f] || 0, ...dia(f, sec, marcas) }); }
  return l;
}
export const precioHora = (r, y) => y >= 2027 ? extra2027(sube(r, y)) || PRECIO_HORA : PRECIO_HORA;
// Subida de 2027 para las categorías de operario
export const leSube = (r, y) => { const c = convenio(r); return y >= 2027 && r.anyo === 2026 && !!c && c.ok && /^Operario/.test(c.cat) && !/apoyo/.test(c.cat); };
function sube(r, y) { return leSube(r, y) ? { ...r, conceptos: r.conceptos.map(x => x.c === '1000' ? { ...x, v: r2(x.v * (1 + SMI_2027 / 100)) } : x) } : r; }

// Puesto y antigüedad, como en «Mi Convenio». El trienio se cobra desde el mes en que se cumple (artículo 28).
// perfil: { cat: puesto de la tabla, ent: 'aaaa-mm' de entrada, maq: carretilla, otros: [{ n, v }] pluses fijos }. Lo que falta sale de la nómina
// Pluses de un mes entero (unidad 1); con ERTE bajan en proporción. Comprobado en nóminas: transporte y elevadora. Remolcadora: dicho por la plantilla.
export const TRANSPORTE = 91.77, MAQ = { o: ['Operario', 0], e: ['Elevadora', 100], r: ['Remolcadora', 80], c: ['Calidad'], j: ['Jefe de equipo'], x: ['Otro cargo'] };   // sin cantidad: el plus lo pone cada uno (perfil.pcargo)
export const cargo = (k, p) => (k === 'x' && p.cargo) || MAQ[k][0], plusCargo = (k, p) => MAQ[k][1] ?? ((p.pcargo || {})[k] || 0);
export const trienios = (ent, y, m) => { const [a, b] = ent.split('-').map(Number); return Math.max(0, Math.floor(((y - a) * 12 + m - b) / 36)); };
export const valor = (r, c) => Math.max(0, ...r.conceptos.filter(x => x.c === c && x.v).map(x => x.v));
export const maqDe = (r, p) => p.maq || (r && valor(r, '1311') ? (valor(r, '1311') === MAQ.r[1] ? 'r' : 'e') : 'o');
export const otrosDe = (r, p) => p.otros || (r && valor(r, '1299') ? [{ n: 'Plus de puesto', v: valor(r, '1299') }] : []);
// Nómina de un año anterior a la tabla: sus importes no se usan nunca para calcular
export const vieja = r => !!r && !r.ejemplo && r.anyo < TABLA.anyo;
// r: nómina reciente o null. antigua: si solo hay una antigua, de ella solo sale cuántos trienios había, nunca un importe
export function conPuesto(r, p, y, m, antigua) {
  const t = TABLA.f[p.cat], hay = r && !(r.ejemplo && t) ? r : null;
  if (!hay && !t) return null;
  if (!t && !p.ent && !p.maq && !p.otros) return r;
  const c = hay && convenio(hay), fila = t || (c && c.ok ? Object.entries(TABLA.f).find(([k]) => c.cat.startsWith(k))?.[1] : null), v = (c, n, v) => ({ c, n, t: 'mas', u: 1, v, i: v, fijo: 1 });
  let q = hay ? [...hay.conceptos] : []; const pon = (c, n, x) => { q = q.filter(y => y.c !== c); if (x) q.push(v(c, n, x)); };
  if (t) pon('1000', 'Sueldo base', t[0]);
  if (p.ent && fila) pon('1001', 'Antigüedad', r2(trienios(p.ent, y, m) * fila[1]));
  else if (!hay && antigua) pon('1001', 'Antigüedad', r2(Math.round(valor(antigua, '1001') / t[1]) * t[1]));   // los mismos trienios, a precio de la tabla
  if (!hay) pon('1280', 'Transporte', TRANSPORTE);
  if (p.maq) pon('1311', 'Plus de ' + cargo(p.maq, p).toLowerCase(), plusCargo(p.maq, p));
  if (p.otros) { q = q.filter(x => x.c !== '1299'); p.otros.forEach((o, i) => q.push(v(/puesto/i.test(o.n) && !q.some(x => x.c === '1299') ? '1299' : 'OT' + i, o.n, o.v))); }
  return { ...(hay || { id: 'puesto', desde: 1, hasta: 31, mes: 12, ausencias: [] }), anyo: t ? TABLA.anyo : hay.anyo, conceptos: q };
}
export function cobrare(r, y, m, { sec = '', marcas = {}, horas = {}, precio, otros = 0 }) {
  const l = mes(y, m, sec, marcas, horas), q = sube(r, y), n = t => l.filter(x => x.t === t).length, erte = n('E'),
    // Accidente: el primer día lo paga entero la empresa
    antes = dia(mas(l[0].f, -1), sec, marcas).t, acc = l.filter((x, i) => x.t === 'A' && (i ? l[i - 1].t : antes) === 'A').length, baja = n('B') + acc, h = l.reduce((s, x) => s + x.h, 0);
  const o = { horas: h, precio: precio ?? precioHora(r, y), otros, ss: TIPOS[y] || TIPOS[2027], anyo: y }, N = nDias(y, m);
  const s = simula(q, { ...o, erte, baja }, N), z = simula(q, { ...o, baja }, N);
  return { ...s, l, erte, h, precioHora: o.precio, trab: n('T'), diasBaja: n('B') + n('A'), finPag: l.filter(x => sem(x.f) > 4 && x.t !== 'E' && x.t !== 'B' && x.t !== 'A').length, finTot: l.filter(x => sem(x.f) > 4).length, sinErte: z.neto, pierde: r2(z.bruto - s.bruto), pSS: o.ss, otros, sube: leSube(r, y) };
}
