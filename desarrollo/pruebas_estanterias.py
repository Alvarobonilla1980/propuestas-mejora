#!/usr/bin/env python3
"""Pruebas de «Reparación de estanterías». Uso: python3 desarrollo/pruebas_estanterias.py
Deja capturas en desarrollo/capturas_estanterias/ (no se suben)."""
import os, sys, base64, threading, http.server, functools
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAP = os.path.join(RAIZ, 'desarrollo', 'capturas_estanterias'); os.makedirs(CAP, exist_ok=True)
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=RAIZ)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
h = functools.partial(H, directory=RAIZ)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/estanterias/'
fallos = []
def ok(c, m): print(('OK   ' if c else 'FALLO ') + m); c or fallos.append(m)

# foto de prueba
from PIL import Image
FOTO = os.path.join(CAP, 'foto.jpg'); Image.new('RGB', (800, 600), (200, 120, 40)).save(FOTO)

SRV = 'https://certificados-iphone.alvarobonilla1980.workers.dev'
import json, base64, re
S = {'clave': '7CQZD9FS3D', 'r': {}, 'caido': False}
CORS = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, x-equipo', 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'}
def servidor(route):
    q = route.request; ruta = q.url[len(SRV):]
    if S['caido']: return route.abort()
    if q.method == 'OPTIONS': return route.fulfill(status=204, headers=CORS)
    js = lambda o, st=200: route.fulfill(status=st, headers={**CORS, 'content-type': 'application/json'}, body=json.dumps(o))
    if (q.headers.get('x-equipo') or '').upper() != S['clave']: return js({'error': 'código'}, 401)
    if ruta == '/est': return js({'r': [{'id': k, **{x: v[x] for x in v if x != 'img'}} for k, v in S['r'].items()]})
    m = re.match(r'^/est/([rf])/(e\d+)$', ruta)
    if m and m[1] == 'f':
        v = S['r'].get(m[2])
        return route.fulfill(status=200, headers={**CORS, 'content-type': 'image/jpeg'}, body=v['img']) if v and v.get('img') else js({}, 404)
    if m and q.method == 'DELETE': S['r'].pop(m[2], None); return js({'ok': True})
    if m and q.method == 'PUT':
        d = json.loads(q.post_data); viejo = S['r'].get(m[2], {})
        img = viejo.get('img') if d.get('foto') == 'igual' else (base64.b64decode(d['foto']) if d.get('foto') else None)
        S['r'][m[2]] = {'fecha': d['fecha'], 'nota': d.get('nota', ''), 'quien': d.get('quien', ''), 'hecho': d['hecho'], 'foto': 1 if img else 0, 'img': img}
        return js({'ok': True})
    return js({}, 404)

def codigo(pg, c):   # escribe el código personal en su ventana
    pg.wait_for_selector('#veloPin.on'); pg.fill('#pinIn', c); pg.click('#pinOk'); pg.wait_for_timeout(250)
    if c in ('0000', '1214') and pg.locator('#veloPin.on').count(): pg.click('#pinNo')
PIN_H = 'b022d38fdf81313763b919eed8d33dd283ba6fe464053204ac249701030e6077'  # sha256('est:2580')

