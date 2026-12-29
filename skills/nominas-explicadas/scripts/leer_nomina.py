#!/usr/bin/env python3
"""Lee recibos de salarios en PDF (formato «RECIBO DE SALARIOS» de SAP) y comprueba las cuentas.

Uso:  python3 leer_nomina.py nomina.pdf [...]        resumen y comprobaciones
      python3 leer_nomina.py --json nomina.pdf       los datos en JSON
Necesita pdftotext (poppler-utils). No saca nombre, NIF, afiliación ni nº de empleado.
"""
import calendar, json, re, subprocess, sys
from datetime import date

MESES = {m: i + 1 for i, m in enumerate(
    'ENERO FEBRERO MARZO ABRIL MAYO JUNIO JULIO AGOSTO SEPTIEMBRE OCTUBRE NOVIEMBRE DICIEMBRE'.split())}
MESES['SETIEMBRE'] = 9
DEDUCCION = {'/398', '/401', '9CO1', '1815', '/GMB', '1705'}
INFORMATIVO = {'/3P3', '1316'}          # no suman en el devengado
PROPORCIONAL = {'1000', '1001'}         # sirven para sacar los días pagados
# % del trabajador: comunes + MEI, y desempleo + formación
TIPOS = {2020: 6.35, 2021: 6.35, 2022: 6.35, 2023: 6.45, 2024: 6.47, 2025: 6.48, 2026: 6.50, 2027: 6.52}
NUM = r'-?\d{1,3}(?:\.\d{3})*(?:,\d+)?|-?\d+(?:,\d+)?'


def n(s):
    return float(s.replace('.', '').replace(',', '.'))


def leer(pdf):
    txt = subprocess.run(['pdftotext', '-layout', pdf, '-'], capture_output=True, text=True).stdout
    # un PDF puede llevar varios recibos (p. ej. si cambia el puesto a mitad de mes)
    trozos = re.split(r'(?=RECIBO DE SALARIOS)', txt)[1:]
    return [recibo(t) for t in trozos]


def recibo(t):
    r = {'conceptos': [], 'ausencias': []}
    # en septiembre el mes no cabe y «DEL 01 AL 30» y «SEPTIEMBRE 2026» salen en líneas distintas
    d = re.search(r'DEL\s+(\d+)\s+AL\s+(\d+)', t)
    m = re.search(r'\b(' + '|'.join(MESES) + r')\b\s*(\d{4})?', t)
    # el año suelto: nunca el de la antigüedad (va con guiones: 01-01-2010)
    a = m and (m.group(2) or (re.findall(r'(?<![-\d.])(20[12]\d)(?![-\d.])', t) or [None])[0])
    if d and m and a:
        r.update(desde=int(d[1]), hasta=int(d[2]), mes=MESES[m[1]], anyo=int(a))
    for l in t.splitlines():
        c = re.match(r'^\s*([/0-9A-Z]{4})\s{2,}([^\W\d].*?)\s{2,}((?:' + NUM + r')(?:\s+(?:' + NUM + r'))*)\s*$', l)
        if c and (c[1][0] in '/9P' or c[1].isdigit()):
            v = [n(x) for x in c[3].split()]
            tipo = 'deduccion' if c[1] in DEDUCCION else 'informativo' if c[1] in INFORMATIVO else 'devengo'
            r['conceptos'].append(dict(codigo=c[1], nombre=c[2], tipo=tipo, importe=v[-1],
                                       unidades=v[0] if len(v) > 1 else None,
                                       valor=v[1] if len(v) > 2 else None))
        o = re.match(r'^\s*(\d{4}) - (.+?) - (\d\d)\.(\d\d)\.(\d{4}) - (\d\d)\.(\d\d)\.(\d{4})', l)
        if o:
            r['ausencias'].append(dict(codigo=o[1], motivo=o[2],
                                       desde=f'{o[5]}-{o[4]}-{o[3]}', hasta=f'{o[8]}-{o[7]}-{o[6]}'))
        b = re.match(r'^\s*(CONTING\. COMUNES\s+\d+|AT, EP.*?FOGASA)\s+(.*)$', l)
        if b:
            v = [n(x) for x in re.findall(NUM, b[2])]
            r['comunes' if b[1].startswith('CONT') else 'profesionales'] = v
        b = re.match(r'^\s*BONIF\./ REDUCCIÓN\s+(' + NUM + ')', l)
        if b:
            r['bonificacion_empresa'] = n(b[1])
    tot = re.search(r'TOTAL DEDUCCIONES\s*\n+\s*(.+)', t)
    v = [n(x) for x in re.findall(NUM, tot[1])] if tot else []
    if len(v) >= 2:
        r['devengado'], r['deducciones'] = v[-2], v[-1]
        r['neto'] = round(v[-2] - v[-1], 2)
        r['neto_impreso'] = any(abs(n(x) - r['neto']) < .015 for x in re.findall(NUM, t[tot.end():]))
    return r


