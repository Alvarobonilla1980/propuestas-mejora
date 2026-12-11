#!/usr/bin/env python3
"""Pruebas automáticas de app/index.html con Playwright (Chromium).

Instalar una vez:
    pip install playwright && python3 -m playwright install chromium
Ejecutar desde la raíz del repositorio:
    python3 desarrollo/pruebas.py
(Para usar otro Chrome: CHROME=/ruta/al/chrome python3 desarrollo/pruebas.py)

Simula Claude (window.claude), el servidor de ChatGPT y la IA del móvil, así que no gasta nada.
Comprueba: pasos, redactar con Claude, boceto, PDF, guardar/abrir/cerrar
propuestas, preguntas guiadas, la conexión con ChatGPT, la IA del móvil
(simulada) y el fotomontaje.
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

NOMBRE = "localStorage.setItem('pm_nombre','Ana Prueba López');"

fallos = []


def comprobar(cond, texto):
    print(('  OK   ' if cond else '  FALLO ') + texto)
    if not cond:
        fallos.append(texto)


async def nueva_pagina(b, init=None):
    pg = await b.new_page(viewport={'width': 390, 'height': 844})
    errores = []
    pg.on('pageerror', lambda e: errores.append(str(e)))
    await pg.add_init_script(NOMBRE)
    if init:
        await pg.add_init_script(init)
    await pg.goto(URL)
    await pg.wait_for_timeout(700)
    return pg, errores


async def prueba_bienvenida(b):
    print('Bienvenida: la primera vez pide el nombre')
    pg = await b.new_page(viewport={'width': 390, 'height': 844})
    err = []
    pg.on('pageerror', lambda e: err.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(600)
    comprobar(await pg.is_visible('#bienvenida'), 'sale la bienvenida')
    await pg.click('#btnBvOk')
    comprobar('Escribe tu nombre' in await pg.inner_text('#stBv'), 'no deja seguir sin nombre')
    await pg.fill('#bvNombre', 'Luis  Pérez'); await pg.fill('#bvTurno', 'B'); await pg.click('#btnBvOk')
    comprobar(await pg.is_hidden('#bienvenida'), 'se cierra al poner el nombre')
    comprobar(await pg.inner_text('#hola') == 'Hola, Luis. ¿Qué quieres mejorar hoy?', 'saluda con el nombre')
    await pg.reload(); await pg.wait_for_timeout(600)
    comprobar(await pg.is_hidden('#bienvenida'), 'no vuelve a salir')
    await pg.click('#btnStart')
    comprobar(await pg.input_value('#nombre') == 'Luis Pérez' and await pg.input_value('#turno') == 'B', 'nombre y turno en la propuesta')
    await pg.click('#btnAjustes'); await pg.click('#btnCambiarNombre'); await pg.fill('#bvNombre', 'Luis Pérez Gil'); await pg.click('#btnBvOk')
    comprobar(await pg.inner_text('#ajNombre') == 'Luis Pérez Gil', 'se cambia el nombre en Ajustes')
    comprobar(not err, 'sin errores de JavaScript ' + str(err))
    await pg.close()


async def prueba_claude(b):
    print('Flujo con Claude (simulado)')
    pg, err = await nueva_pagina(b, CLAUDE_SIMULADO)
    await pg.click('#btnStart')
    comprobar(await pg.input_value('#nombre') == 'Ana Prueba López', 'nombre guardado por defecto')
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
    comprobar(await pg.is_hidden('#btnPro'), 'dentro de claude.ai no sale el botón del plan Pro')
    comprobar(not err, 'sin errores de JavaScript ' + str(err))
    await pg.close()


async def prueba_pro(b):
    print('Claude con el plan Pro (desde la app de GitHub)')
    ctx = await b.new_context(viewport={'width': 390, 'height': 844})
    await ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    pg = await ctx.new_page()
    err = []
    pg.on('pageerror', lambda e: err.append(str(e)))
    await pg.add_init_script(NOMBRE)
    await pg.goto(URL); await pg.wait_for_timeout(600)
    await pg.click('#btnStart'); await pg.click('#btnNext')
    comprobar(await pg.is_visible('#btnPro'), 'botón Redactar con Claude (mi plan Pro)')
    await pg.fill('#q1', 'no hay nada para flejar'); await pg.fill('#q3', 'una plataforma')
    async with ctx.expect_page() as nueva:
        await pg.click('#btnPro')
    abierta = await nueva.value
    comprobar('claude.ai/artifact/' in abierta.url, 'abre la versión de claude.ai')
    await abierta.close()
    copiado = await pg.evaluate('navigator.clipboard.readText()')
    comprobar(copiado == 'Cómo está ahora: no hay nada para flejar\nQué se propone: una plataforma', 'copia las respuestas')
    comprobar('Texto copiado' in await pg.inner_text('#st1'), 'explica qué hacer en Claude')
    # Pegar en la otra app reparte las respuestas
    await pg.fill('#q1', ''); await pg.fill('#q3', '')
    await pg.focus('#q1'); await pg.keyboard.press('Control+V'); await pg.wait_for_timeout(200)
    comprobar(await pg.input_value('#q1') == 'no hay nada para flejar' and await pg.input_value('#q3') == 'una plataforma', 'al pegar se reparten las tres preguntas')
    comprobar(not err, 'sin errores de JavaScript ' + str(err))
    await ctx.close()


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
    await pg.add_init_script(NOMBRE)
    await pg.route('https://prueba.workers.dev/**', servidor)
    await pg.goto(URL); await pg.wait_for_timeout(600)
    await pg.click('#btnAjustes'); await pg.click('#avanzadas summary'); await pg.fill('#oaUrl', 'https://prueba.workers.dev'); await pg.fill('#oaToken', 'clave')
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


GPU_SIMULADA = "Object.defineProperty(navigator,'gpu',{value:{requestAdapter:async()=>({features:new Set()})}});"
WEBLLM_SIMULADO = """
export async function hasModelInCache(id){return localStorage.getItem('__cache')===id}
export async function CreateMLCEngine(id,cfg){window.__llmId=id;localStorage.setItem('__cache',id);cfg.initProgressCallback({progress:.5,text:'Fetching param cache[1/2]'});
  return {unload:async()=>{},chat:{completions:{create:async r=>{window.__localPrompt=r.messages[1].content;
    return {choices:[{message:{content:%s}}]}}}}}}
