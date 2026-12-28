#!/usr/bin/env python3
"""Pruebas de «Evaluación de competencia». Uso: python3 desarrollo/pruebas_competencias.py
Deja capturas y PDF en desarrollo/capturas_competencias/ (no se suben). Datos inventados."""
import os, sys, json, threading, http.server, functools, datetime
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAP = os.path.join(RAIZ, 'desarrollo', 'capturas_competencias'); os.makedirs(CAP, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=RAIZ)); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/competencias/'
fallos = []
def ok(c, m): print(('OK   ' if c else 'FALLO ') + m); c or fallos.append(m)

with sync_playwright() as p:
    b = p.chromium.launch(**({'executable_path': '/opt/pw-browsers/chromium'} if os.path.isfile('/opt/pw-browsers/chromium') else {}))
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, accept_downloads=True); pg = ctx.new_page(); pg.set_default_timeout(5000)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    foto = lambda n: pg.screenshot(path=os.path.join(CAP, n + '.png'), full_page=True)
    bt = lambda t, n=0: pg.get_by_role('button', name=t, exact=True).nth(n).click()
    paso = lambda n: pg.locator('.pasos button').nth(n).click()
    pon = lambda k, v: pg.fill(f'[data-k={k}]', v)
    def firma(i):
        pg.locator('.firma .mini').nth(i).click(); r = pg.locator('#lienzo').bounding_box()
        pg.mouse.move(r['x'] + 40, r['y'] + 90); pg.mouse.down()
        for j in range(1, 24): pg.mouse.move(r['x'] + 40 + j * 9, r['y'] + 90 + (40 if j % 2 else -35))
        pg.mouse.up(); pg.click('#dfOk')
    def descarga(accion, nombre):
        with pg.expect_download() as d: accion()
        f = os.path.join(CAP, nombre); d.value.save_as(f); return f
    abre = lambda t: pg.locator('.item', has_text=t).first.click()

    pg.goto(URL); pg.wait_for_selector('.vacio'); foto('0-vacio')
    bt('Nueva evaluación'); paso(4)
    pg.locator('.firma .mini').first.click(); ok(pg.locator('#faltan li').count() == 5 and pg.locator('.aviso.azul li').count() == 3 and not pg.locator('#dFirma[open]').count() and 'Todavía hace falta' in pg.inner_text('#toast'), 'solo lo imprescindible impide firmar; lo demás sale como en blanco')
    paso(0)
    for k, v in dict(nombre='Operario de Prueba', num='0001', puesto='Puesto de ejemplo', linea='Línea 1', centro='Centro de ejemplo', evaluador='Evaluador de Prueba').items(): pon(k, v)
    bt('A'); bt('Inicial'); ok(pg.evaluate('E[0].turno') == 'A' and pg.input_value('[data-k=nombre]') == 'Operario de Prueba', 'los datos siguen al elegir el tipo'); foto('1-datos')
    bt('Siguiente')
    for i in range(5): bt('Sí', i)
    pg.locator('.caja input').first.fill('Repasar <b>parada</b> de emergencia'); foto('2-conocimientos')
    bt('Siguiente')
    ok(pg.get_by_role('button', name='Sí', exact=True).nth(1).is_disabled(), 'el nivel 2 no se abre sin el 1')
    for i in range(3): bt('Sí', i)
    bt('No', 3)
    ok(pg.locator('.op button.no.on').count() == 2, 'No en el nivel 4 pone No en el 5'); foto('3-autonomia')
    bt('Siguiente')
    ok(pg.locator('.res.apto').is_disabled() and pg.locator('.res.form').is_enabled(), 'sin nivel 5 no se puede dar Apto')
    pg.click('.res.form'); pon('acciones', 'Practicar una semana con un compañero'); bt('3 meses'); foto('4-resultado')
    ok(pg.input_value('[data-k=acciones]').startswith('Practicar'), 'el texto no se pierde al elegir la fecha')
    bt('Siguiente'); ok(pg.locator('.aviso').count() == 0, 'no falta nada ' + ' '.join(pg.locator('.aviso').all_inner_texts()))
    firma(0); bt('Firma del operario'); ok(pg.inner_text('#dfT') == 'Operario de Prueba' and 'Operario evaluado' in pg.inner_text('#dfP') and pg.evaluate('E[0].estado') == 'abierta', 'con una sola firma, el botón pide la otra'); pg.click('#dfNo')
    bt('Guardar y terminar otro día'); ok(pg.locator('.item', has_text='Sin terminar').count() == 1, 'se guarda sin terminar'); pg.locator('.tabs button:not(.mas)').nth(1).click(); pg.fill('[type=search]', 'op'); ok(pg.locator('.item').count() == 1 and 'Sin terminar' in pg.inner_text('.item'), 'lo que está sin terminar también sale en Operarios'); pg.locator('.item').click(); foto('19-sin-terminar'); pg.locator('.item').click(); paso(4)
    firma(0); foto('5-firmas')
    paso(1); ok(pg.get_by_role('button', name='No', exact=True).first.is_disabled(), 'una vez firmada no se puede cambiar'); paso(4)
    bt('Cerrar evaluación'); pg.wait_for_selector('text=Guardar PDF'); foto('6-cerrada')
    f = descarga(lambda: bt('Guardar PDF'), 'evaluacion.pdf'); d = open(f, 'rb').read()
    ok(d.startswith(b'%PDF') and d.count(b'/Type /Page ') >= 2, 'PDF')
    ok(pg.get_by_role('button', name='Enviar por WhatsApp o correo').count() == 1, 'botón de enviar')
    pg.evaluate("window.print = () => { window._imp = document.querySelectorAll('#papel img').length; }"); bt('Imprimir'); pg.wait_for_function('window._imp === 2')
    pg.pdf(path=os.path.join(CAP, 'impreso.pdf'), prefer_css_page_size=True, print_background=True)
    ok(open(os.path.join(CAP, 'impreso.pdf'), 'rb').read().count(b'/Type /Page\n') == 2, 'se imprime en 2 hojas, sin la pantalla')
    pg.evaluate("dispatchEvent(new Event('afterprint'))"); ok(pg.locator('#cab').is_visible(), 'después de imprimir vuelve la app')
    pg.reload(); pg.wait_for_selector('text=Repasar <b>parada</b> de emergencia'); ok(True, 'sigue guardada al recargar y el texto sale como texto')

    # seguimiento hasta apto
    bt('Nueva evaluación de seguimiento'); pg.wait_for_selector('[data-k=nombre]')
    ok(pg.input_value('[data-k=nombre]') == 'Operario de Prueba' and pg.locator('.op button.on').last.inner_text() == 'Seguimiento', 'el seguimiento copia los datos')
    paso(1); ok(pg.locator('.op button.on').count() == 0, 'los conocimientos se vuelven a comprobar')
    for i in range(5): bt('Sí', i)
    paso(2); ok(pg.locator('.op button.si.on').count() == 3, 'conserva los niveles alcanzados'); bt('Sí', 3); bt('Sí', 4)
    paso(3); ok('on' in pg.locator('.res.apto').get_attribute('class') and pg.locator('.res.noap').is_disabled(), 'con todo en Sí sale Apto solo')
    paso(1); bt('No', 0); paso(3); ok('on' not in pg.locator('.res.apto').get_attribute('class'), 'si un conocimiento pasa a No deja de ser Apto')
    paso(1); bt('Sí', 0); paso(2); pg.fill('#nf4', '2020-01-01'); paso(4)
    ok('anterior a la del nivel 4' in pg.locator('.aviso').inner_text(), 'avisa de fechas desordenadas')
    paso(2); pg.fill('#nf4', pg.input_value('#nf3')); paso(4); firma(0); firma(0); bt('Cerrar evaluación'); pg.wait_for_selector('text=Guardar PDF')
    pon('resp', 'Responsable de Prueba'); firma(0); ok(pg.locator('.firma img').count() == 3, 'el responsable firma después de cerrar')
    pg.wait_for_selector('text=Guardar PDF'); descarga(lambda: bt('Guardar PDF'), 'evaluacion-apto.pdf')
    pg.locator('[aria-label="Volver al registro"]').click(); pg.wait_for_selector('.item'); foto('7-lista')
    ok(pg.locator('.item').count() == 2, 'lista con dos'); pg.fill('[type=search]', 'puesto de EJEMPLO'); ok(pg.locator('.item').count() == 2, 'buscar'); pg.fill('[type=search]', '')
    pg.locator('.chips button', has_text='Apto 1').first.click(); ok(pg.locator('.item').count() == 1, 'filtro'); pg.locator('.chips button').first.click()

    # ajustes y copias
    pg.click('[aria-label=Ajustes]'); foto('8-ajustes')
    ok(pg.input_value('#lpuesto') == 'Puesto de ejemplo', 'el puesto queda en la lista de la empresa')
    cop = descarga(lambda: bt('Guardar o enviar copia'), 'copia.json')
    csv = open(descarga(lambda: bt('Lista para Excel'), 'lista.csv'), encoding='utf-8-sig', newline='').read(); ok(csv.count('\r\n') == 2 and '"Apto"' in csv, 'lista para Excel')
    pg.wait_for_selector('button:has-text("Hoja en blanco"):enabled'); descarga(lambda: bt('Hoja en blanco para imprimir'), 'en-blanco.pdf')
    # «toca evaluar» y archivo de otro móvil
    j = json.load(open(cop)); hoy = datetime.date.today()
    x = json.loads(json.dumps(j['evals'][0])); x.update(id='a' * 20, nombre='Otra <img src=x onerror=alert(1)>', num='0002', fecha='2026-01-10', prox='2026-02-10', obs='Observación muy larga. ' * 200)
    for n in x['niv']: n['f'] = n['f'] and '2026-01-05'
    malo = {'id': 'x', 'nombre': 'malo'}
    m = os.path.join(CAP, 'otro.json'); json.dump({**j, 'evals': j['evals'] + [x, malo]}, open(m, 'w'))
    pg.set_input_files('#archivo', m); pg.wait_for_selector('text=Evaluaciones añadidas: 1'); ok(True, 'juntar la copia de otro móvil sin duplicar')
    pg.click('[aria-label="Volver al registro"]'); pg.locator('.chips button', has_text='Toca evaluar 1').click(); ok(pg.locator('.item .toca').count() == 1, 'toca evaluar')
    sec = lambda n: pg.locator('.tabs button:not(.mas)').nth(n).click()
    sec(1); ok(pg.locator('.item').count() == 2, 'operarios: uno por persona'); foto('9-operarios')
    pg.fill('[type=search]', '0001'); ok(pg.locator('.item').count() == 1, 'buscar operario por nº'); pg.locator('.item').click()
    ok('Evaluaciones anteriores' in pg.locator('#pant').inner_text() and pg.locator('.item').count() == 2, 'historial del operario'); foto('10-operario'); pg.click('[aria-label=Volver]')
    sec(2); pg.fill('[type=search]', 'ejemplo'); ok('1 de 2 aptos' in pg.locator('.item').inner_text(), 'puestos: 1 de 2 aptos'); foto('11-puestos')
    sec(3); t = pg.locator('.kpis').inner_text(); ok('50 %' in t and '4,0' in t and 'en 1 puesto' in t, 'KPI: 50 % aptos y nivel medio 4,0'); foto('12-kpi')
    pg.locator('button.bar').first.click(); ok(pg.locator('.item').count() == 3, 'del KPI al puesto, con su historial')
    pg.goto(URL + '#'); pg.locator('.chips button', has_text='Toca evaluar 1').click()
    pg.locator('.item').click(); pg.wait_for_selector('text=Guardar PDF'); descarga(lambda: bt('Guardar PDF'), 'evaluacion-larga.pdf')
    bt('Corregir (borra las firmas)'); pg.click('#dpSi'); pg.wait_for_selector('.pasos'); paso(4); ok(pg.locator('.firma img').count() == 0, 'corregir borra las firmas')
    bt('Eliminar esta evaluación'); pg.click('#dpSi'); pg.wait_for_selector('text=Evaluación eliminada')
    # sin cobertura
    pg.evaluate('navigator.serviceWorker.ready'); pg.wait_for_timeout(500); ctx.set_offline(True); pg.goto(URL); pg.wait_for_selector('.item'); ok(pg.locator('.item').count() == 2, 'funciona sin cobertura y lo eliminado no vuelve'); ctx.set_offline(False)
    ancho = lambda: pg.evaluate('document.documentElement.scrollWidth <= innerWidth')
    pg.set_viewport_size({'width': 320, 'height': 600})
    for i in range(3, -1, -1): pg.locator('.tabs button:not(.mas)').nth(i).click(); ok(ancho(), f'sección {i + 1} cabe a 320')
    abre('Operario'); ok(ancho(), 'cabe en un móvil pequeño')
    bt('Nueva evaluación de seguimiento'); pg.wait_for_selector('.pasos')
    for i in range(5): paso(i); ok(ancho(), f'paso {i + 1} cabe a 320')
    # fluidez y navegación
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.goto(URL + '#'); pg.reload(); pg.wait_for_selector('.item'); n = pg.evaluate('E.length')
    pg.click('.mas'); pg.wait_for_selector('.pasos'); pg.click('.redondo'); ok(pg.evaluate('E.length') == n, 'una nueva sin tocar no se queda en la lista')
    pg.locator('.tabs button:not(.mas)').nth(1).click(); pg.locator('.item').first.click(); pg.locator('.item').first.click(); pg.wait_for_selector('text=Datos generales'); pg.click('.redondo'); ok(pg.evaluate('location.hash').startswith('#operarios/'), 'volver lleva a donde estabas')
    pg.goto(URL + '#'); pg.click('.mas'); pg.locator('[data-k=nombre]').press_sequentially('operario'); pg.locator('.suge button').first.click(); pon('puesto', 'Puesto de ejemplo'); pg.locator('[data-k=linea]').focus(); pg.locator('#ya .aviso li button').first.click(); pg.wait_for_selector('dl'); pg.click('.redondo'); ok(pg.input_value('[data-k=puesto]') == 'Puesto de ejemplo', 'de la evaluación anterior se vuelve a la que se estaba haciendo'); pg.click('.redondo'); ok(pg.locator('.hero').count() == 1, 'y de ahí al registro')
    pg.locator('.item', has_text='Sin terminar').click(); pg.locator('[data-k=nombre]').press('Enter'); ok(pg.evaluate('document.activeElement.dataset.k') == 'num', 'Intro pasa al campo siguiente'); bt('Otro'); pg.fill('[data-k=turno]', 'Noche'); ok(pg.evaluate("E.find(r => r.estado === 'abierta').turno") == 'Noche', 'otro turno')
    paso(2); bt('3'); ok(pg.locator('.op button.si.on').count() == 3 and pg.locator('.op button.no.on').count() == 2, 'el nivel se marca de un toque'); foto('20-nivel')
    ayer = str(datetime.date.today() - datetime.timedelta(days=1)); paso(0); pg.fill('[data-k=fecha]', ayer); pg.locator('[data-k=fecha]').blur(); ok(pg.evaluate("E.find(r => r.estado === 'abierta').niv[0].f") == ayer, 'al cambiar la fecha, los niveles van con ella'); foto('21-datos')
    paso(4); bt('PDF sin cerrar'); pg.wait_for_selector('text=Guardar PDF'); ok(True, 'PDF sin cerrar'); foto('22-firmas'); bt('Eliminar esta evaluación'); pg.click('#dpSi'); pg.wait_for_selector('.hero')
    # buscar por el principio de cada palabra
    ok(pg.evaluate('''(() => { const v = [{n: 'Pepito Grillo', p: 'Flejado'}, {n: 'José Pérez', p: 'Carretilla'}, {n: 'Ana', p: 'Operario de línea'}], b = q => busqueda(v, q, x => [x.n, x.p]).map(x => x.n).join();
      return [b('pe'), b('PEPI'), b('perez jo'), b('fle'), b('illo'), b('zzz')].join('|'); })()''') == 'Pepito Grillo,José Pérez|Pepito Grillo|José Pérez|Pepito Grillo|Pepito Grillo|', 'con «pe» sale Pepito')
    # sugerencias, operario ya evaluado y cerrar con huecos en blanco
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.goto(URL + '#'); pg.reload(); n0 = pg.evaluate('actuales().length'); pg.evaluate('empezar()'); pg.wait_for_selector('.pasos')
    pg.locator('[data-k=nombre]').press_sequentially('operario de'); foto('16-sugerencia'); pg.locator('.suge button').first.click()
    ok(pg.input_value('[data-k=num]') == '0001' and pg.locator('.suge button').count() == 0 and 'otros puestos' in pg.inner_text('#ya'), 'al tocar un nombre guardado se rellena y dice dónde está evaluado')
    pg.locator('[data-k=puesto]').press_sequentially('ejem'); pg.locator('.suge button').first.click()
    ok(pg.input_value('[data-k=linea]') == 'Línea 1' and 'Ya está evaluado en este puesto' in pg.inner_text('#ya'), 'el puesto guardado rellena la línea y avisa de que ya está evaluado'); foto('17-ya')
    bt('Seguir desde esa evaluación'); ok(pg.evaluate("(r => r.tipo + r.niv.filter(n => n.r === 'si').length)(E.at(-1))") == 'Seguimiento5', 'sigue desde la anterior con sus niveles')
    pon('num', ''); pon('puesto', 'Puesto nuevo'); pg.locator('[data-k=linea]').focus(); pg.fill('[data-k=linea]', ''); paso(3); pg.click('.res.form'); paso(4); foto('18-blancos')
    ok(pg.locator('#faltan').count() == 0 and 'Nº de empleado' in pg.inner_text('.aviso.azul') and 'Conocimientos sin contestar: 1, 2, 3, 4, 5' in pg.inner_text('.aviso.azul'), 'dice lo que queda en blanco')
    firma(0); firma(0); bt('Cerrar evaluación'); pg.wait_for_selector('text=Guardar PDF'); ok(pg.evaluate('E.at(-1).estado') == 'cerrada' and pg.locator('dl div > b', has_text='—').count() == 5, 'se cierra con huecos y no salen como No'); descarga(lambda: bt('Guardar PDF'), 'con-huecos.pdf')
    ok(pg.evaluate('actuales().length') == n0 + 1 and pg.evaluate('new Set(actuales().map(claveOp)).size') == 1, 'sin nº sigue siendo el mismo operario')
    ok(pg.evaluate("sanea(JSON.parse(JSON.stringify(E.at(-1)))).estado") == 'cerrada', 'con huecos sigue cerrada al pasar a otro móvil'); pg.goto(URL + '#kpi'); pg.wait_for_selector('.kpis'); pg.set_viewport_size({'width': 320, 'height': 600})
    # tabla de polivalencia
    g = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block').new_page(); g.set_default_timeout(5000); g.on('pageerror', lambda e: errs.append(str(e))); g.goto(URL); g.wait_for_selector('.vacio')
    g.evaluate('''() => { const gente = ['Ana Ejemplo', 'Bruno Ejemplo', 'Carla de Ejemplo Larguísimo', 'Darío Ejemplo', 'Elena Ejemplo', 'Pepito Ejemplo'];
      gente.forEach((n, o) => ['Flejado', 'Carretilla', 'Secuenciación línea 1', 'Recepción', 'Expedición de embalajes', 'Limpieza', 'Reparación'].forEach((p, i) => { const v = (o * 3 + i * 2) % 7; if (v > 5) return;
        const r = crear(); Object.assign(r, {nombre: n, num: '10' + o, puesto: p, centro: 'Centro', turno: o % 2 ? 'B' : 'A', evaluador: 'Ev', res: v === 5 ? 'apto' : v ? 'form' : 'noap', estado: 'cerrada', prox: v === 2 ? '2026-01-01' : ''});
        r.con.forEach(c => c.r = 'si'); r.niv.forEach((x, j) => { x.r = j < v ? 'si' : 'no'; }); E.push(r); })); ir('operarios'); }''')
    g.get_by_role('button', name='Tabla de polivalencia').click(); g.wait_for_selector('.tabla'); g.screenshot(path=os.path.join(CAP, '23-tabla.png'), full_page=True)
    ok(g.locator('.tabla tbody tr').count() == 6 and g.locator('.tabla thead button').count() == 7 and g.evaluate("[...document.querySelectorAll('.tabla tfoot td')].map(t => +t.textContent).join() === polivalencia().pus.map(p => E.filter(r => r.puesto === p.n && nivelDe(r) > 2 && r.res !== 'noap').length).join()"), 'tabla: operarios, puestos y cuántos trabajan solos')
    g.get_by_role('button', name='Flejado', exact=True).click(); ok(g.evaluate("(v => v.join() === v.slice().sort((a, b) => b - a).join())([...document.querySelectorAll('.tabla tbody tr')].map(t => parseInt((t.children[3].querySelector('button') || {textContent: '-1'}).textContent)))") and g.evaluate("document.querySelectorAll('.tabla thead th')[3].textContent") == 'Flejado', 'al tocar un puesto salen primero los mejores')
    g.select_option('[aria-label="Filtrar por turno"]', 'a'); ok(g.locator('.tabla tbody tr').count() == 3, 'filtro por turno'); g.select_option('[aria-label="Filtrar por turno"]', '')
    g.locator('.tabla td button').first.click(); g.wait_for_selector('dl'); g.click('.redondo'); ok(g.locator('.tabla').count() == 1, 'de la celda a la evaluación y vuelta')
    ok(g.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'la tabla no descuadra la pantalla'); bt2 = lambda t: g.get_by_role('button', name=t, exact=True).click(); bt2('Hacer PDF de la tabla'); g.wait_for_selector('text=Guardar PDF')
    with g.expect_download() as d: bt2('Guardar PDF')
    d.value.save_as(os.path.join(CAP, 'tabla.pdf')); ok(b'/MediaBox [0 0 841.89 595.28]' in open(os.path.join(CAP, 'tabla.pdf'), 'rb').read(), 'PDF apaisado')
    g.evaluate("window.print = () => { window._imp = document.querySelectorAll('#papel img').length; }"); bt2('Imprimir'); g.wait_for_function('window._imp === 1'); g.pdf(path=os.path.join(CAP, 'tabla-impresa.pdf'), prefer_css_page_size=True, print_background=True)
    ok(open(os.path.join(CAP, 'tabla-impresa.pdf'), 'rb').read().count(b'/Type /Page\n') == 1, 'se imprime en una hoja'); g.evaluate("dispatchEvent(new Event('afterprint'))")
    # muchos operarios y puestos: varias hojas
    ok(g.evaluate('''async () => { for (let o = 0; o < 45; o++) for (let i = 0; i < 24; i++) { const r = crear(); Object.assign(r, {nombre: 'Op ' + o, num: '9' + o, puesto: 'Puesto ' + i, res: 'form', estado: 'cerrada'}); E.push(r); } memo = {}; return (await hojasTabla()).length; }''') >= 6, 'si no cabe, sigue en más hojas'); g.context.close()
    # pasar la app
    pg.goto(URL + '#pasar'); pg.wait_for_function("(document.querySelector('#pant img') || {}).naturalWidth > 200"); pg.evaluate("void (navigator.share = async d => { window._txt = d.text; })")
    bt('Enviar por WhatsApp u otra app'); ok('/propuestas-mejora/competencias/' in pg.evaluate('window._txt') and ancho(), 'pasar la app: QR y mensaje con el enlace'); pg.set_viewport_size({'width': 390, 'height': 844}); foto('14-pasar')
    # firmar con el dedo, dentro de Mis apps, y tocar Guardar enseguida
    tc = b.new_context(viewport={'width': 440, 'height': 894}, has_touch=True, is_mobile=True, service_workers='block'); t = tc.new_page(); t.set_default_timeout(5000); t.on('pageerror', lambda e: errs.append(str(e)))
    t.goto(URL.replace('competencias/', 'escritorio/?abrir=competencias')); f = t.frame_locator('iframe'); f.locator('.hero').wait_for(); fr = [x for x in t.frames if '/competencias/' in x.url][0]; t.wait_for_timeout(500)
    fr.evaluate('''() => { const r = crear(); Object.assign(r, {nombre: 'Prueba', num: '1', puesto: 'P', linea: 'L', turno: 'A', centro: 'C', evaluador: 'Ev', tipo: 'Inicial', res: 'form'});
      r.con.forEach(c => c.r = 'si'); r.niv.forEach((n, i) => { n.r = i ? 'no' : 'si'; n.f = i ? '' : r.fecha; }); E.push(r); cambia(r); ir('e/' + r.id + '/4'); }''')
    cdp = tc.new_cdp_session(t); toca = lambda k, p: cdp.send('Input.dispatchTouchEvent', {'type': k, 'touchPoints': p})
    f.locator('.firma .mini').first.tap(); f.locator('#dfOk').tap(); ok('Falta la firma' in f.locator('#dfP').inner_text(), 'guardar sin firmar lo dice dentro de la ventana')
    for k in range(2):
        if k: f.locator('.firma .mini').first.tap()
        q = f.locator('#lienzo').bounding_box(); P = lambda j: [{'x': q['x'] + 40 + j * 25, 'y': q['y'] + 80 + j % 2 * 40}]
        toca('touchStart', P(0)); [toca('touchMove', P(j)) for j in range(1, 10)]; toca('touchEnd', []); f.locator('#dfOk').tap(); t.wait_for_timeout(200)
    ok(fr.evaluate('Object.keys(E[0].firmas).join()') == 'ev,op', 'firmar con el dedo y guardar enseguida'); f.get_by_role('button', name='Cerrar evaluación').tap(); t.wait_for_timeout(200); ok(fr.evaluate('E[0].estado') == 'cerrada', 'y cerrar'); t.screenshot(path=os.path.join(CAP, '15-dedo.png'))
    # iPhone: un solo botón, que abre el menú de compartir con el PDF
    ip = b.new_context(viewport={'width': 390, 'height': 844}, user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)').new_page(); ip.set_default_timeout(5000)
    ip.add_init_script("navigator.canShare = () => true; navigator.share = async d => { window._env = d.files[0].name + ' ' + d.files[0].type; };")
    ip.goto(URL + '#ajustes'); ip.set_input_files('#archivo', cop); ip.wait_for_selector('text=Evaluaciones añadidas'); ip.goto(URL + '#'); ip.locator('.item').first.click()
    ip.get_by_role('button', name='Enviar, guardar o imprimir PDF').click(); ok(ip.evaluate('window._env').endswith('.pdf application/pdf'), 'en el iPhone comparte el PDF'); ip.screenshot(path=os.path.join(CAP, '13-iphone.png'))
    ok(not errs, 'sin errores de JavaScript ' + str(errs)); b.close()
print('\nFALLOS: ' + str(fallos) if fallos else '\nTodo bien'); sys.exit(bool(fallos))
