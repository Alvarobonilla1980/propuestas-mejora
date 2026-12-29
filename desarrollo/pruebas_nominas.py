"""Pruebas de «Mi nómina fácil». La nómina es inventada: no usar aquí nunca una de verdad.
Uso: python3 desarrollo/pruebas_nominas.py [carpeta de capturas]"""
import functools, http.server, json, os, sys, tempfile, threading
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAP = sys.argv[1] if len(sys.argv) > 1 else None
fallos = []
def ok(c, t):
    print(('  bien  ' if c else '  FALLO ') + t)
    if not c: fallos.append(t)

es = lambda x: f'{x:,.2f}'.replace(',', '_').replace('.', ',').replace('_', '.')
def pdf(pg, ruta, mes='OCTUBRE', anyo='2026', N=31, erte=7, extra=43.0, mal=0, B=1257.68, A=49.74):
    """Hoja con la misma forma que el recibo: código, nombre, unidades, precio e importe en columnas"""
    k = (N - erte) / N; r = lambda x: round(x * k + 1e-9, 2); u = f'{k:.2f}'.replace('.', ',')
    mas = [('1000', 'Salario Base', u, B, r(B)), ('1001', 'Antigüedad', u, A, r(A)), ('1411', 'P.E. Diciembre Prorrat.', None, None, r((B + A) / 6)),
           ('1291', 'Plus Complementario', u, extra, extra), ('1280', 'Plus de Transporte', u, 90, r(90))]
    dev = round(sum(x[4] for x in mas), 2); ss = round(dev * .065, 2); ded = ss
    f, y = [], 150
    pon = lambda x, y, t: f.append(f'<div style="position:absolute;left:{x}px;top:{y}px;white-space:pre">{t}</div>')
    pon(40, 40, 'RECIBO DE SALARIOS'); pon(40, 70, f'DEL 1 AL {N}'); pon(300, 70, f'{mes} {anyo}'); pon(40, 100, 'ANTIGÜEDAD 01-02-2013')
    for c, n, un, p, i in mas:
        pon(40, y, c); pon(100, y, n)
        if un: pon(400, y, un); pon(470, y, es(p))
        pon(560, y, es(i)); y += 22
    pon(40, y, '/398'); pon(100, y, 'Acum.TR.cotiz.Seg.Soc.'); pon(660, y, es(ss)); y += 40
    if erte: pon(40, y, f'5000 - ERE/ERTE (DÍAS) - 05.{10 if mes == "OCTUBRE" else 11}.{anyo} - {5 + erte - 1:02d}.{10 if mes == "OCTUBRE" else 11}.{anyo}'); y += 30
    pon(300, y, 'TOTAL DEVENGADO'); pon(520, y, 'TOTAL DEDUCCIONES'); y += 22
    pon(330, y, es(dev + mal)); pon(560, y, es(ded)); y += 40
    pon(400, y, 'LÍQUIDO A PERCIBIR'); pon(600, y, es(dev + mal - ded))
    pg.set_content('<body style="font:11px Arial;margin:0">' + ''.join(f)); pg.pdf(path=ruta, width='800px', height='1100px')
    return round(dev - ded, 2)

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=RAIZ))
threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{srv.server_port}/nominas/'
with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None); g = b.new_page()
    oct_, nov = tmp + '/oct.pdf', tmp + '/nov.pdf'
    nO, nN = pdf(g, oct_), pdf(g, nov, 'NOVIEMBRE', N=30, erte=0, extra=0.0 + 21.5)
    pdf(g, tmp + '/mal.pdf', mal=50); g.set_content('<p>Factura de la luz, otra cosa distinta que no es una nómina</p>'); g.pdf(path=tmp + '/otro.pdf')
    cx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2 if CAP else 1, service_workers='block', locale='es-ES')
    cx.set_default_timeout(5000); q = cx.new_page(); err = []; fuera = []
    q.on('pageerror', lambda e: err.append(str(e))); q.on('dialog', lambda d: d.accept())
    q.on('request', lambda r: fuera.append(r.url) if not r.url.startswith(('http://127.0.0.1', 'blob:', 'data:')) else None)
    def cap(n, todo=False):
        if CAP: q.evaluate("document.querySelector('#aviso').hidden=true"); q.wait_for_timeout(300); q.screenshot(path=f'{CAP}/{n}.png', full_page=todo)
    def di(t): q.fill('#q', t); q.press('#q', 'Enter'); q.wait_for_timeout(120); return q.locator('.m.el').last.inner_text().replace('\xa0', ' ')
    q.goto(U); q.wait_for_selector('.vacio'); cap('1-inicio')
    q.click('text=Ver un ejemplo'); ok('Ejemplo inventado' in q.inner_text('main'), 'el ejemplo sale rotulado'); cap('2-ejemplo', True)
    q.click('nav [data-p=inicio]')
    q.set_input_files('#f', [oct_, nov]); q.wait_for_selector('.mes', timeout=20000)
    t = q.inner_text('main'); ok(es(nO) in t and es(nN) in t, f'lee los dos PDF ({es(nO)} y {es(nN)})'); ok('7 días de ERTE' in t, 'cuenta los días de ERTE'); cap('3-meses')
    q.click('.mes >> nth=0'); t = q.inner_text('main'); ok('más que en octubre' in t, 'compara con el mes anterior'); ok('no me cuadra' not in t and 'La Seguridad Social: bien' in t, 'las cuentas cuadran')
    q.click('text=Horas extra'); ok('horas de más' in q.inner_text('main'), 'explica el concepto al tocarlo')
    q.click('text=¿Por qué?'); t = q.locator('.m.el').last.inner_text(); ok('ERTE' in t and 'Sueldo base' in t, 'explica por qué cambia'); cap('4-chat')
    ok('2 horas' in di('¿cuántas HORAS EXTRA me han pagado?'), 'horas extra: cuenta 2')
    t = di('cuanto me pagan la hora extra en 2027'); ok('1,4' in t and 'hora normal' in t, 'hora extra 2027')
    t = di('¿qué cambia en 2027?'); ok('85 %' in t and '5,3 %' in t and 'UGT' in t, 'cambios de 2027 con su fuente'); cap('5-2027')
    ok('sí cuenta' in di('el fin de semana cuenta como erte?'), 'fin de semana y ERTE'); ok('1.324,34' in di('cuánto sube el sueldo'), 'subida de operario')
    ok('85' not in di('por qué me quitan 75 euros'), '75 euros no es 75 %')
    ok('coincide con la tabla' in di('cobro lo que toca por convenio?'), 'tabla del convenio')
    ok('activa la IA' in di('¿qué tiempo hace mañana?'), 'lo que no sabe, lo dice')
    ok('1FAIpQLSfY-PhdaRpaQoPGX9' in q.get_attribute('.m.el:last-child .env', 'href'), 'y deja enviar la duda')
    ok('cuentan para el siguiente trienio' in di('¿pierdo antigüedad con el erte?') and 'mismos días' in di('¿el erte afecta a las vacaciones?'), 'antigüedad y vacaciones con ERTE')
    t = di('cuantas vacaciones me corresponden'); ok('6 días laborables' in t, 'vacaciones que tocan')
    ok('3 pasos' in di('explicame la nomina'), 'resumen fácil'); ok('sindicato' in di('puedo negarme al erte'), 'lo legal, al sindicato')
    t = di('que dias hay erte en enero'); ok('7, 8, 11, 12, 13, 14, 15, 18, 19, 25 (10 días)' in t and '7, 8, 18 (3 días)' in t, 'paradas de enero de 2027')
    # Calendario: enero de 2027
    q.click('text=Abrir el calendario'); ok('Enero 2027' in q.inner_text('main'), 'abre el calendario en su mes')
    neto = lambda: float(q.inner_text('.tot b').replace('\xa0', '').replace('€', '').replace('.', '').replace(',', '.'))
    E = lambda: q.evaluate("[...document.querySelectorAll('.dia.E')].map(x => +x.dataset.f.slice(8))")
    dia = lambda d: q.click(f'[data-f="2027-01-{d:02d}"]')
    def datos(g, *t):  # abre «Mis datos», toca y vuelve al calendario
        g.click('#bYo')
        for x in t: g.click(f'main button:has-text("{x}")')
        g.click('text=Listo')
    q.click('#bYo'); ok(q.get_attribute('.chip:has-text("Montaje de vehículos")', 'aria-pressed') == 'true', 'Montaje de vehículos viene ya elegido'); q.click('text=Listo'); ok(len(E()) == 17, 'y salen sus 17 días'); datos(q, 'Las marco yo'); n0 = neto(); ok(E() == [], 'si las marca uno, no pone ERTE'); q.reload(); ok(E() == [], 'recuerda lo elegido'); b_ = 1257.68 * 1.053; b_ = round(b_ + 1e-9, 2)
    ok(abs(n0 - (b_ + 49.74 + 90 + (b_ + 49.74) / 6) * (1 - .0652)) < .02, f'mes entero de 2027, con subida y 6,52 % ({n0})')
    datos(q, 'Montaje de vehículos'); ok(E() == [*range(4, 20), 25], f'Vehículos: paradas, jornada industrial, Reyes y 2 fines de semana {E()}'); A = lambda e: 49.74 * e / 31 * .9348; ok(abs(neto() - n0 * 14 / 31 - A(17)) < .03 and '49,74' in q.inner_text('main').split('La cuenta')[1], 'cobra 14 de 31 días, y la antigüedad entera'); cap('6-calcular', True)
    datos(q, 'Motores'); ok(E() == [4, 5, 6, 7, 8, 9, 10, 18], f'Motores {E()}')
    q.click('.pin .T'); [dia(d) for d in (4, 5, 7)]; ok(E() == [8, 18], f'al trabajar 3 días, el fin de semana ya no cuenta {E()}')
    q.click('.pin .E'); dia(20); ok(20 in E(), 'marca un día de ERTE'); dia(20); ok(20 not in E(), 'y lo quita al tocar otra vez')
    q.click('.pin .B'); dia(21); dia(26); t = q.inner_text('main').replace('\xa0', ' '); B = q.evaluate("[...document.querySelectorAll('.dia.B')].map(x => +x.dataset.f.slice(8))")
    ok(B == list(range(21, 27)) and 'Baja (75 %)' in t, f'baja médica del 21 al 26 con dos toques {B}')
    M_ = (b_ + 49.74) * 7 / 6 + 90; ok(abs(neto() - (M_ * (31 - 2 - 6) / 31 + M_ / 31 * .75 * 6 - M_ * 29 / 31 * .0652) - A(2)) < .05, 'la baja se paga al 75 % y cotiza entera')
    q.evaluate('scrollTo(0,0)'); cap('6c-baja', True); q.click('.pin .A'); dia(21); dia(26); ok(abs(neto() - (M_ * (31 - 2 - 5) / 31 + M_ / 31 * .75 * 5 - M_ * 29 / 31 * .0652) - A(2)) < .05, 'accidente: el primer día, entero')
    q.click('.pin .T'); [dia(d) for d in (21, 22, 25, 26)]; q.click('.pin .L'); [dia(d) for d in (23, 24)]
    ok('de 10' in q.inner_text('.cuad') and 'más de 2 días' in q.inner_text('main'), 'explica qué fines de semana se cobran')
    a = neto(); q.click('.pin .X'); dia(23); ok(abs(neto() - a - 8 * 15.52 * (1 - .0652)) < .03, 'un sábado de 8 horas extra a 15,52 €'); cap('6b-extra')
    q.click('[aria-label="Mes siguiente"]'); ok('Aún no tengo las paradas' in q.inner_text('main'), 'febrero: avisa de que no tiene las paradas')
    q.reload(); t = q.click('nav [data-p=chat]'); t = di('cuanto cobrare en enero'); ok('8 horas extra' in t and '2 días de ERTE' in t, 'el chat usa lo marcado, también al volver a abrir')
    q.click('#bAj'); cap('7-ajustes', True); ok('Álvaro Bonilla' in q.inner_text('.autor') and 'docs.google.com/forms' in q.get_attribute('.autor a', 'href'), 'autor y sugerencias en Ajustes'); q.click('nav [data-p=inicio]'); ok(q.locator('.autor a').count() == 1, 'y en Inicio'); cap('8-autor', True)
    q.evaluate("navigator.share = async d => { window._c = d }"); q.click('text=Compartir la app'); d = q.evaluate('window._c'); ok(d['url'].endswith('/propuestas-mejora/nominas/') and '€' not in d['text'], 'comparte la app con su enlace, sin datos')
    q.evaluate("() => { navigator.share = undefined; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async t => { window._t = t } } }) }"); q.click('text=Compartir la app'); q.wait_for_function("document.querySelector('#aviso').textContent.includes('copiado')"); ok('github.io' in q.evaluate('window._t'), 'si no hay menú de compartir, copia el enlace')
    q.reload(); q.click('nav [data-p=inicio]'); ok(q.locator('.mes').count() == 2, 'siguen ahí al volver a abrir')
    g2 = q.evaluate("""() => new Promise(r => { const o = indexedDB.open('nominas'); o.onsuccess = () => { const x = o.result.transaction('n').objectStore('n').getAll(); x.onsuccess = () => r(JSON.stringify(x.result)); }; })""")
    ok('2013' not in g2 and 'RECIBO' not in g2, 'no guarda el texto del PDF')
    q.set_input_files('#f', oct_); q.wait_for_selector('.res'); q.click('nav [data-p=inicio]'); ok(q.locator('.mes').count() == 2 and q.evaluate("() => new Promise(r => { const o = indexedDB.open('nominas'); o.onsuccess = () => { const x = o.result.transaction('n').objectStore('n').count(); x.onsuccess = () => r(x.result); }; })") == 2, 'repetir un mes no lo duplica')
    q.set_input_files('#f', tmp + '/otro.pdf'); q.wait_for_function("document.querySelector('#aviso').textContent.includes('no lo entiendo')"); ok(True, 'avisa si el PDF no es una nómina')
    q.set_input_files('#f', tmp + '/mal.pdf'); q.wait_for_selector('.chk.no'); ok('no me cuadra' in q.inner_text('main'), 'avisa si las cuentas no cuadran')
    # Nómina de otro año: sus importes no se usan nunca (sugerencia del 29/12/2026). Puesto, antigüedad y pluses, de «Mi Convenio»
    pdf(g, tmp + '/vieja.pdf', anyo='2024', erte=0, extra=0.0, B=1140.0, A=46.0)
    def movil(mc=None, archivo=None):
        c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2 if CAP else 1, service_workers='block', locale='es-ES'); v = c.new_page(); v.set_default_timeout(5000); v.on('pageerror', lambda e: err.append(str(e))); v.goto(U)
        if mc: v.evaluate("x => localStorage.setItem('miconvenio', x)", json.dumps(mc))
        if archivo: v.set_input_files('#f', archivo); v.wait_for_selector('.neto')
        v.click('nav [data-p=calc]'); return v
    Nv = lambda: float(v.inner_text('.tot b').replace('\xa0', '').replace('€', '').replace('.', '').replace(',', '.')); T = lambda: v.inner_text('main').replace('\xa0', ' '); O = lambda: v.inner_text('#origen').replace('\xa0', ' ')
    def dic():
        while 'Diciembre 2026' not in v.inner_text('.mm output'): v.click('[aria-label="Mes anterior"]' if '2027' in v.inner_text('.mm output') else '[aria-label="Mes siguiente"]')
    foto = lambda n: CAP and v.screenshot(path=f'{CAP}/{n}.png', full_page=True)
    VIEJA, FABRICA = tmp + '/vieja.pdf', {'tipo': 'cem', 'pto': 'Operario/a', 'anos': 5, 'meses': 0, 'mlv': True, 'px': []}
    v = movil(archivo=VIEJA); ok('Dime tu puesto' in T() and 'octubre de 2024 es antigua' in T() and v.locator('.tot').count() == 0, 'solo nómina de 2024 y sin puesto: no calcula, pide el puesto'); foto('14-vieja')
    v.click('nav [data-p=chat]'); preg = lambda s: (v.fill('#q', s), v.press('#q', 'Enter'), v.wait_for_timeout(120), v.locator('.m.el').last.inner_text().replace('\xa0', ' '))[-1]
    ok('tu puesto' in preg('cuanto cobrare en enero') and 'tu puesto' in preg('si tengo 5 dias de erte cuanto cobro'), 'y el chat tampoco calcula con ella'); ok('unos' not in preg('hora extra en 2027').split('hora normal')[1], 'ni la hora extra de 2027')
    v.click('nav [data-p=calc]'); v.select_option('main select', 'Operario/a u operario/a de 1ª'); v.click('text=Listo'); dic(); bueno = ((1257.68 + 49.74) * 7 / 6 + 91.77) * .935
    ok(abs(Nv() - bueno) < .02, f'con el puesto, todo a precio de 2026 ({Nv()})'); ok('Mis datos' in O() and 'Los trienios que tenías en octubre de 2024' in O() and 'no se usa para los importes' in T(), 'y dice de dónde sale cada dato')
    v.click('nav [data-p=chat]'); ok(es(round(bueno * 26 / 31, 2))[:4] in preg('si tengo 5 dias de erte cuanto cobro'), 'el chat calcula con la tabla de 2026')
    MC = {**FABRICA, 'ing': '2020-01-10', 'anos': 6, 'meses': 11, 'px': [{'n': 'Plus de transporte', 'v': 85}, {'n': 'Carretillero elevadora', 'v': 95}, {'n': 'Complemento personal', 'v': 40}]}
    v = movil(MC, VIEJA); dic(); con = ((1257.68 + 49.74) * 7 / 6 + 91.77 + 100 + 40) * .935
    ok(abs(Nv() - con) < .02, f'puesto, antigüedad y pluses de Mi Convenio, sin repetir el transporte ({Nv()})'); ok(O().count('Mi Convenio') == 4 and '1.140' not in O() and 'IRPF' in O(), 'dice que salen de Mi Convenio'); foto('15-convenio')
    v.evaluate("x => localStorage.setItem('miconvenio', x)", json.dumps({**MC, 'pto': 'Mando intermedio'})); v.click('nav [data-p=inicio]'); v.click('nav [data-p=calc]'); ok('Mando intermedio' in O(), 'si lo cambia en Mi Convenio, cambia aquí')
    v.click('#bYo'); v.click('text=Listo'); ok(O().count('Mi Convenio') == 4 and v.evaluate("JSON.parse(localStorage.nom_cal).perfil.cat") == '', 'abrir «Mis datos» y Listo no lo congela')
    v.click('#bYo'); v.fill('main input[type=month]', '2010-01'); v.click('text=Listo'); ok('Fecha de entrada: Mis datos' in O(), 'lo puesto a mano aquí manda')
    v = movil(FABRICA, VIEJA); dic(); ok('Fecha de entrada: Mi Convenio' not in O() and abs(Nv() - bueno) < .02, 'los 5 años de fábrica de Mi Convenio no cuentan como antigüedad')
    v = movil(MC, [VIEJA, tmp + '/nov.pdf']); dic(); ok('Tu nómina de noviembre de 2026' in O() and 'no se usa' not in T() and abs(Nv() - ((1257.68 + 49.74) * 7 / 6 + 90 + 100 + 40) * .935) < .02, 'con una reciente, sus pluses salen de ella y lo demás de Mi Convenio'); foto('16-reciente')
    # Puesto y antigüedad: con nómina y sin ella
    q.click('nav [data-p=calc]'); ok('Operario/a u operario/a de 1ª' in q.inner_text('#yoTxt') and '2 trienios' in q.inner_text('#yoTxt'), 'puesto y trienios sacados de la nómina')
    q.click('#bYo'); ok('¿Qué eres?' in q.inner_text('main') and q.locator('.maqs button').count() == 6, 'pregunta si llevas elevadora o remolcadora'); q.select_option('main select', 'Mando intermedio'); q.fill('main input[type=month]', '2015-01'); q.click('text=Listo')
    ok('Mando intermedio' in q.inner_text('#yoTxt') and '4 trienios' in q.inner_text('#yoTxt'), 'se puede cambiar: 4 trienios en enero de 2027'); ok('5,3 %' not in q.inner_text('main').split('La cuenta')[1], 'la subida de operario no se aplica a otros puestos')
    c2 = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block'); w = c2.new_page(); w.on('pageerror', lambda e: err.append(str(e))); w.goto(U + '#calc'); w.wait_for_selector('main select')
    if CAP: w.screenshot(path=CAP + '/9-puesto.png')
    w.select_option('main select', 'Mando intermedio'); w.fill('main input[type=month]', '2024-01'); w.click('text=+ Plus de puesto'); w.fill('.otro input >> nth=1', '125'); w.click('text=Listo')
    while 'Diciembre 2026' not in w.inner_text('.mm output'): w.click('[aria-label="Mes anterior"]' if '2027' in w.inner_text('.mm output') else '[aria-label="Mes siguiente"]')
    N0 = lambda: float(w.inner_text('.tot b').replace('\xa0', '').replace('€', '').replace('.', '').replace(',', '.'))
    ok('0 trienios' in w.inner_text('#yoTxt') and abs(N0() - (1632.42 * 7 / 6 + 91.77 + 125) * .935) < .02, 'sin nómina: puesto de la tabla más pluses')
    w.click('[aria-label="Mes siguiente"]'); datos(w, 'Las marco yo'); ok('1 trienio' in w.inner_text('#yoTxt') and abs(N0() - ((1632.42 + 42.89) * 7 / 6 + 91.77 + 125) * (1 - .0652)) < .02, 'el trienio entra solo el mes que se cumple')
    I = lambda: w.get_attribute('#yoIco path', 'd'); o_ = I(); ok('Elevadora' not in w.inner_text('#yoTxt'), 'sin tocar nada, operario: 0 € de carretilla'); z = N0()
    datos(w, 'Elevadora'); e_ = I(); ok(e_ != o_ and 'Elevadora' in w.inner_text('#yoTxt'), 'arriba sale el dibujo de la elevadora'); ok(abs(N0() - z - 100 * .9348) < .02 and '100,00' in w.inner_text('main').split('La cuenta')[1], 'elevadora: 100 €')
    datos(w, 'Remolcadora'); ok(I() not in (o_, e_), 'y el de la remolcadora'); ok(abs(N0() - z - 80 * .9348) < .02, 'remolcadora: 80 €')
    w.click('#bYo'); w.click('.maqs .c'); ok('No olvides ponerlo' in w.inner_text('.ojo'), 'calidad: recuerda poner el plus'); w.click('text=Listo'); ok(abs(N0() - z) < .02 and 'Calidad' in w.inner_text('#yoTxt'), 'calidad sin plus: no suma nada')
    w.click('#bYo'); w.click('.maqs .j'); w.fill('#pcargo', '150,50'); w.wait_for_timeout(250); CAP and w.screenshot(path=CAP + '/12-cargo.png'); w.click('text=Listo'); ok(abs(N0() - z - 150.5 * .9348) < .02 and 'Jefe de equipo' in w.inner_text('#yoTxt') and '150,50' in w.inner_text('main').split('La cuenta')[1], 'jefe de equipo con su plus')
    w.click('#bYo'); w.click('.maqs .x'); w.click('text=Listo'); ok('Escribe tu cargo' in w.inner_text('#aviso'), 'cargo a mano: no deja vacío'); w.fill('#cargo', 'Almacenero'); w.fill('#pcargo', 'abc'); w.click('text=Listo'); ok('No entiendo' in w.inner_text('#aviso'), 'cantidad rara: avisa'); w.fill('#pcargo', '60'); CAP and w.screenshot(path=CAP + '/13-otro.png'); w.click('text=Listo'); w.reload(); ok('Almacenero' in w.inner_text('#yoTxt') and abs(N0() - z - 60 * .9348) < .02, 'cargo escrito a mano, y lo recuerda')
    datos(w, 'Remolcadora'); ok(abs(N0() - z - 80 * .9348) < .02, 'al volver a remolcadora, solo su plus')
    datos(w, 'Montaje'); t = w.inner_text('main').replace('\xa0', ' ').split('La cuenta')[1]; ok('0,45' in t and es(round(80 * 14 / 31, 2)) in t and es(round(91.77 * 14 / 31, 2)) in t, 'con ERTE bajan en proporción (14 de 31 días)')
    if CAP: w.screenshot(path=CAP + '/10-carretilla.png', full_page=True); w.click('#bYo'); w.wait_for_timeout(300); w.screenshot(path=CAP + '/11-pluses.png', full_page=True); w.click('text=Listo')
    w.reload(); ok('Remolcadora' in w.inner_text('#yoTxt'), 'recuerda la carretilla')
    # IA de mentira: comprueba que se usa, que se rotula y que avisa de cifras inventadas
    q.route('**/web-llm**', lambda r: r.fulfill(content_type='text/javascript', headers={'access-control-allow-origin': '*'}, body="export const prebuiltAppConfig={};export const hasModelInCache=async()=>!window.__borrada;let k=0;export const CreateMLCEngine=async(i,c)=>{if(!k++&&window.__f)throw new Error('Cache.add() network');window.__id=i;return ({unload(){},chat:{completions:{create:async function(o){window.__p=JSON.stringify(o);return (async function*(){yield {choices:[{delta:{content:'<b>Te deben '}}]};yield {choices:[{delta:{content:'999,00 €'}}]}})()}}}})};export const deleteModelAllInfoInCache=async()=>{}"))
    q.evaluate("Object.defineProperty(navigator,'gpu',{value:{requestAdapter:async()=>({features:new Set(['shader-f16'])})},configurable:true})")
    q.evaluate('window.__f=1'); q.click('#bAj'); q.click('text=Descargar y activar'); q.wait_for_selector('text=La IA está activada.'); q.click('nav [data-p=chat]')
    di('¿me puedes contar un chiste?'); q.wait_for_selector('.m .av'); t = q.locator('.m.el').last.inner_text()
    ok('<b>Te deben' in t and 'Puede equivocarse' in t and '999,00' in q.inner_text('.m .av'), 'la IA va rotulada y avisa de cifras inventadas'); ok(q.evaluate("JSON.parse(localStorage.nom_ia2).cache") == 'indexeddb' and 'LFM' in q.evaluate('window.__id'), 'si falla la descarga, lo intenta de otra forma'); ok('Seguridad Social' in q.evaluate('window.__p'), 'la IA recibe los datos de la nómina')
    q.click('#bAj'); q.click('text=Borrar todas las nóminas'); q.wait_for_selector('.vacio'); ok(q.locator('.mes').count() == 0, 'borra todo')
    ok(q.evaluate('document.documentElement.scrollWidth') <= 390, 'no se sale de la pantalla'); ok(not err, f'sin errores {err}')
    ok(all('web-llm' in u for u in fuera), f'nada sale del móvil {fuera}')
    e = cx.new_page(); e.goto(U.replace('nominas', 'escritorio') + '?abrir=nominas'); f = e.frame_locator('iframe[src*="nominas"]'); f.locator('.vacio').wait_for(); ok(True, 'se abre en Mis apps')
    if CAP: e.wait_for_timeout(500); e.screenshot(path=CAP + '/8-escritorio.png')
    b.close()
print('\nTODO BIEN' if not fallos else f'\n{len(fallos)} FALLOS'); sys.exit(bool(fallos))
