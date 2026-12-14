#!/usr/bin/env python3
"""Pruebas automáticas de android/index.html («Prueba tu Android») con Playwright.
Ejecutar desde la raíz del repositorio:  python3 desarrollo/pruebas_android.py
(Para usar otro Chrome: CHROME=/ruta/al/chrome python3 desarrollo/pruebas_android.py)
Simula el móvil conectado por cable (desarrollo/adb_simulado.js) y el servidor de certificados.
Comprueba: portada, revisión con cable (firma y clave ADB), paso de datos por QR, certificado y comprobación."""
import asyncio, os, sys, json, re, threading, functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.async_api import async_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'file://' + os.path.join(RAIZ, 'android', 'index.html')
URL_IPHONE = 'file://' + os.path.join(RAIZ, 'iphone', 'index.html')
CAPTURAS = os.environ.get('CAPTURAS')
fallos = []

def comprueba(cond, texto):
    print(('OK   ' if cond else 'FALLO ') + texto)
    if not cond: fallos.append(texto)

def servidor_web():
    # servidor local para que «../android/» y «../iphone/» funcionen como en GitHub Pages
    class Callado(SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Callado, directory=RAIZ))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:%d' % srv.server_address[1]

async def main():
    WEB = servidor_web()
    async with async_playwright() as pw:
        opts = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
        nav = await pw.chromium.launch(**opts)
        errores = []
        almacen = {}
        async def servidor(route):
            req = route.request
            cab = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, x-borrar', 'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS'}
            m = re.search(r'/c/([A-Z0-9]{8})$', req.url)
            if req.method == 'OPTIONS': return await route.fulfill(status=204, headers=cab)
            if req.method == 'POST':
                cid = 'ANDR0ID' + str(len(almacen) + 2)
                almacen[cid] = {'datos': json.loads(req.post_data)['datos'], 'creado': '2026-12-14T09:32:00.000Z'}
                return await route.fulfill(status=201, headers=cab, json={'id': cid, 'creado': almacen[cid]['creado'], 'borrar': 'CLAVE'})
            if m and req.method == 'GET':
                c = almacen.get(m.group(1))
                if not c: return await route.fulfill(status=404, headers=cab, json={'error': 'No existe'})
                return await route.fulfill(status=200, headers=cab, json={'id': m.group(1), 'datos': c['datos'], 'creado': c['creado']})
            await route.fulfill(status=404, headers=cab, json={})

        # 1) el lector (un ordenador con Chrome) con el móvil simulado por cable
        pc = await nav.new_context(viewport={'width': 1280, 'height': 900})
        await pc.add_init_script(path=os.path.join(RAIZ, 'desarrollo', 'adb_simulado.js'))
        await pc.grant_permissions(['clipboard-read', 'clipboard-write'])
        p = await pc.new_page()
        p.on('pageerror', lambda e: errores.append(str(e)))
        await p.goto(URL)
        comprueba(await p.locator('text=Hacer la revisión con cable desde aquí').count() == 1, 'desde un ordenador ofrece la revisión con cable')
        await p.click('text=Hacer la revisión con cable desde aquí')
        await p.click('text=🔌 Conectar')
        await p.wait_for_selector('text=Datos leídos', timeout=60000)
        st = await p.evaluate('({publicas: __adb.publicas, firmas: __adb.firmasOk, errores: __adb.errores, orden: __adb.ordenes[0]})')
        comprueba(st['publicas'] == 1 and st['firmas'] == 0 and not st['errores'], 'la primera vez manda la clave pública en el formato de Android ' + '; '.join(st['errores']))
        comprueba(st['orden'].startswith('shell:getprop;') and st['orden'].endswith('\x00'), 'lanza el comando de lectura')
        datos = await p.locator('.card.datos').first.inner_text()
        print('     ' + datos.replace('\n', ' | '))
        comprueba('Samsung SM-S911B' in datos and '91 %' in datos and '312' in datos and '3610 mAh' in datos, 'lee modelo, salud, ciclos y carga de la batería')
        comprueba('Root\nNo' in datos and 'Bootloader\nBloqueado' in datos and 'Knox (Samsung)\nIntacto' in datos and 'Móvil de empresa\nNo' in datos, 'lee root, bootloader, Knox y si es de empresa')
        comprueba('Android\n14' in datos and '01/10/2026' in datos and '256 GB' in datos and 'RAM\n8 GB' in datos and '28,7 °C' in datos, 'lee Android, parche, almacenamiento, RAM y temperatura')
        comprueba('Cuenta de Google puesta\nSí' in datos, 'avisa de la cuenta de Google (sin leer el correo)')
        if CAPTURAS: await p.screenshot(path=os.path.join(CAPTURAS, 'and_cable.png'), full_page=True)
        await p.click('text=📋 Copiar el enlace')
        enlace = await p.evaluate('navigator.clipboard.readText()')
        comprueba('#adb=' in enlace, 'da el enlace (y el QR) para pasar los datos al móvil')
        await p.click('text=🔌 Conectar')
        await p.wait_for_selector('text=Datos leídos')
        st = await p.evaluate('({publicas: __adb.publicas, firmas: __adb.firmasOk})')
        comprueba(st['publicas'] == 1 and st['firmas'] == 1, 'la segunda vez el móvil reconoce la firma (no vuelve a pedir permiso)')
        # errores al conectar
        await p.evaluate("Object.defineProperty(navigator, 'usb', { value: { requestDevice: async () => { throw new DOMException('x', 'NotFoundError'); } } })")
        await p.click('text=🔌 Conectar')
        comprueba(await p.locator('text=No has elegido ningún móvil').count() == 1, 'si no se elige el móvil, explica qué revisar')

        # 2) el móvil revisado (Android) escanea el QR
        movil = await nav.new_context(**pw.devices['Pixel 7'])
        await movil.route('https://certificados-iphone.alvarobonilla1980.workers.dev/**', servidor)
        m = await movil.new_page()
        m.on('pageerror', lambda e: errores.append(str(e)))
        await m.goto(URL)
        comprueba(await m.locator('.item').count() == 20, 'la portada lista las 20 pruebas de Android')
        comprueba(await m.locator('text=Hacer la revisión con cable desde aquí').count() == 0, 'en el móvil no sale el aviso del ordenador')
        if CAPTURAS: await m.screenshot(path=os.path.join(CAPTURAS, 'and_portada.png'))
        await m.click('.item:has-text("Revisión con cable")')
        comprueba(await m.locator('canvas').count() == 1 and await m.locator('text=Depuración USB').count() >= 1, 'la prueba de cable explica los pasos y da el QR para el otro aparato')
        if CAPTURAS: await m.screenshot(path=os.path.join(CAPTURAS, 'and_cable_movil.png'), full_page=True)
        await m.goto(URL + enlace[enlace.index('#'):])
        await m.wait_for_selector('text=Datos del cable guardados')
        comprueba(await m.evaluate('R._adb && R._adb.salud') == 91, 'al escanear el QR, el móvil guarda los datos del cable')
        await m.click('text=✅ Bien')
        await m.goto(URL)
        await m.click('text=Ver resumen')
        comprueba(await m.locator('text=Revisión con cable').count() >= 1, 'el resumen incluye la revisión con cable')
        await m.click('text=Certificado en PDF con QR')
        comprueba(await m.locator('text=La revisión con cable va en el certificado').count() == 1, 'el certificado avisa de que lleva la revisión con cable')
        comprueba(await m.input_value('.campo input >> nth=0') == 'Samsung SM-S911B', 'el modelo se rellena solo con lo leído por cable')
        await m.click('text=Crear el certificado')
        await m.wait_for_selector('text=Registrado en el servidor')
        d = list(almacen.values())[0]['datos']
        comprueba(d.get('s') == 'a' and d['b'][:3] == [91, 312, 3610] and d['x'].get('g') == 256 and d['x'].get('w') == 0 and len(d['r']) == 20, 'el certificado guardado lleva sistema Android, batería y datos del cable')
        img = await m.locator('img[alt="Vista previa del certificado"]').get_attribute('src')
        if CAPTURAS:
            import base64
            open(os.path.join(CAPTURAS, 'and_certificado.jpg'), 'wb').write(base64.b64decode(img.split(',')[1]))
        cid = list(almacen.keys())[0]
        await m.goto(WEB + '/android/#v=' + cid)
        await m.wait_for_selector('text=Certificado auténtico')
        txt = await m.locator('#app').inner_text()
        comprueba('Salud de la batería' in txt and 'Bootloader' in txt and 'Huella o cara' in txt, 'al escanear se ve el certificado de Android con sus datos')
        await m.goto(WEB + '/iphone/#v=' + cid)
        await m.wait_for_url('**/android/**')
        await m.wait_for_selector('text=Certificado auténtico')
        comprueba(True, 'la página del iPhone manda los certificados de Android a su página')
        almacen['IPH0NE22'] = {'datos': {'v': 1, 'f': '2026-12-14', 'm': 'iPhone 13', 'r': 'b' * 20}, 'creado': '2026-12-14T09:00:00.000Z'}
        await m.goto(WEB + '/android/#v=IPH0NE22')
        await m.wait_for_url('**/iphone/**')
        await m.wait_for_selector('text=Certificado auténtico')
        comprueba(True, 'y la de Android manda los de iPhone a la suya')
        comprueba(not errores, 'sin errores de JavaScript ' + '; '.join(errores))
        await nav.close()

asyncio.run(main())
print('\n' + ('TODO BIEN' if not fallos else f'{len(fallos)} FALLO(S)'))
sys.exit(1 if fallos else 0)
