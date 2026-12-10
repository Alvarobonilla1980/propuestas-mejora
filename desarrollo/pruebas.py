#!/usr/bin/env python3
"""Pruebas automáticas de app/index.html con Playwright (Chromium).

Instalar una vez:
    pip install playwright && python3 -m playwright install chromium
Ejecutar desde la raíz del repositorio:
    python3 desarrollo/pruebas.py
(Para usar otro Chrome: CHROME=/ruta/al/chrome python3 desarrollo/pruebas.py)

Simula Claude (window.claude) y el servidor de ChatGPT, así que no gasta nada.
Comprueba: pasos, redactar con Claude, boceto, PDF, guardar/abrir/cerrar
propuestas, preguntas guiadas y la conexión con ChatGPT.
"""
import asyncio, base64, json, os, sys
from playwright.async_api import async_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'file://' + os.path.join(RAIZ, 'app', 'index.html')
FOTO = os.path.join(RAIZ, 'app', 'pre_antes.jpg')
ARGS = ['--allow-file-access-from-files']

RESPUESTA = {"antes": "ANTES: Texto de prueba del antes.", "despues": "DESPUÉS: Plataforma anclada al suelo para flejar.",
             "objetivos": ["seguridad", "ergonomia"], "colaboracion": ["mantenimiento"], "para": [], "valorable": "si",
             "inversion": "1.200", "ahorro": "3.300", "calculo": "Cálculo de prueba.", "motivo": "", "comentarios": "Comentario.",
             "fotoAntes": 1, "fotoDespues": 0,
             "marcasAntes": [{"tipo": "caja", "x": .1, "y": .2, "w": .5, "h": .6, "texto": "PROBLEMA"}],
             "boceto": [{"tipo": "caja", "x": .1, "y": .55, "w": .55, "h": .3, "texto": "PLATAFORMA"}]}

CLAUDE_SIMULADO = """
window.__guardado=null;window.__prompt='';
const fs={json:async p=>{window.__prompt=p;return %s},limits:async()=>({images:{maxCount:5}})};
const fd={save:async({filename})=>{window.__guardado=filename;return{status:'saved'}}};
window.claude={use:async n=>n==='sample'?fs:n==='downloads'?fd:null};
""" % json.dumps(RESPUESTA)

fallos = []


def comprobar(cond, texto):
    print(('  OK   ' if cond else '  FALLO ') + texto)
    if not cond:
        fallos.append(texto)


async def nueva_pagina(b, init=None):
    pg = await b.new_page(viewport={'width': 390, 'height': 844})
    errores = []
    pg.on('pageerror', lambda e: errores.append(str(e)))
    if init:
        await pg.add_init_script(init)
    await pg.goto(URL)
    await pg.wait_for_timeout(700)
    return pg, errores


async def prueba_claude(b):
    print('Flujo con Claude (simulado)')
    pg, err = await nueva_pagina(b, CLAUDE_SIMULADO)
    await pg.click('#btnStart')
    comprobar(await pg.input_value('#nombre') == 'Álvaro Bonilla Peñarrubia', 'nombre por defecto')
    await pg.click('#btnNext')
    await pg.fill('#q1', 'no hay nada para flejar'); await pg.fill('#q3', 'una plataforma')
    await pg.set_input_files('#fGal', [FOTO]); await pg.wait_for_timeout(500)
    await pg.click('#btnRedactar'); await pg.wait_for_timeout(800)
    prompt = await pg.evaluate('window.__prompt')
    comprobar('Cómo está ahora: no hay nada para flejar' in prompt, 'las preguntas guiadas llegan a Claude')
    comprobar(await pg.input_value('#antes') == RESPUESTA['antes'], 'texto del antes aplicado')
    comprobar(await pg.evaluate("document.querySelector('input[name=desp]:checked').value") == 'boceto', 'boceto del después automático')
    await pg.click('#btnNext'); await pg.wait_for_timeout(400)
    await pg.click('#btnPdf'); await pg.wait_for_timeout(1500)
    comprobar(str(await pg.evaluate('window.__guardado')).endswith('.pdf'), 'descarga del PDF')
    comprobar(not err, 'sin errores de JavaScript ' + str(err))
    await pg.close()


