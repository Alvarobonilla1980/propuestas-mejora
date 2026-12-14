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
        await p.goto(URL)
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
        await p.set_input_files('input[type=file]', ARCHIVO)
        datos = await p.locator('.card.datos').inner_text()
        comprueba('Capacidad máxima' in datos and 'Ciclos de carga' in datos, 'lee capacidad y ciclos del archivo')
        if not os.environ.get('ARCHIVO'):
            comprueba('82 %' in datos and '512' in datos and 'octubre de 2022' in datos and 'días' not in datos, 'valores del archivo de ejemplo correctos')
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
        await p.click('text=Crear el certificado')
        comprueba(await p.locator('text=Escribe el modelo').count() == 1, 'el certificado pide el modelo')
        await p.fill('.campo input >> nth=0', 'iPhone 13, 128 GB')
        await p.fill('.campo input >> nth=1', '4821')
        await p.click('text=Crear el certificado')
        await p.wait_for_selector('img[alt="Vista previa del certificado"]')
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
        comprueba(not errores, 'sin errores de JavaScript ' + '; '.join(errores))
        await nav.close()

asyncio.run(main())
print('\n' + ('TODO BIEN' if not fallos else f'{len(fallos)} FALLO(S)'))
sys.exit(1 if fallos else 0)