with sync_playwright() as p:
    b = p.chromium.launch(**({'executable_path': '/opt/pw-browsers/chromium'} if os.path.exists('/opt/pw-browsers/chromium') and os.path.isfile('/opt/pw-browsers/chromium') else {})); ctx = b.new_context(viewport={'width': 390, 'height': 844})
    ctx.route(SRV + '/**', servidor)
    pg = ctx.new_page(); errores = []; pg.on('pageerror', lambda e: errores.append(str(e)))
    pg.goto(URL); pg.wait_for_selector('#veloNom.on')
    ok(True, 'la primera vez pide el nombre')
    pg.screenshot(path=os.path.join(CAP, '0_nombre.png'))
    pg.click('#nomOk'); ok(pg.locator('#veloNom.on').count() == 1, 'sin nombre no deja entrar')
    pg.fill('#nomIn', 'Operario A'); pg.click('#nomOk')
    ok(pg.locator('#veloNom.on').count() == 1 and 'código' in pg.text_content('#nomErr'), 'sin código no deja entrar')
    pg.fill('#nomPin', '2580'); pg.fill('#nomPin2', '2581'); pg.click('#nomOk')
    ok(pg.locator('#veloNom.on').count() == 1 and 'iguales' in pg.text_content('#nomErr'), 'si no repite bien el código avisa')
    pg.fill('#nomPin2', '2580'); pg.click('#nomOk'); pg.wait_for_timeout(200)
    ok(pg.locator('#veloNom.on').count() == 0 and pg.evaluate('localStorage.est_pin') == PIN_H, 'con nombre y código entra (el código se guarda cifrado)')
    pg.wait_for_selector('#listaPend .item')
    pas = pg.eval_on_selector_all('#listaPend .pasillo h2', 'e => e.map(x => x.textContent.replace("Pasillo ", ""))')
    print('Pasillos:', ' '.join(pas))
    esperado = ['KK', 'JJ', 'II', 'HH', 'FF', 'EE', 'DD', 'BB', 'AA', 'E', 'K', 'M', 'N', 'O', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'Edif. 4W']
    ok(pas == esperado, 'orden de pasillos KK→AA, luego A→Z, al final Edif. 4W')
    ok(pg.locator('#listaPend .item').count() == 87, '87 daños pendientes')
    ok(pg.text_content('#nPend') == '87' and pg.text_content('#nRojo') == '51', 'contadores 87 / 51 en rojo')
    kk = pg.eval_on_selector_all('#listaPend .item .ub', 'e => e.slice(0,3).map(x => x.childNodes[0].textContent)')
    ok(kk == ['KK 3-2', 'KK 6-2', 'JJ 4-2'], 'KK sin repetir el KK 6-2 del papel: ' + str(kk))
    pg.screenshot(path=os.path.join(CAP, '1_pendientes.png'))
    # reparar KK 3-2 con foto
    pg.locator('#listaPend .item').first.locator('.btnok').click()
    pg.set_input_files('#fCamara', FOTO); pg.wait_for_selector('#prev.on')
    pg.fill('#hNota', 'Diagonal cambiada')
    pg.screenshot(path=os.path.join(CAP, '2_hoja.png'))
    pg.click('#hOk'); pg.wait_for_timeout(500)
    ok(pg.locator('#listaPend .item').count() == 86, 'sale de pendientes')
    ok(pg.text_content('#nRep') == '1', 'cuenta 1 reparada')
    # reparar otra sin foto
    pg.locator('#listaPend .item').first.locator('.btnok').click(); pg.click('#hOk'); pg.wait_for_timeout(500)
    ok(pg.locator('#listaPend .item').count() == 85, 'segunda reparada')
    ok(pg.locator('#aviso button').count() == 0 and 'reparada' in pg.text_content('#aviso'), 'el aviso de abajo ya no tiene «Deshacer»')
    pg.click('.tabs button[data-tab=rep]'); pg.locator('#listaRep .btnok').first.click()
    pg.click('#hVolver'); pg.wait_for_selector('#veloPin.on'); pg.fill('#pinIn', '1214'); pg.click('#pinOk'); pg.wait_for_timeout(250)
    ok('incorrecto' in pg.text_content('#pinErr'), 'el 1214 ya no vale: cada uno su código')
    pg.screenshot(path=os.path.join(CAP, '12_codigo.png'))
    pg.click('#pinNo')
    ok(pg.locator('#listaPend .item').count() == 85, 'volver a pendientes con código malo no hace nada')
    if pg.locator('#velo.on').count(): pg.click('#hCancel')
    pg.click('.tabs button[data-tab=pend]')
    # recargar: se guarda
    pg.reload(); pg.wait_for_selector('#listaPend .item')
    ok(pg.locator('#listaPend .item').count() == 85, 'se guarda al recargar')
    pg.click('.tabs button[data-tab=rep]')
    ok(pg.locator('#listaRep .item').count() == 2 and pg.locator('#listaRep img.foto').count() == 1, 'reparadas: 2, una con foto')
    ok('Diagonal cambiada' in pg.text_content('#listaRep'), 'nota visible')
    pg.screenshot(path=os.path.join(CAP, '3_reparadas.png'))
    # filtros y búsqueda
    pg.click('.tabs button[data-tab=pend]'); pg.click('.chip[data-r=VERDE]')
    ok(pg.locator('#listaPend .item').count() == 6, 'filtro verde: 6')
    pg.click('.chip[data-r=""]'); pg.fill('#buscar', 't 14')
    ok(pg.locator('#listaPend .item').count() == 2, 'buscar "t 14": 2')
    pg.fill('#buscar', '')
    # compartir
    pg.evaluate('window.__comp = []; navigator.share = d => { window.__comp.push({text: d.text || "", files: (d.files || []).map(f => f.name)}); return Promise.resolve(); }; navigator.canShare = () => true')
    pg.click('.tabs button[data-tab=rep]'); pg.click('#compartir'); pg.wait_for_selector('#veloC.on')
    pg.screenshot(path=os.path.join(CAP, '9_compartir.png'))
    ok('(1)' in pg.text_content('#cFotos'), 'cuenta las fotos a enviar')
    pg.click('#cTexto'); pg.wait_for_timeout(200)
    pg.click('#compartir'); pg.click('#cFotos'); pg.wait_for_timeout(200)
    c = pg.evaluate('window.__comp')
    ok(len(c) == 2 and 'Estanterías reparadas (2)' in c[0]['text'] and 'KK 3-2' in c[0]['text'] and c[1]['files'] == ['reparada_KK_3-2.jpg'], 'envía la lista y luego las fotos: ' + str(c))
    # enviar una sola reparada (con su foto)
    pg.locator('#listaRep .item:has-text("KK 3-2") .btnok').first.click(); pg.wait_for_selector('#velo.on')
    ok(pg.is_visible('#hEnviar'), 'en una reparada sale «Enviar esta reparada»')
    pg.screenshot(path=os.path.join(CAP, '14_enviar_una.png'))
    pg.click('#hEnviar'); pg.wait_for_timeout(200); c = pg.evaluate('window.__comp')
    ok(len(c) == 3 and 'KK 3-2' in c[2]['text'] and 'Reparada el' in c[2]['text'] and 'Operario A' in c[2]['text'] and c[2]['files'] == ['reparada_KK_3-2.jpg'], 'envía esa reparada con su foto: ' + str(c[-1:]))
    pg.click('#hCancel')
    pg.click('.tabs button[data-tab=pend]'); pg.locator('#listaPend .btnok').first.click(); pg.wait_for_selector('#velo.on')
    ok(not pg.is_visible('#hEnviar'), 'en una pendiente no sale «Enviar»'); pg.click('#hCancel'); pg.click('.tabs button[data-tab=rep]')
    pg.evaluate('() => { navigator.share = d => { window.__pdf = d.files[0]; return Promise.resolve(); }; }')
    pg.click('#compartir'); pg.click('#cPdf'); pg.wait_for_function('document.querySelector("#cPdf").textContent.includes("Enviar el informe")', timeout=20000)
    pg.click('#cPdf'); pg.wait_for_timeout(300)
    info = pg.evaluate('(async () => { const f = window.__pdf; const b = new Uint8Array(await f.arrayBuffer()); return {name: f.name, size: f.size, head: String.fromCharCode(...b.slice(0, 8)), b64: btoa(Array.from(b, c => String.fromCharCode(c)).join(""))}; })()')
    ok(info['name'].startswith('informe_estanterias_') and info['head'].startswith('%PDF'), 'informe PDF: ' + info['name'] + ' ' + str(info['size']) + ' bytes')
    open(os.path.join(CAP, 'informe.pdf'), 'wb').write(base64.b64decode(info['b64']))
    pg.evaluate('delete navigator.share'); pg.evaluate('navigator.share = undefined')
    pg.click('#compartir'); pg.click('#cCopiar'); pg.wait_for_timeout(200)
    ok('Copiado' in pg.text_content('#aviso'), 'copiar la lista')
    pg.click('.tabs button[data-tab=pend]')
    # volver a pendientes
    pg.click('.tabs button[data-tab=rep]')
    while pg.locator('#listaRep .btnok').count():
        pg.locator('#listaRep .btnok').first.click(); pg.click('#hVolver'); codigo(pg, '2580'); pg.wait_for_timeout(300)
    ok(pg.locator('#listaRep .item').count() == 0 and pg.text_content('#nPend') == '87', 'volver a pendientes con el código')
    ok(not errores, 'sin errores de JavaScript ' + str(errores))

    # ---------- Dos móviles con la misma lista ----------
    S['r'].clear()
    cA, cB = [b.new_context(viewport={'width': 390, 'height': 844}) for _ in range(2)]
    for c, n in ((cA, 'Operario A'), (cB, 'Operario B')):
        c.route(SRV + '/**', servidor); c.add_init_script(f"localStorage.est_quien = '{n}'; localStorage.est_pin = '{PIN_H}'")
    A = cA.new_page(); A.on('pageerror', lambda e: errores.append(str(e)))
    A.goto(URL); A.wait_for_function('document.querySelector("#estado").textContent.includes("al día")')
    ok(A.locator('#veloNom.on').count() == 0, 'con nombre guardado no lo vuelve a pedir')
    A.locator('#listaPend .item').first.locator('.btnok').click()
    ok(A.input_value('#hQuien') == 'Operario A', 'pone el nombre solo')
    A.set_input_files('#fCamara', FOTO); A.wait_for_selector('#prev.on'); A.click('#hOk')
    A.wait_for_function('document.querySelector("#estado").textContent.includes("al día") && !document.querySelector("#estado").textContent.includes("enviando")')
    for _ in range(50):
        if 'e2' in S['r']: break
        A.wait_for_timeout(100)
    ok('e2' in S['r'] and S['r']['e2']['foto'] == 1 and S['r']['e2']['quien'] == 'Operario A', 'sube al servidor con foto y nombre, sin poner ningún código')
    B = cB.new_page(); B.on('pageerror', lambda e: errores.append(str(e)))
    B.goto(URL); B.wait_for_function('document.querySelector("#estado").textContent.includes("al día")')
    ok(B.locator('#listaPend .item').count() == 86, 'el otro móvil ve la misma lista (86 pendientes)')
    B.click('.tabs button[data-tab=rep]'); B.wait_for_selector('#listaRep img.foto')
    ok('Operario A' in B.text_content('#listaRep'), 'y quién la reparó, con la foto')
    B.screenshot(path=os.path.join(CAP, '5_otro_movil.png'))
    # sin conexión
    B.click('.tabs button[data-tab=pend]'); S['caido'] = True
    B.locator('#listaPend .item').first.locator('.btnok').click(); B.click('#hOk')
    B.wait_for_function('document.querySelector("#estado").textContent.includes("Sin conexión")')
    ok('1 cambio' in B.text_content('#estado'), 'sin conexión: se queda guardado para enviar')
    S['caido'] = False; B.evaluate('dispatchEvent(new Event("online"))')
    B.wait_for_function('document.querySelector("#estado").textContent.includes("al día")'); B.wait_for_timeout(300)
    ok(len(S['r']) == 2 and any(v['quien'] == 'Operario B' for v in S['r'].values()), 'al volver la conexión se envía con su nombre')
    A.reload(); A.wait_for_function('document.querySelector("#estado").textContent.includes("al día")')
    ok(A.locator('#listaPend .item').count() == 85, 'el primer móvil ve la de su compañero')
    # añadir un daño nuevo (con código)
    A.click('#bNuevo'); codigo(A, '0000')
    ok(A.locator('#veloN.on').count() == 0, 'añadir con código malo no abre')
    A.click('#bNuevo'); codigo(A, '2580'); A.wait_for_selector('#veloN.on')
    A.select_option('#nPasillo', 'T'); A.fill('#nUb', '9-2'); A.click('#nColor button[data-r=ROJO]')
    A.fill('#nObs', 'Puntal golpeado'); A.set_input_files('#nCamara', FOTO); A.wait_for_selector('#nPrev.on')
    A.screenshot(path=os.path.join(CAP, '7_nuevo.png'))
    A.click('#nOk'); A.wait_for_timeout(400)
    ok(A.locator('#listaPend .item').count() == 86, 'el daño nuevo sale en pendientes')
    tx = A.eval_on_selector_all('#listaPend .item .ub', 'e => e.map(x => x.childNodes[0].textContent)')
    ok(tx.index('T 9-2') == tx.index('T 8-2') + 1, 'y en su sitio del pasillo T (detrás de T 8-2)')
    A.wait_for_function('document.querySelector("#estado").textContent.includes("al día") && !document.querySelector("#estado").textContent.includes("enviando")'); A.wait_for_timeout(500)
    A.locator('#listaPend .item', has_text='T 9-2').scroll_into_view_if_needed()
    A.screenshot(path=os.path.join(CAP, '8_nuevo_en_lista.png'))
    B.reload(); B.wait_for_function('document.querySelector("#estado").textContent.includes("al día")')
    B.wait_for_selector('#listaPend .item:has-text("T 9-2") img.foto')
    ok('Puntal golpeado' in B.text_content('#listaPend') and 'Operario A' in B.locator('#listaPend .item', has_text='T 9-2').text_content(), 'el otro móvil lo ve con foto y quién lo añadió')
    B.locator('#listaPend .item', has_text='T 9-2').locator('.btnok').click(); B.click('#hOk'); B.wait_for_timeout(400)
    ok(B.locator('#listaPend .item', has_text='T 9-2').count() == 0 and B.locator('#listaRep .item', has_text='T 9-2').count() == 1, 'se puede marcar como reparado')
    B.wait_for_function('document.querySelector("#estado").textContent.includes("al día") && !document.querySelector("#estado").textContent.includes("enviando")'); B.wait_for_timeout(500)
    B.click('.tabs button[data-tab=rep]'); B.locator('#listaRep .item', has_text='T 9-2').locator('.btnok').click()
    B.click('#hEliminar'); codigo(B, '2580')
    B.wait_for_function('document.querySelector("#estado").textContent.includes("al día") && !document.querySelector("#estado").textContent.includes("enviando")'); B.wait_for_timeout(500)
    ok(len(S['r']) == 2 and B.locator('#listaPend .item, #listaRep .item', has_text='T 9-2').count() == 0, 'eliminar con código lo quita de todo')
    B.click('.tabs button[data-tab=pend]')
    # dos fotos en una reparación
    FOTO2 = os.path.join(CAP, 'foto2.jpg'); Image.new('RGB', (800, 600), (40, 110, 200)).save(FOTO2)
    A.locator('#listaPend .item').first.locator('.btnok').click()
    A.set_input_files('#fCamara', FOTO); A.wait_for_selector('#prev.on')
    A.set_input_files('#fGaleria', FOTO2); A.wait_for_selector('#prev2.on')
    ok(A.locator('#botonesFoto').is_hidden(), 'con dos fotos ya no deja poner más')
    A.screenshot(path=os.path.join(CAP, '10_dos_fotos.png'))
    ub2 = A.text_content('#hUb').split(' · ')[1]
    A.click('#hOk'); A.wait_for_timeout(400)
    A.wait_for_function('document.querySelector("#estado").textContent.includes("al día") && !document.querySelector("#estado").textContent.includes("enviando")'); A.wait_for_timeout(500)
    fotos_srv = [k for k, v in S['r'].items() if v['foto']]
    ok(len([k for k in fotos_srv if 100 < int(k[1:]) < 200]) == 1, 'la 2.ª foto sube al servidor aparte: ' + str(sorted(S['r'])))
    A.click('.tabs button[data-tab=rep]')
    ok(A.locator('#listaRep .item', has_text=ub2).locator('.cuantas').count() == 1, 'en reparadas pone «2 fotos»')
    A.screenshot(path=os.path.join(CAP, '11_reparadas_2fotos.png'))
    A.locator('#listaRep .item', has_text=ub2).locator('.fotobox').click()
    ok(A.locator('#visorFotos img').count() == 2, 'al tocar se ven las dos')
    A.click('#visor')
    B.reload(); B.wait_for_function('document.querySelector("#estado").textContent.includes("al día")')
    B.click('.tabs button[data-tab=rep]'); B.wait_for_selector('#listaRep .item:has-text("' + ub2 + '") .cuantas')
    ok(True, 'el otro móvil también ve las dos fotos')
    B.click('.tabs button[data-tab=pend]')
    # quitar la 2.ª foto
    A.locator('#listaRep .item', has_text=ub2).locator('.btnok').click(); A.wait_for_selector('#prev2.on')
    A.click('#quitarFoto2'); A.click('#hOk'); A.wait_for_timeout(400)
    A.wait_for_function('document.querySelector("#estado").textContent.includes("al día") && !document.querySelector("#estado").textContent.includes("enviando")'); A.wait_for_timeout(500)
    ok(not [k for k in S['r'] if 100 < int(k[1:]) < 200], 'al quitar la 2.ª foto se borra del servidor')
    A.click('.tabs button[data-tab=pend]')
    # borrar todo
    A.click('#bAjustes'); A.screenshot(path=os.path.join(CAP, '4_ajustes.png'))
    A.click('#ajBorrar'); codigo(A, '0000')
    ok(len(S['r']) == 3, 'con código malo no borra')
    A.once('dialog', lambda d: d.accept()); A.click('#ajBorrar'); codigo(A, '2580')
    A.wait_for_function('document.querySelector("#estado").textContent.includes("al día") && !document.querySelector("#estado").textContent.includes("enviando")'); A.wait_for_timeout(500)
    ok(len(S['r']) == 0, 'con su código borra todo en el servidor')
    ok(A.locator('#listaPend .item').count() == 87, 'y la lista vuelve a 87 pendientes')
    B.evaluate('Object.values(REP).forEach(r => r.toque = 0)')   # como si hubieran pasado 2 minutos desde que B marcó la suya
    B.evaluate('sincronizar()'); B.wait_for_timeout(800)
    ok(B.locator('#listaPend .item').count() == 87, 'el otro móvil también empieza de cero')
    # quien ya usaba la app (con nombre, sin código) tiene que crearlo
    cC = b.new_context(viewport={'width': 390, 'height': 844}); cC.route(SRV + '/**', servidor)
    cC.add_init_script("if (!sessionStorage.hecho) { localStorage.est_quien = 'Operario C'; sessionStorage.hecho = 1; }")
    C = cC.new_page(); C.on('pageerror', lambda e: errores.append(str(e))); C.goto(URL); C.wait_for_selector('#veloNom.on')
    ok(C.text_content('#nomTit') == 'Crea tu código' and C.input_value('#nomIn') == 'Operario C', 'al que ya la usaba le pide crear su código (con su nombre puesto)')
    C.screenshot(path=os.path.join(CAP, '13_crear_codigo.png'))
    C.fill('#nomPin', '4455'); C.fill('#nomPin2', '4455'); C.click('#nomOk'); C.wait_for_timeout(200)
    C.reload(); C.wait_for_selector('#listaPend .item'); C.wait_for_timeout(300)
    ok(C.locator('#veloNom.on').count() == 0, 'y ya no lo vuelve a pedir')
    # olvidó el código: con el general 1214 pone uno nuevo
    C.click('#bNuevo'); C.wait_for_selector('#veloPin.on'); C.once('dialog', lambda d: d.accept('1214')); C.click('#pinOlvido')
    C.wait_for_selector('#veloNom.on'); C.fill('#nomPin', '7788'); C.fill('#nomPin2', '7788'); C.click('#nomOk'); C.wait_for_timeout(200)
    C.click('#bNuevo'); codigo(C, '7788')
    C.wait_for_selector('#veloN.on'); ok(True, 'si lo olvida, con el código general pone uno nuevo')
    ok(not errores, 'sin errores de JavaScript en los dos móviles ' + str(errores))
    b.close()
srv.shutdown()
print('\n' + ('TODO BIEN' if not fallos else f'{len(fallos)} FALLO(S)')); sys.exit(1 if fallos else 0)