async def prueba_guardar(b):
    print('Guardar, cerrar y reabrir (sin Claude, en el navegador)')
    pg, err = await nueva_pagina(b)
    await pg.click('#btnStart'); await pg.click('#btnNext')
    await pg.fill('#q3', 'Plataforma para flejar'); await pg.set_input_files('#fGal', [FOTO]); await pg.wait_for_timeout(400)
    await pg.click('#btnNext'); await pg.fill('#despues', 'DESPUÉS: Plataforma de prueba.')
    await pg.check('#gObj input[value=seguridad]', force=True)
    await pg.wait_for_timeout(2200)
    comprobar(await pg.inner_text('#saveSt') == 'Guardada', 'se guarda sola')
    await pg.click('#btnNext'); await pg.click('#btnCerrar'); await pg.wait_for_timeout(1500)
    await pg.reload(); await pg.wait_for_timeout(900)
    lista = await pg.inner_text('#myList')
    comprobar('Plataforma de prueba' in lista and 'Cerrada' in lista, 'aparece en Mis propuestas como cerrada')
    await pg.click('#myList .tile >> text=Plataforma de prueba'); await pg.wait_for_timeout(1200)
    comprobar(await pg.evaluate("document.querySelectorAll('#photos .ph').length") == 1, 'la foto se recupera')
    comprobar(await pg.is_checked('#gObj input[value=seguridad]'), 'las casillas se recuperan')
    comprobar(await pg.is_visible('#cerradaBox'), 'se abre como cerrada')
    await pg.click('#btnReabrir'); await pg.wait_for_timeout(300)
    await pg.click('.step[data-go="4"]'); await pg.click('#btnBorrar'); await pg.click('#btnBorrar'); await pg.wait_for_timeout(800)
    comprobar('Plataforma de prueba' not in await pg.inner_text('#myList'), 'se borra')
    comprobar(not err, 'sin errores de JavaScript ' + str(err))
    await pg.close()


async def prueba_chatgpt(b):
    print('Conexión con ChatGPT (servidor simulado)')
    imagen = 'data:image/jpeg;base64,' + base64.b64encode(open(FOTO, 'rb').read()).decode()

    async def servidor(route):
        req = route.request
        ruta = req.url.split('workers.dev')[1]
        h = {'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, x-app-token',
             'content-type': 'application/json'}
        if req.method == 'OPTIONS':
            return await route.fulfill(status=204, headers=h)
        cuerpo = {'/ping': {'ok': True, 'texto': 'modelo-texto', 'imagen': 'modelo-imagen'},
                  '/texto': {'text': '```json\n' + json.dumps(RESPUESTA) + '\n```'},
                  '/imagen': {'image': imagen}}.get(ruta, {'error': 'ruta'})
        await route.fulfill(status=200, headers=h, body=json.dumps(cuerpo))

    pg = await b.new_page(viewport={'width': 390, 'height': 844})
    err = []
    pg.on('pageerror', lambda e: err.append(str(e)))
    await pg.route('https://prueba.workers.dev/**', servidor)
    await pg.goto(URL); await pg.wait_for_timeout(600)
    await pg.click('#btnAjustes'); await pg.fill('#oaUrl', 'https://prueba.workers.dev'); await pg.fill('#oaToken', 'clave')
    await pg.click('#btnOaSave'); await pg.wait_for_timeout(500)
    comprobar('Conectado' in await pg.inner_text('#stOa'), 'Ajustes: conectado')
    await pg.click('#btnCloseAjustes'); await pg.click('#btnStart'); await pg.click('#btnNext')
    await pg.fill('#q3', 'plataforma'); await pg.set_input_files('#fGal', [FOTO]); await pg.wait_for_timeout(400)
    comprobar(await pg.inner_text('#lblRedactar') == 'Redactar con ChatGPT', 'botón Redactar con ChatGPT')
    await pg.click('#btnRedactar'); await pg.wait_for_timeout(2500)
    comprobar(await pg.input_value('#despues') == RESPUESTA['despues'], 'texto redactado por ChatGPT')
    comprobar('Foto creada' in await pg.inner_text('#stFoto'), 'foto del después creada sola')
    comprobar(not err, 'sin errores de JavaScript ' + str(err))
    await pg.close()


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=ARGS, executable_path=os.environ.get('CHROME') or None)
        await prueba_claude(b)
        await prueba_guardar(b)
        await prueba_chatgpt(b)
        await b.close()
    print('\n' + ('TODO BIEN' if not fallos else f'{len(fallos)} FALLO(S): ' + '; '.join(fallos)))
    sys.exit(1 if fallos else 0)

asyncio.run(main())
