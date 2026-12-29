// Calendario del mes para calcular lo que se cobrará: qué días son ERTE y cuánto sale.
import { r2, TIPOS } from './lector.js?v=1';
import { simula, extra2027, convenio, SMI_2027, PRECIO_HORA, TABLA } from './saber.js?v=1';

// Paradas publicadas. Un mes por entrada: total = para todo; veh = solo Vehículos y auxiliares; ind = jornada industrial, que en esta empresa es ERTE para todos (dicho por un trabajador).
// Enero de 2027: UGT-Ford Informa del 16/12/2026 (acta del ERTE).
export const PARADAS = {
  '2027-01': { total: [7, 8, 18], veh: [11, 12, 13, 14, 15, 19, 25], ind: [4, 5], fuente: 'UGT-Ford Informa, 16/12/2026' },
};
// Festivos de toda la Comunitat Valenciana. Los locales y los de empresa los marca cada uno.
const FIJOS = ['01-01', '01-06', '05-01', '10-09', '10-12', '11-01', '12-06', '12-08', '12-25'];
export const FESTIVOS = { 2027: ['03-19', '03-26', '03-29', ...FIJOS] };

export const TIPO = { T: ['Trabajo', 'Trab.'], E: ['ERTE', 'ERTE'], F: ['Festivo', 'Fest.'], V: ['Vacaciones', 'Vac.'], L: ['Libre', 'Libre'] };
export const f8 = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
const mas = (f, k) => new Date(Date.parse(f + 'T00:00Z') + k * 864e5).toISOString().slice(0, 10);
export const sem = f => (new Date(f + 'T00:00Z').getUTCDay() + 6) % 7;      // 0 = lunes
export const nDias = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();

// Lo que hay un día sin que nadie toque nada. sec: 'v' Vehículos, 'm' Motores, '' lo marca uno mismo
export function base(f, sec) {
  const p = PARADAS[f.slice(0, 7)], d = +f.slice(8);
  if ((FESTIVOS[f.slice(0, 4)] || FIJOS).includes(f.slice(5))) return 'F';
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
  if (s > 4) {
    // Acuerdo de 2027: si en la semana se trabajan 2 días o menos, el fin de semana cuenta como ERTE
    const w = [0, 1, 2, 3, 4].map(k => de(mas(f, k - s))), n = w.filter(x => x === 'T' || x === 'V').length;
    if (f >= '2027-01-01' && w.includes('E') && n <= 2) return { t: 'E', auto: 1 };
  } else if (t === 'F' && s > 0 && s < 4 && de(mas(f, -1)) === 'E' && de(mas(f, 1)) === 'E') return { t: 'E', auto: 1 };   // festivo en medio del ERTE: así vino en nóminas anteriores
  return { t };
}
export function mes(y, m, sec, marcas, horas) {
  const l = []; for (let d = 1; d <= nDias(y, m); d++) { const f = f8(y, m, d); l.push({ f, d, h: horas[f] || 0, ...dia(f, sec, marcas) }); }
  return l;
}
export const precioHora = (r, y) => y >= 2027 && r.anyo < 2027 ? extra2027(sube(r, y)) || PRECIO_HORA : PRECIO_HORA;
// Subida de 2027 para las categorías de operario
export const leSube = (r, y) => { const c = convenio(r); return y >= 2027 && r.anyo === 2026 && !!c && c.ok && /^Operario/.test(c.cat) && !/apoyo/.test(c.cat); };
function sube(r, y) { return leSube(r, y) ? { ...r, conceptos: r.conceptos.map(x => x.c === '1000' ? { ...x, v: r2(x.v * (1 + SMI_2027 / 100)) } : x) } : r; }

// Puesto y antigüedad, como en «Mi Convenio». El trienio se cobra desde el mes en que se cumple (artículo 28).
// perfil: { cat: puesto de la tabla, ent: 'aaaa-mm' de entrada en la empresa, plus: pluses fijos al mes si no hay nómina }
export const trienios = (ent, y, m) => { const [a, b] = ent.split('-').map(Number); return Math.max(0, Math.floor(((y - a) * 12 + m - b) / 36)); };
export function conPuesto(r, perfil, y, m) {
  const hay = r && !r.ejemplo ? r : null, p = perfil || {}, t = TABLA.f[p.cat], c = hay && convenio(hay);
  if (!t && !p.ent) return r;
  const fila = t || (c && c.ok && Object.entries(TABLA.f).find(([k]) => c.cat.startsWith(k))?.[1]); if (!fila) return r;
  const q = (hay ? hay.conceptos : []).filter(x => x.c !== '1000' && !(x.c === '1001' && p.ent)), v = (c, v) => ({ c, n: '', t: 'mas', u: 1, v, i: v });
  q.push(v('1000', fila[0])); if (p.ent) q.push(v('1001', r2(trienios(p.ent, y, m) * fila[1]))); if (!hay && p.plus) q.push(v('1280', p.plus));
  return { ...(hay || { id: 'puesto', desde: 1, hasta: 31, mes: 12, ausencias: [] }), anyo: TABLA.anyo, conceptos: q };
}
export function cobrare(r, y, m, { sec = '', marcas = {}, horas = {}, precio, otros = 0 }) {
  const l = mes(y, m, sec, marcas, horas), q = sube(r, y), n = t => l.filter(x => x.t === t).length, erte = n('E'), h = l.reduce((s, x) => s + x.h, 0);
  const o = { horas: h, precio: precio ?? precioHora(r, y), otros, ss: TIPOS[y] || TIPOS[2027] }, N = nDias(y, m);
  const s = simula(q, { ...o, erte }, N), z = simula(q, o, N);
  return { ...s, l, erte, h, precioHora: o.precio, trab: n('T'), sinErte: z.neto, pierde: r2(z.bruto - s.bruto), pSS: o.ss, otros, sube: leSube(r, y) };
}
