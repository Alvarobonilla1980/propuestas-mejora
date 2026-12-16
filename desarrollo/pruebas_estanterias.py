#!/usr/bin/env python3
"""Pruebas de «Reparación de estanterías». Uso: python3 desarrollo/pruebas_estanterias.py
Deja capturas en desarrollo/capturas_estanterias/ (no se suben)."""
import os, sys, threading, http.server, functools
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

with sync_playwright() as p:
    b = p.chromium.launch(**({'executable_path': '/opt/pw-browsers/chromium'} if os.path.exists('/opt/pw-browsers/chromium') and os.path.isfile('/opt/pw-browsers/chromium') else {})); ctx = b.new_context(viewport={'width': 390, 'height': 844})
    pg = ctx.new_page(); errores = []; pg.on('pageerror', lambda e: errores.append(str(e)))
    pg.goto(URL); pg.wait_for_selector('#listaPend .item')
    pas = pg.eval_on_selector_all('#listaPend .pasillo h2', 'e => e.map(x => x.textContent.replace("Pasillo ", ""))')
    print('Pasillos:', ' '.join(pas))
    esperado = ['KK', 'JJ', 'II', 'HH', 'FF', 'EE', 'DD', 'BB', 'AA', 'E', 'K', 'M', 'N', 'O', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'Edif. 4W']
    ok(pas == esperado, 'orden de pasillos KK→AA, luego A→Z, al final Edif. 4W')
    ok(pg.locator('#listaPend .item').count() == 88, '88 daños pendientes')
    ok(pg.text_content('#nPend') == '88' and pg.text_content('#nRojo') == '51', 'contadores 88 / 51 en rojo')
    kk = pg.eval_on_selector_all('#listaPend .item .ub', 'e => e.slice(0,3).map(x => x.childNodes[0].textContent)')
    ok(kk == ['KK 3-2', 'KK 6-2', 'KK 6-2'], 'KK ordenado por número: ' + str(kk))
    pg.screenshot(path=os.path.join(CAP, '1_pendientes.png'))
    # reparar KK 3-2 con foto
    pg.locator('#listaPend .item').first.locator('.btnok').click()
    pg.set_input_files('#fCamara', FOTO); pg.wait_for_selector('#prev.on')
    pg.fill('#hNota', 'Diagonal cambiada')
    pg.screenshot(path=os.path.join(CAP, '2_hoja.png'))
    pg.click('#hOk'); pg.wait_for_timeout(500)
    ok(pg.locator('#listaPend .item').count() == 87, 'sale de pendientes')
    ok(pg.text_content('#nRep') == '1', 'cuenta 1 reparada')
    # reparar otra sin foto y deshacer
    pg.locator('#listaPend .item').first.locator('.btnok').click(); pg.click('#hOk'); pg.wait_for_timeout(500)
    ok(pg.locator('#listaPend .item').count() == 86, 'segunda reparada')
    pg.click('#avisoDeshacer'); pg.wait_for_timeout(300)
    ok(pg.locator('#listaPend .item').count() == 87, 'deshacer la devuelve a pendientes')
    # recargar: se guarda
    pg.reload(); pg.wait_for_selector('#listaPend .item')
    ok(pg.locator('#listaPend .item').count() == 87, 'se guarda al recargar')
    pg.click('.tabs button[data-tab=rep]')
    ok(pg.locator('#listaRep .item').count() == 1 and pg.locator('#listaRep img.foto').count() == 1, 'reparadas con foto')
    ok('Diagonal cambiada' in pg.text_content('#listaRep'), 'nota visible')
    pg.screenshot(path=os.path.join(CAP, '3_reparadas.png'))
    # filtros y búsqueda
    pg.click('.tabs button[data-tab=pend]'); pg.click('.chip[data-r=VERDE]')
    ok(pg.locator('#listaPend .item').count() == 6, 'filtro verde: 6')
    pg.click('.chip[data-r=""]'); pg.fill('#buscar', 't 14')
    ok(pg.locator('#listaPend .item').count() == 2, 'buscar "t 14": 2')
    pg.fill('#buscar', '')
    # volver a pendientes
    pg.once('dialog', lambda d: d.accept())
    pg.click('.tabs button[data-tab=rep]'); pg.locator('#listaRep .btnok').first.click(); pg.click('#hVolver'); pg.wait_for_timeout(300)
    ok(pg.locator('#listaRep .item').count() == 0 and pg.text_content('#nPend') == '88', 'volver a pendientes')
    ok(not errores, 'sin errores de JavaScript ' + str(errores))
    b.close()
srv.shutdown()
print('\n' + ('TODO BIEN' if not fallos else f'{len(fallos)} FALLO(S)')); sys.exit(1 if fallos else 0)