export async function deleteModelAllInfoInCache(){localStorage.removeItem('__cache')}
""" % json.dumps(json.dumps(RESPUESTA))
TFJS_SIMULADO = """
export class BaseStreamer{}
export const AutoProcessor={from_pretrained:async()=>{const f=async()=>({input_ids:1});f.num_image_tokens=24;return f}};
export const MultiModalityCausalLM={from_pretrained:async()=>({dispose:async()=>{},generate_images:async o=>{for(let i=0;i<24;i++)o.streamer.put();
  return [{toBlob:async()=>{const c=new OffscreenCanvas(64,48);const x=c.getContext('2d');x.fillStyle='#4a8';x.fillRect(0,0,64,48);return c.convertToBlob({type:'image/jpeg'})}}]}})};
"""


async def prueba_local(b):
    print('IA del móvil (simulada) y foto del después')
    pg = await b.new_page(viewport={'width': 390, 'height': 844})
    err = []
    pg.on('pageerror', lambda e: err.append(str(e)))
    pg.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
    h = {'access-control-allow-origin': '*', 'content-type': 'text/javascript'}
    await pg.route('https://cdn.jsdelivr.net/npm/@mlc-ai/**', lambda r: r.fulfill(status=200, headers=h, body=WEBLLM_SIMULADO))
    await pg.route('https://cdn.jsdelivr.net/npm/@huggingface/**', lambda r: r.fulfill(status=200, headers=h, body=TFJS_SIMULADO))
    await pg.add_init_script(GPU_SIMULADA); await pg.add_init_script(NOMBRE)
    await pg.goto(URL); await pg.wait_for_timeout(600)
    await pg.click('#btnAjustes')
    comprobar(await pg.is_enabled('#btnLocOn'), 'Ajustes: se puede activar la IA del móvil')
    await pg.click('#btnLocOn'); await pg.wait_for_timeout(500)
    comprobar('Lista' in await pg.inner_text('#stLoc'), 'IA del móvil activada')
    comprobar(await pg.evaluate('window.__llmId') == 'Qwen2.5-1.5B-Instruct-q4f32_1-MLC', 'modelo ligero (sin f16)')
    comprobar(await pg.is_hidden('#btnLocOn') and await pg.is_visible('#locLista'), 'ya descargada: no ofrece descargar otra vez')
    await pg.reload(); await pg.wait_for_timeout(600); await pg.click('#btnAjustes'); await pg.wait_for_timeout(400)
    comprobar(await pg.is_hidden('#btnLocOn') and 'Ligera' in await pg.inner_text('#locLista'), 'al volver a abrir sigue como descargada')
    await pg.evaluate("localStorage.removeItem('pm_local')"); await pg.reload(); await pg.wait_for_timeout(600)
    await pg.click('#btnAjustes'); await pg.wait_for_timeout(400)
    comprobar(await pg.is_visible('#locLista'), 'si la IA está en el móvil, la reconoce sola')
    await pg.evaluate("localStorage.removeItem('__cache')"); await pg.reload(); await pg.wait_for_timeout(2200)
    await pg.click('#btnAjustes'); await pg.wait_for_timeout(400)
    comprobar(await pg.is_visible('#btnLocOn') and 'Descárgala otra vez' in await pg.inner_text('#stLoc'), 'si el móvil la borró, avisa y deja descargar')
    await pg.click('#btnLocOn'); await pg.wait_for_timeout(500)
    await pg.click('#btnCloseAjustes'); await pg.click('#btnStart'); await pg.click('#btnNext')
    await pg.fill('#q3', 'una plataforma'); await pg.set_input_files('#fGal', [FOTO]); await pg.wait_for_timeout(400)
    comprobar(await pg.inner_text('#lblRedactar') == 'Redactar con la IA del móvil', 'botón Redactar con la IA del móvil')
    await pg.click('#btnRedactar'); await pg.wait_for_timeout(800)
    comprobar(await pg.input_value('#despues') == RESPUESTA['despues'], 'texto redactado por la IA del móvil')
    prompt = await pg.evaluate('window.__localPrompt')
    comprobar('"boceto"' not in prompt and 'No puedes ver las fotos' in prompt, 'a la IA del móvil no se le piden marcas ni boceto')
    comprobar(await pg.is_hidden('#btnRehacer'), 'sin botón de boceto (la IA del móvil no ve fotos)')
    # Foto del después desde la galería
    await pg.set_input_files('#fDGal', [FOTO]); await pg.wait_for_timeout(500)
    comprobar(await pg.evaluate("[...document.querySelectorAll('#photos .roles button.on')].filter(b=>b.textContent==='Después').length") == 1 and await pg.evaluate("document.querySelectorAll('#photos .ph').length") == 2, 'foto del después desde la galería')
    # Fotomontaje
    await pg.click('#btnMontaje'); await pg.wait_for_timeout(300)
    comprobar(await pg.is_visible('#montaje'), 'se abre el fotomontaje')
    await pg.set_input_files('#fMonGal', [FOTO]); await pg.wait_for_timeout(400)
    await pg.fill('#monTxt', 'plataforma'); await pg.click('#btnMonTxt')
    caja = await pg.locator('#monCv').bounding_box()
    cx, cy = caja['x'] + caja['width'] / 2, caja['y'] + caja['height'] / 2
    antes = await pg.evaluate("document.getElementById('monCv').toDataURL()")
    await pg.mouse.move(cx, cy); await pg.mouse.down(); await pg.mouse.move(cx + 40, cy + 30, steps=4); await pg.mouse.up()
    movido = antes != await pg.evaluate("document.getElementById('monCv').toDataURL()") and await pg.is_visible('#monCtl')
    comprobar(movido, 'se mueve con el dedo')
    await pg.click('#btnMonOk'); await pg.wait_for_timeout(500)
    comprobar('Fotomontaje listo' in await pg.inner_text('#stDesp') and await pg.evaluate("[...document.querySelectorAll('#photos .roles button.on')].filter(b=>b.textContent==='Después').length") == 1, 'fotomontaje como foto del después')
    # Imagen con la IA del móvil
    comprobar(await pg.is_visible('#btnImgLocal'), 'botón de imagen con la IA del móvil')
    await pg.click('#btnImgLocal'); await pg.wait_for_timeout(1500)
    comprobar('Imagen creada' in await pg.inner_text('#stImgLocal'), 'imagen creada con la IA del móvil')
    comprobar(await pg.evaluate("[...document.querySelectorAll('#photos .roles button.on')].filter(b=>b.textContent==='Después').length") == 1 and await pg.evaluate("document.querySelectorAll('#photos .ph').length") == 4, 'la imagen de IA pasa a ser la foto del después (el fotomontaje queda como anexo)')
    await pg.screenshot(path=os.path.join(os.environ.get('CAPTURAS', '/tmp'), 'local_despues.png'))
    comprobar(not err, 'sin errores de JavaScript ' + str(err))
    await pg.close()


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=ARGS, executable_path=os.environ.get('CHROME') or None)
        await prueba_bienvenida(b)
        await prueba_claude(b)
        await prueba_pro(b)
        await prueba_guardar(b)
        await prueba_chatgpt(b)
        await prueba_local(b)
        await b.close()
    print('\n' + ('TODO BIEN' if not fallos else f'{len(fallos)} FALLO(S): ' + '; '.join(fallos)))
    sys.exit(1 if fallos else 0)

asyncio.run(main())
