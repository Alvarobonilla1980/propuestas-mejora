#!/usr/bin/env python3
"""Pruebas automáticas de iphone/index.html («Prueba tu iPhone») con Playwright.
Ejecutar desde la raíz del repositorio:  python3 desarrollo/pruebas_iphone.py
(Para usar otro Chrome: CHROME=/ruta/al/chrome python3 desarrollo/pruebas_iphone.py)
Para probar con un archivo de análisis real:  ARCHIVO=/ruta/Analytics-….ips.ca.synced python3 desarrollo/pruebas_iphone.py
Comprueba: lista de pruebas, pantalla, táctil, resultado con nota, lectura del archivo de batería y resumen."""
import asyncio, os, sys
from playwright.async_api import async_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'file://' + os.path.join(RAIZ, 'iphone', 'index.html')
ARCHIVO = os.environ.get('ARCHIVO') or os.path.join(RAIZ, 'desarrollo', 'analytics_ejemplo.ips.ca.synced')
CAPTURAS = os.environ.get('CAPTURAS')
fallos = []

def comprueba(cond, texto):
    print(('OK   ' if cond else 'FALLO ') + texto)
    if not cond: fallos.append(texto)

async def main():
    async with async_playwright() as pw:
        opts = {'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}
        nav = await pw.chromium.launch(**opts)
        ctx = await nav.new_context(**pw.devices['iPhone 13'])
        p = await ctx.new_page()
        errores = []
        p.on('pageerror', lambda e: errores.append(str(e)))
        modo = {'caido': True, 'viejo': False}
        almacen = {}
        async def servidor(route):
            import json as J, re
            if modo['caido']: return await route.abort()
            req = route.request
            cab = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, x-borrar', 'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS'}
            m = re.search(r'/c/([A-Z0-9]{8})$', req.url)
            if req.method == 'OPTIONS': return await route.fulfill(status=204, headers=cab)
            if req.method == 'POST':
                if modo['viejo'] and 'x' in J.loads(req.post_data)['datos']:
                    return await route.fulfill(status=400, headers=cab, json={'error': 'Campos no permitidos.'})
                cid = 'K7P2QX9' + str(len(almacen) + 2)
                almacen[cid] = {'datos': J.loads(req.post_data)['datos'], 'creado': '2026-12-14T09:32:00.000Z', 'borrar': 'CLAVE'}
                return await route.fulfill(status=201, headers=cab, json={'id': cid, 'creado': almacen[cid]['creado'], 'borrar': 'CLAVE'})
            if m and req.method == 'GET':
                c = almacen.get(m.group(1))
                if not c: return await route.fulfill(status=404, headers=cab, json={'error': 'No existe'})
                return await route.fulfill(status=200, headers=cab, json={'id': m.group(1), 'datos': c['datos'], 'creado': c['creado']})
            if m and req.method == 'DELETE':
                if req.headers.get('x-borrar') != 'CLAVE': return await route.fulfill(status=403, headers=cab, json={'error': 'clave'})
                almacen.pop(m.group(1), None)
                return await route.fulfill(status=200, headers=cab, json={'ok': True})
            await route.fulfill(status=404, headers=cab, json={})
        await ctx.route('https://certificados-iphone.alvarobonilla1980.workers.dev/**', servidor)
        await p.goto(URL)
        comprueba(await p.evaluate('SERVIDOR_CERT') == 'https://certificados-iphone.alvarobonilla1980.workers.dev', 'la página usa el servidor real (simulado en la prueba)')
        comprueba(await p.locator('.item').count() >= 20, 'la portada lista las pruebas')

        await p.click('.item:has-text("Pantalla")')
        await p.click('text=Empezar')
        for _ in range(8): await p.mouse.click(200, 400)
        comprueba(not await p.locator('#ov').is_visible(), 'la prueba de pantalla se cierra tras los colores')
        await p.click('text=✅ Bien')
        comprueba(await p.locator('h2:has-text("Táctil")').count() == 1, 'tras marcar Bien pasa a la siguiente prueba')

        await p.click('text=❌ Falla')
        await p.fill('textarea', 'Esquina sin respuesta')
        await p.click('text=❌ Falla')

        await p.click('text=‹ Todas las pruebas')
        await p.click('.item:has-text("Batería")')
        await p.click('text=📖 Ver el tutorial con dibujos')
        comprueba(await p.locator('.tut .movil').count() == 1 and 'Paso 1 de 7' in await p.locator('.tut').inner_text(), 'abre el tutorial con dibujo')
        for k in range(7):
            if CAPTURAS: await p.screenshot(path=os.path.join(CAPTURAS, f'tutorial{k+1}.png'))
            if k < 6: await p.click('.tut >> text=Siguiente ›')
        comprueba('Paso 7 de 7' in await p.locator('.tut').inner_text(), 'llega al último paso')
        async with p.expect_file_chooser() as fc:
            await p.click('.tut >> text=📂 Elegir el archivo')
        comprueba(await p.locator('.tut').count() == 0, 'el último paso cierra el tutorial y abre el selector de archivos')
        await (await fc.value).set_files(ARCHIVO)
        datos = await p.locator('.card.datos').inner_text()
        comprueba('Capacidad máxima' in datos and 'Ciclos de carga' in datos, 'lee capacidad y ciclos del archivo')
        if not os.environ.get('ARCHIVO'):
            comprueba('82 %' in datos and '512' in datos and 'octubre de 2022' in datos and 'días' not in datos, 'valores del archivo de ejemplo correctos')
            comprueba('Batería cambiada\nNo' in datos and 'Móvil de empresa\nNo' in datos and 'Comprobación de batería\nSin fallos' in datos
                      and 'Apagados inesperados\n0' in datos and '29 °C' in datos and 'iOS\n26.2' in datos and '128 GB' in datos, 'lee los datos extra del archivo')
            x = await p.evaluate('datosCert().x')
            comprueba(x == {'c': 0, 'a': 0, 'e': 0, 'k': 0, 'u': 0, 't': 29, 'g': 128, 'o': '26.2'}, 'los datos extra van al certificado')
        print('     ' + datos.replace('\n', ' | '))
        if CAPTURAS: await p.screenshot(path=os.path.join(CAPTURAS, 'bateria.png'), full_page=True)

        await p.set_input_files('input[type=file]', os.path.join(RAIZ, 'iphone', 'manifest.webmanifest'))
        comprueba(await p.locator('.aviso:has-text("no trae los datos")').count() == 1, 'avisa si el archivo no sirve')

        await p.click('text=‹ Todas las pruebas')
        await p.click('text=Ver resumen')
        txt = await p.locator('#app').inner_text()
        comprueba('Esquina sin respuesta' in txt, 'el resumen muestra la nota de lo que falla')
        comprueba('BATERÍA (LEÍDA DEL ARCHIVO)' in txt.upper() and 'ciclos' in txt, 'el resumen incluye la batería del archivo')
        if CAPTURAS: await p.screenshot(path=os.path.join(CAPTURAS, 'resumen.png'), full_page=True)
        # certificado en PDF con QR
        await p.click('text=Certificado en PDF con QR')
        comprueba(await p.locator('text=La batería va en el certificado').count() == 1, 'el certificado avisa de que lleva la batería')
        await p.evaluate("delete R._bat; guardar(); certificado()")
        comprueba(await p.locator('text=Falta la batería').count() == 1, 'sin batería, el certificado lo avisa')
        if CAPTURAS: await p.screenshot(path=os.path.join(CAPTURAS, 'cert_sin_bateria.png'), full_page=True)
        await p.set_input_files('#certBat input[type=file]', ARCHIVO)
        comprueba(await p.locator('text=La batería va en el certificado').count() == 1, 'se puede meter la batería desde el certificado')
        await p.click('text=Crear el certificado')
        comprueba(await p.locator('text=Escribe el modelo').count() == 1, 'el certificado pide el modelo')
        await p.fill('.campo input >> nth=0', 'iPhone 13, 128 GB')
        await p.fill('.campo input >> nth=1', '4821')
        await p.click('text=Crear el certificado')
        await p.wait_for_selector('img[alt="Vista previa del certificado"]')
        comprueba(await p.locator('text=No se ha podido guardar en el servidor').count() == 1, 'si el servidor no contesta, avisa y hace el certificado sin registrar')
        cab = await p.evaluate("async () => { const a = document.querySelector('a[download]'); const b = await (await fetch(a.href)).arrayBuffer(); const t = new TextDecoder('latin1').decode(b); return [a.download, t.slice(0, 8), t.includes('/URI (') && t.includes('#c='), t.trim().endsWith('%%EOF')]; }")
        comprueba(cab[1].startswith('%PDF-1.4') and cab[2] and cab[3], 'el PDF es válido y lleva el enlace del QR')
        comprueba(cab[0].startswith('Certificado-iPhone-') and cab[0].endswith('.pdf'), 'nombre del PDF: ' + cab[0])
        if CAPTURAS: await p.screenshot(path=os.path.join(CAPTURAS, 'certificado.png'), full_page=True)
        url = await p.evaluate('urlCert(datosCert())')
        p2 = await ctx.new_page()
        p2.on('pageerror', lambda e: errores.append(str(e)))
        await p2.goto(url)
        txt = await p2.locator('#app').inner_text()
        comprueba('Certificado de revisión' in txt and 'iPhone 13, 128 GB' in txt and '4821' in txt and 'Esquina sin respuesta' in txt, 'al abrir el QR se ven los datos originales')
        if CAPTURAS: await p2.screenshot(path=os.path.join(CAPTURAS, 'verificar.png'), full_page=True)
        await p2.goto(URL + '#c=basura')
        comprueba(await p2.locator('text=Certificado no válido').count() == 1, 'un QR dañado avisa de que no es válido')
        # con el servidor funcionando (simulado)
        modo['caido'] = False
        await p.goto(URL)
        await p.click('text=Ver resumen')
        await p.click('text=Certificado en PDF con QR')
        await p.click('text=Crear el certificado')
        await p.wait_for_selector('text=Registrado en el servidor')
        comprueba(len(almacen) == 1, 'el certificado se guarda en el servidor')
        comprueba(isinstance(list(almacen.values())[0]['datos'].get('b'), list), 'el certificado del servidor lleva la batería')
        comprueba(list(almacen.values())[0]['datos'].get('x', {}).get('g') == 128, 'el certificado del servidor lleva los datos extra')
        await p.click('text=Crear el certificado')
        await p.wait_for_selector('img[alt="Vista previa del certificado"]')
        comprueba(len(almacen) == 1, 'si no cambia nada, no se guarda dos veces')
        pdf = await p.evaluate("async () => new TextDecoder('latin1').decode(await (await fetch(document.querySelector('a[download]').href)).arrayBuffer())")
        comprueba('#v=K7P2QX92' in pdf, 'el QR del PDF lleva el código del servidor')
        if CAPTURAS: await p.screenshot(path=os.path.join(CAPTURAS, 'cert_servidor.png'), full_page=True)
        await p2.goto(URL + '#v=K7P2QX92')
        await p2.wait_for_selector('text=Certificado auténtico')
        txt = await p2.locator('#app').inner_text()
        comprueba('14/12/2026' in txt and 'iPhone 13, 128 GB' in txt, 'al escanear se ve «Certificado auténtico» con sus datos')
        comprueba('Móvil de empresa' in txt and 'Batería cambiada' in txt, 'al escanear se ven los datos extra del archivo')
        # servidor sin actualizar (no conoce los datos extra): se registra sin ellos
        modo['viejo'] = True
        await p.evaluate("R._cert.p = 'Otro'; guardar(); certificado()")
        await p.click('text=Crear el certificado')
        await p.wait_for_selector('text=Registrado en el servidor')
        ultimo = list(almacen.values())[-1]['datos']
        comprueba(len(almacen) == 2 and 'x' not in ultimo and ultimo['p'] == 'Otro', 'con el servidor sin actualizar, se registra sin los datos extra')
        modo['viejo'] = False
        if CAPTURAS: await p2.screenshot(path=os.path.join(CAPTURAS, 'autentico.png'), full_page=True)
        await p2.goto(URL + '#v=ZZZZ-ZZZZ')
        await p2.wait_for_selector('text=Certificado no encontrado')
        comprueba(True, 'un código inventado sale como «no encontrado»')
        if CAPTURAS: await p2.screenshot(path=os.path.join(CAPTURAS, 'falso.png'))
        await p2.goto(URL)
        await p2.fill('input[placeholder^="Ej.: K7P2"]', 'k7p2-qx92')
        await p2.click('text=🔎 Comprobar')
        await p2.wait_for_selector('text=Certificado auténtico')
        comprueba(True, 'se puede comprobar escribiendo el código en la portada')
        p.once('dialog', lambda d: asyncio.ensure_future(d.accept()))
        await p.click('text=Borrar del servidor')
        await p.wait_for_selector('text=Borrado del servidor')
        comprueba('K7P2QX93' not in almacen and len(almacen) == 1, 'se puede borrar del servidor')
        # página de presentación
        p3 = await ctx.new_page()
        p3.on('pageerror', lambda e: errores.append(str(e)))
        await p3.goto(URL.replace('iphone/index.html', 'iphone/info/index.html'))
        comprueba(await p3.locator('h1').count() == 1 and await p3.locator('img[src="certificado-ejemplo.jpg"]').evaluate('i => i.naturalWidth') > 0, 'la página de presentación carga con su imagen')
        comprueba(await p3.locator('meta[property="og:image"]').count() == 1, 'la presentación tiene imagen para compartir')
        await p3.fill('#cod', 'x4px-yurj')
        await p3.click('#fc button')
        await p3.wait_for_url('**/iphone/#v=X4PXYURJ')
        comprueba(True, 'desde la presentación se comprueba un certificado por su código')
        comprueba(not errores, 'sin errores de JavaScript ' + '; '.join(errores))
        await nav.close()

asyncio.run(main())
print('\n' + ('TODO BIEN' if not fallos else f'{len(fallos)} FALLO(S)'))
sys.exit(1 if fallos else 0)
