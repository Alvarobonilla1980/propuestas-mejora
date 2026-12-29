// Lee un «Recibo de salarios» en PDF dentro del móvil y comprueba las cuentas.
// Misma lógica que skills/nominas-explicadas/scripts/leer_nomina.py. No guarda nombre, NIF ni nº de afiliación.
export const MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
const DEDUCCION = ['/398', '/401', '9CO1', '1815', '/GMB', '1705'];
const INFORMATIVO = ['/3P3', '1316'];                                  // no suman en lo ganado
const NO_COTIZA = ['9AT1', '9AT2', '1431', 'PC10', 'PA20', '/3P3', '/561'];
export const PROPORCIONAL = ['1000', '1001', '1299', '1280', '1311', '1360'];   // bajan con los días de ERTE
export const TIPOS = { 2020: 6.35, 2021: 6.35, 2022: 6.35, 2023: 6.45, 2024: 6.47, 2025: 6.48, 2026: 6.50, 2027: 6.52 };
export const r2 = x => Math.round((x + Number.EPSILON) * 100) / 100;
const NUM = '-?(?:\\d{1,3}(?:\\.\\d{3})+|\\d+)(?:,\\d+)?';
const n = s => parseFloat(s.replace(/\./g, '').replace(',', '.'));
const nums = s => (s.match(new RegExp(NUM, 'g')) || []).map(n);
const cerca = (a, b, m = .03) => Math.abs(a - b) < m;

// Junta los trozos de texto del PDF en líneas, con huecos grandes entre columnas
export function lineas(items) {
  const t = items.filter(i => i.str && i.str.trim()).map(i => ({ s: i.str.trim(), x: i.transform[4], y: i.transform[5], w: i.width }));
  t.sort((a, b) => b.y - a.y || a.x - b.x);
  const filas = [];
  for (const i of t) { const f = filas.at(-1); if (f && Math.abs(f.y - i.y) < 3) f.i.push(i); else filas.push({ y: i.y, i: [i] }); }
  return filas.map(f => {
    f.i.sort((a, b) => a.x - b.x); let l = '', fin = null;
    for (const i of f.i) { l += (fin == null ? '' : i.x - fin > 6 ? '    ' : i.x - fin > .6 ? ' ' : '') + i.s; fin = i.x + i.w; }
    return l;
  }).join('\n');
}

export function recibos(texto) {
  return texto.split(/(?=RECIBO DE SALARIOS)/).filter(t => t.startsWith('RECIBO DE SALARIOS')).map(recibo)
    .filter(r => r.mes && r.conceptos.length && r.devengado != null);
}

function recibo(t) {
  const r = { conceptos: [], ausencias: [] };
  const d = t.match(/DEL\s+(\d+)\s+AL\s+(\d+)/), m = t.match(new RegExp('\\b(' + MESES.join('|').toUpperCase() + ')\\b\\s*(\\d{4})?'));
  // en septiembre el año cae en otra línea; nunca coger el de la antigüedad (va con guiones)
  const a = m && (m[2] || (t.match(/(?<![-\d.])20[12]\d(?![-\d.])/) || [])[0]);
  if (d && a) Object.assign(r, { desde: +d[1], hasta: +d[2], mes: MESES.indexOf(m[1].toLowerCase()) + 1, anyo: +a });
  const reC = new RegExp('^\\s*([/0-9A-Z]{4})\\s{2,}([A-Za-zÁÉÍÓÚÑ].*?)\\s{2,}(' + NUM + '(?:\\s+' + NUM + ')*)\\s*$');
  for (const l of t.split('\n')) {
    let c;
    if ((c = l.match(reC)) && /^(\d{4}|\/|9|P)/.test(c[1])) {
      const v = nums(c[3]);
      r.conceptos.push({ c: c[1], n: c[2], t: DEDUCCION.includes(c[1]) ? 'menos' : INFORMATIVO.includes(c[1]) ? 'info' : 'mas',
        i: v.at(-1), u: v.length > 1 ? v[0] : null, v: v.length > 2 ? v[1] : null });
    } else if ((c = l.match(/^\s*(\d{4}) - (.+?) - (\d\d)\.(\d\d)\.(\d{4}) - (\d\d)\.(\d\d)\.(\d{4})/)))
      r.ausencias.push({ c: c[1], n: c[2], a: c[5] + '-' + c[4] + '-' + c[3], b: c[8] + '-' + c[7] + '-' + c[6] });
    else if ((c = l.match(/^\s*CONTING\. COMUNES\s+\d+\s+(.*)$/))) r.base = nums(c[1])[0];
    else if ((c = l.match(/^\s*BONIF\.\/ REDUCCIÓN\s+(.+)$/))) r.bonif = nums(c[1])[0];
  }
  const p = t.search(/TOTAL DEDUCCIONES/), v = p < 0 ? [] : nums((t.slice(p).split('\n').slice(1).find(l => l.trim()) || ''));
  if (v.length > 1) {
    r.devengado = v.at(-2); r.deducciones = v.at(-1); r.neto = r2(r.devengado - r.deducciones);
    r.netoImpreso = nums(t.slice(p).split('\n').slice(2).join(' ')).some(x => cerca(x, r.neto, .015));
    r.id = r.anyo + '-' + String(r.mes).padStart(2, '0') + '-' + String(r.desde).padStart(2, '0');
  }
  return r;
}

