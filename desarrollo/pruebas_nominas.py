"""Pruebas de «Mi nómina fácil». La nómina es inventada: no usar aquí nunca una de verdad.
Uso: python3 desarrollo/pruebas_nominas.py [carpeta de capturas]"""
import functools, http.server, os, sys, tempfile, threading
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAP = sys.argv[1] if len(sys.argv) > 1 else None
fallos = []
def ok(c, t):
    print(('  bien  ' if c else '  FALLO ') + t)
    if not c: fallos.append(t)

es = lambda x: f'{x:,.2f}'.replace(',', '_').replace('.', ',').replace('_', '.')
def pdf(pg, ruta, mes='OCTUBRE', anyo='2026', N=31, erte=7, extra=43.0, mal=0):
    """Hoja con la misma forma que el recibo: código, nombre, unidades, precio e importe en columnas"""
    k = (N - erte) / N; r = lambda x: round(x * k + 1e-9, 2); u = f'{k:.2f}'.replace('.', ',')
    mas = [('1000', 'Salario Base', u, 1257.68, r(1257.68)), ('1001', 'Antigüedad', u, 49.74, r(49.74)), ('1411', 'P.E. Diciembre Prorrat.', None, None, r((1257.68 + 49.74) / 6)),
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
    q = cx.new_page(); err = []; fuera = []
    q.on('pageerror', lambda e: err.append(str(e))); q.on('dialog', lambda d: d.accept())
    q.on('request', lambda r: fuera.append(r.url) if not r.url.startswith(('http://127.0.0.1', 'blob:', 'data:')) else None)
    def cap(n, todo=False):
        if CAP: q.wait_for_timeout(200); q.screenshot(path=f'{CAP}/{n}.png', full_page=todo)
    def di(t): q.fill('#q', t); q.press('#q', 'Enter'); q.wait_for_timeout(120); return q.locator('.m.el').last.inner_text().replace('\xa0', ' ')
    q.goto(U); q.wait_for_selector('.vacio'); cap('1-inicio')
    q.click('text=Ver un ejemplo'); ok('Ejemplo inventado' in q.inner_text('main'), 'el ejemplo sale rotulado'); cap('2-ejemplo', True)
    q.click('nav [data-p=inicio]')
    q.set_input_files('#f', [oct_, nov]); q.wait_for_selector('.mes')
    t = q.inner_text('main'); ok(es(nO) in t and es(nN) in t, f'lee los dos PDF ({es(nO)} y {es(nN)})'); ok('7 días de ERTE' in t, 'cuenta los días de ERTE'); cap('3-meses')
    q.click('.mes >> nth=0'); t = q.inner_text('main'); ok('más que en octubre' in t, 'compara con el mes anterior'); ok('no me cuadra' not in t and 'La Seguridad Social: bien' in t, 'las cuentas cuadran')
    q.click('text=Horas extra'); ok('horas de más' in q.inner_text('main'), 'explica el concepto al tocarlo')
    q.click('text=¿Por qué?'); t = q.locator('.m.el').last.inner_text(); ok('ERTE' in t and 'Sueldo base' in t, 'explica por qué cambia'); cap('4-chat')
    ok('2 horas' in di('¿cuántas HORAS EXTRA me han pagado?'), 'horas extra: cuenta 2')
    t = di('cuanto me pagan la hora extra en 2027'); ok('1,4' in t and 'Falta confirmarlo' in t, 'hora extra 2027')
    t = di('¿qué cambia en 2027?'); ok('85 %' in t and '5,3 %' in t and 'UGT' in t, 'cambios de 2027 con su fuente'); cap('5-2027')
    ok('sí cuenta' in di('el fin de semana cuenta como erte?'), 'fin de semana y ERTE'); ok('1.324,34' in di('cuánto sube el sueldo'), 'subida de operario')
    ok('85' not in di('por qué me quitan 75 euros'), '75 euros no es 75 %')
    ok('coincide con la tabla' in di('cobro lo que toca por convenio?'), 'tabla del convenio')
    ok('activa la IA' in di('¿qué tiempo hace mañana?'), 'lo que no sabe, lo dice')
    q.click('nav [data-p=calc]'); a = q.inner_text('.neto b')
    for _ in range(5): q.click('[aria-label="Más días de ERTE"]')
    ok(q.inner_text('.neto b') != a and 'Sin ERTE serían' in q.inner_text('main'), 'la calculadora baja con el ERTE')
    q.click('text=Usar el precio previsto'); ok(q.input_value('label input') == '14,74', 'precio previsto de 2027'); cap('6-calcular', True)
    q.click('#bAj'); cap('7-ajustes', True)
    q.reload(); q.click('nav [data-p=inicio]'); ok(q.locator('.mes').count() == 2, 'siguen ahí al volver a abrir')
    g2 = q.evaluate("""() => new Promise(r => { const o = indexedDB.open('nominas'); o.onsuccess = () => { const x = o.result.transaction('n').objectStore('n').getAll(); x.onsuccess = () => r(JSON.stringify(x.result)); }; })""")
    ok('2013' not in g2 and 'RECIBO' not in g2, 'no guarda el texto del PDF')
    q.set_input_files('#f', oct_); q.wait_for_selector('.neto'); q.click('nav [data-p=inicio]'); ok(q.locator('.mes').count() == 2, 'repetir un mes no lo duplica')
    q.set_input_files('#f', tmp + '/otro.pdf'); q.wait_for_function("document.querySelector('#aviso').textContent.includes('no lo entiendo')"); ok(True, 'avisa si el PDF no es una nómina')
    q.set_input_files('#f', tmp + '/mal.pdf'); q.wait_for_selector('.chk.no'); ok('no me cuadra' in q.inner_text('main'), 'avisa si las cuentas no cuadran')
    # IA de mentira: comprueba que se usa, que se rotula y que avisa de cifras inventadas
    q.route('**/web-llm**', lambda r: r.fulfill(content_type='text/javascript', headers={'access-control-allow-origin': '*'}, body="export const CreateMLCEngine=async()=>({unload(){},chat:{completions:{create:async function(o){window.__p=JSON.stringify(o);return (async function*(){yield {choices:[{delta:{content:'<b>Te deben '}}]};yield {choices:[{delta:{content:'999,00 €'}}]}})()}}}});export const deleteModelAllInfoInCache=async()=>{}"))
    q.evaluate("Object.defineProperty(navigator,'gpu',{value:{requestAdapter:async()=>({features:new Set(['shader-f16'])})},configurable:true})")
    q.click('#bAj'); q.click('text=Descargar y activar'); q.wait_for_selector('text=La IA está activada.'); q.click('nav [data-p=chat]')
    di('¿me puedes contar un chiste?'); q.wait_for_selector('.m .av'); t = q.locator('.m.el').last.inner_text()
    ok('<b>Te deben' in t and 'Puede equivocarse' in t and '999,00' in q.inner_text('.m .av'), 'la IA va rotulada y avisa de cifras inventadas'); ok('Seguridad Social' in q.evaluate('window.__p'), 'la IA recibe los datos de la nómina')
    q.click('#bAj'); q.click('text=Borrar todas las nóminas'); q.wait_for_selector('.vacio'); ok(q.locator('.mes').count() == 0, 'borra todo')
    ok(q.evaluate('document.documentElement.scrollWidth') <= 390, 'no se sale de la pantalla'); ok(not err, f'sin errores {err}')
    ok(all('web-llm' in u for u in fuera), f'nada sale del móvil {fuera}')
    e = cx.new_page(); e.goto(U.replace('nominas', 'escritorio') + '?abrir=nominas'); f = e.frame_locator('iframe[src*="nominas"]'); f.locator('.vacio').wait_for(); ok(True, 'se abre en Mis apps')
    if CAP: e.wait_for_timeout(500); e.screenshot(path=CAP + '/8-escritorio.png')
    b.close()
print('\nTODO BIEN' if not fallos else f'\n{len(fallos)} FALLOS'); sys.exit(bool(fallos))