def dias(r, codigos):
    if 'mes' not in r:
        return 0
    ini, fin, s = date(r['anyo'], r['mes'], r['desde']), date(r['anyo'], r['mes'], r['hasta']), set()
    for x in r['ausencias']:
        if x['codigo'] in codigos:
            a, b = date.fromisoformat(x['desde']), date.fromisoformat(x['hasta'])
            s |= {k for k in range(max(a, ini).toordinal(), min(b, fin).toordinal() + 1)}
    return len(s)


def comprobar(r):
    """Lista de (bien, texto)."""
    c, out = r['conceptos'], []
    dev = round(sum(x['importe'] for x in c if x['tipo'] == 'devengo'), 2)
    ded = round(sum(x['importe'] for x in c if x['tipo'] == 'deduccion'), 2)
    out.append((abs(dev - r['devengado']) < .03, f"devengos suman {dev} / total {r['devengado']}"))
    out.append((abs(ded - r['deducciones']) < .03, f"deducciones suman {ded} / total {r['deducciones']}"))
    out.append((r['neto_impreso'], f"neto {r['neto']} (devengado - deducciones) sale impreso"))
    # base del trabajador: lo cobrado que cotiza (sin atrasos, complementos de prestación ni compensaciones)
    fuera = {'9AT1', '9AT2', '1431', 'PC10', 'PA20', '/3P3', '/561'}
    base = sum(x['importe'] for x in c if x['codigo'] not in fuera and x['tipo'] != 'deduccion')
    ss = sum(x['importe'] for x in c if x['codigo'] == '/398')
    baja = any(x['codigo'] != '5000' and x['codigo'] != '0099' for x in r['ausencias'])
    if ss and baja:
        out.append((True, 'hay baja o permiso: esos días también cotizan y la Seguridad Social no sale solo de lo cobrado'))
    elif ss and base and r.get('anyo') in TIPOS:
        out.append((abs(base * TIPOS[r['anyo']] / 100 - ss) < .06,
                    f"Seguridad Social {ss} = {TIPOS[r['anyo']]} % de {base:.2f}"))
    sb = next((x for x in c if x['codigo'] == '1000' and x['valor']), None)
    if sb and 'mes' in r:
        nat = calendar.monthrange(r['anyo'], r['mes'])[1]
        out.append((True, f"días pagados: {sb['importe'] / sb['valor'] * nat:.2f} de {nat}; "
                          f"ERTE según observaciones: {dias(r, {'5000'})}"))
    return out


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if a != '--json']
    for f in args:
        for r in leer(f):
            if '--json' in sys.argv:
                print(json.dumps(r, ensure_ascii=False, indent=1)); continue
            print(f"\n== {r.get('mes', '?')}/{r.get('anyo', '?')}  devengado {r.get('devengado')}  "
                  f"deducciones {r.get('deducciones')}  neto {r.get('neto')}")
            for ok, t in comprobar(r):
                print('  ', 'OK ' if ok else 'OJO', t)