export const diasMes = r => new Date(r.anyo, r.mes, 0).getDate();
export function dias(r, cod) {
  const D = s => Date.parse(s + 'T00:00Z') / 864e5, f = k => r.anyo + '-' + String(r.mes).padStart(2, '0') + '-' + String(k).padStart(2, '0');
  const ini = D(f(r.desde)), fin = D(f(r.hasta)), s = new Set();
  for (const x of r.ausencias) if (x.c === cod) for (let k = Math.max(ini, D(x.a)); k <= Math.min(fin, D(x.b)); k++) s.add(k);
  return s.size;
}
export const suma = (r, ...cods) => r2(r.conceptos.filter(x => cods.includes(x.c)).reduce((s, x) => s + x.i, 0));
export const hay = (r, ...cods) => r.conceptos.some(x => cods.includes(x.c));
export const cotiza = r => r2(r.conceptos.filter(x => x.t !== 'menos' && !NO_COTIZA.includes(x.c)).reduce((s, x) => s + x.i, 0));
export const conBaja = r => r.ausencias.some(x => x.c !== '5000' && x.c !== '0099');

// [{ok, t}]: comprobaciones para enseñar
export function comprobar(r) {
  const mas = r2(r.conceptos.filter(x => x.t === 'mas').reduce((s, x) => s + x.i, 0)), menos = r2(r.conceptos.filter(x => x.t === 'menos').reduce((s, x) => s + x.i, 0)), o = [];
  o.push({ k: 'mas', ok: cerca(mas, r.devengado), calc: mas, sale: r.devengado });
  o.push({ k: 'menos', ok: cerca(menos, r.deducciones), calc: menos, sale: r.deducciones });
  o.push({ k: 'neto', ok: r.netoImpreso, calc: r.neto, sale: r.neto });
  const ss = suma(r, '/398'), tp = TIPOS[r.anyo];
  if (ss && tp && !conBaja(r)) o.push({ k: 'ss', ok: cerca(cotiza(r) * tp / 100, ss, .06), calc: r2(cotiza(r) * tp / 100), sale: ss });
  const sb = r.conceptos.find(x => x.c === '1000' && x.v);
  if (sb && !conBaja(r) && r.desde === 1 && r.hasta === diasMes(r)) {
    const N = diasMes(r), p = Math.round(sb.i / sb.v * N), e = dias(r, '5000');
    o.push({ k: 'dias', ok: p === N - e, calc: N - e, sale: p });
  }
  return o;
}

let pdfjs = null;
export async function prepara() { if (!pdfjs) { const p = await import('./pdf.js'); p.GlobalWorkerOptions.workerSrc = new URL('./pdf.worker.js', import.meta.url).href; pdfjs = p; } }
export async function leerPdf(datos) {
  await prepara();
  const doc = await pdfjs.getDocument({ data: datos, isEvalSupported: false }).promise;
  let t = '';
  t = (await Promise.all(Array.from({ length: doc.numPages }, async (_, i) => lineas((await (await doc.getPage(i + 1)).getTextContent()).items)))).join('\n') + '\n';
  doc.destroy?.();
  return { texto: t, recibos: recibos(t) };
}
