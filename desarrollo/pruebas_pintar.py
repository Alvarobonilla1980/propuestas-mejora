#!/usr/bin/env python3
"""Pruebas de «Juego Sofía». Uso: python3 desarrollo/pruebas_pintar.py [carpeta para capturas]"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOTOS = sys.argv[1] if len(sys.argv) > 1 else None
class M(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(M, directory=RAIZ))
threading.Thread(target=srv.serve_forever, daemon=True).start()
fallos = 0
def ok(t, c):
    global fallos; fallos += not c; print(('  ✓ ' if c else '  ✗ ') + t)
with sync_playwright() as pw:
    n = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or ('/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None))
    cx = n.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, accept_downloads=True)
    pg = cx.new_page(); pg.set_default_timeout(6000); errores = []
    pg.on('pageerror', lambda e: errores.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errores.append(m.text))
    foto = lambda x: FOTOS and pg.screenshot(path=f'{FOTOS}/{x}.png')
    pg.add_init_script('window.dicho = []; window.sinVoz = []; window.robot = []; SpeechSynthesis.prototype.speak = u => robot.push(u.text)')
    pg.goto(f'http://127.0.0.1:{srv.server_port}/pintar/?fecha=2026-12-20'); pg.wait_for_timeout(500); foto('1-portada')
    px = lambda x, y: pg.evaluate('([x,y])=>[...cPinta.getContext("2d").getImageData(x,y,1,1).data]', [x, y])
    def en(x, y):
        c = pg.locator('#hoja').bounding_box(); return c['x'] + x / 900 * c['width'], c['y'] + y / 1100 * c['height']
    def toca(x, y): pg.touchscreen.tap(*en(x, y)); pg.wait_for_timeout(650)
    def traza(*pts):
        pg.mouse.move(*en(*pts[0])); pg.mouse.down()
        for q in pts[1:]: pg.mouse.move(*en(*q), steps=12)
        pg.mouse.up()
    def abre(i): pg.evaluate('i => abre(DIBUJOS.find(d => d.id === i))', i) if pg.locator(f'#cartas [data-id={i}]').count() == 0 else pg.locator(f'#cartas [data-id={i}]').click(); pg.wait_for_function('D !== null')
    pg.locator('.jue').first.click(); ok('hay 18 dibujos', pg.locator('#cartas .carta').count() == 18)

    print('Santa'); abre('santa'); ok('saluda a Sofía', pg.evaluate('dicho.slice(0, 2)') == ['¡Hola, Sofía! ¡Feliz Navidad! ¿Qué quieres pintar?', '¡Vamos a pintar a Santa Claus!'])
    pg.click('#listo', force=True); ok('sin pintar nada no baila', pg.evaluate('donde') == 'pintar')
    traza((450, 150), (860, 150)); ok('no se sale de la raya', px(450, 150)[3] == 255 and px(850, 150)[3] == 0)
    pg.click('#bAtras'); ok('deshacer', px(450, 150)[3] == 0)
    pg.click('#pMagia'); traza((450, 150), (860, 150)); ok('sin ayuda sí se sale', px(850, 150)[3] == 255)
    pg.click('#pMagia'); pg.click('#bAtras')
    pg.click('[data-t=cubo]')
    toca(450, 180); ok('el cubo rellena el gorro', px(560, 130)[:3] == [232, 40, 60] and px(450, 640)[3] == 0)
    toca(450, 720); toca(380, 940); toca(520, 920)
    pg.click('[data-c=oro]'); toca(735, 750); toca(408, 800)
    pg.click('[data-c="#ffcfa6"]'); toca(450, 360); pg.click('[data-c="#9a5b34"]'); toca(800, 640)
    pg.click('[data-c="#1f9e4f"]'); toca(120, 500); toca(640, 690)
    pg.click('[data-c="#e8283c"]'); toca(240, 700); toca(600, 640); pg.click('[data-c="#4fc6ff"]'); toca(60, 60)
    ok('el cubo rellena el fondo', px(20, 1080)[3] == 255)
    pg.click('[data-t=pincel]'); pg.click('[data-c=arco]'); traza((330, 560), (560, 560), (400, 620), (500, 660)); foto('2-santa')
    pg.click('[data-t=pegatina]'); pg.click('[data-k=copo]'); toca(110, 200); pg.click('[data-k=corazon]'); toca(140, 930); foto('3-pegatinas')
    pg.click('#listo', force=True); pg.wait_for_timeout(2600); ok('baila', pg.evaluate('bailando')); ok('la felicita y solo saluda una vez', pg.evaluate("dicho.at(-1).startsWith('¡Qué bonito, Sofía!') && dicho.filter(t => t.includes('Hola, Sofía')).length === 1")); foto('4-baile')
    e = pg.evaluate('recorta().width'); ok('el personaje va recortado, sin el fondo', 600 < e < 900)
    pg.click('#fFoto'); pg.click('#ops [data-ok="0"] >> nth=0'); ok('la cuenta mal no deja pasar', not pg.evaluate('dFoto.open'))
    pg.click('#fFoto'); foto('5-mayores'); pg.click('#ops [data-ok="1"]'); pg.wait_for_function('fotoLista')
    with pg.expect_download() as d: pg.click('#gFoto')
    ok('guarda la foto', os.path.getsize(d.value.path()) > 30000)
    pg.click('#fSeguir'); ok('se puede seguir pintando', px(560, 130)[3] == 255)
    pg.click('#pCasa'); pg.wait_for_function("donde === 'dibujos'")

    print('Copo y hoja en blanco'); abre('copo'); pg.click('[data-t=pincel]'); pg.click('[data-c="#ffffff"]')
    traza((450, 500), (450, 150)); traza((450, 250), (540, 180)); pg.click('[data-c=arco]'); traza((470, 380), (560, 330))
    ok('el copo se repite en espejo', px(450, 900)[3] == 255); foto('6-copo')
    pg.click('#listo', force=True); pg.wait_for_timeout(1500); foto('7-copo-baile'); pg.go_back(); pg.wait_for_function("donde === 'dibujos'"); ok('«atrás» vuelve a los dibujos', True)
    abre('libre'); traza((200, 200), (700, 200), (700, 700), (200, 700), (200, 195)); pg.click('[data-t=cubo]'); pg.click('[data-c=caramelo]'); toca(450, 450)
    ok('el cubo no se escapa de un cuadrado', px(450, 450)[3] == 255 and px(50, 50)[3] == 0); foto('8-libre'); pg.click('#pCasa'); pg.wait_for_function("donde === 'dibujos'")

    print('Mis dibujos'); pg.evaluate('guardando.then(() => 1)'); pg.reload(); pg.locator('.jue').first.click(); pg.click('#bAlbum'); pg.wait_for_selector('.cuadro'); pg.wait_for_timeout(300)
    ok('se guardan los 3 solos', pg.locator('.cuadro').count() == 3); foto('9-album')
    pg.locator('.cuadro .ab').nth(2).click(); pg.wait_for_function('D !== null'); ok('se recupera el dibujo', px(560, 130)[:3] == [232, 40, 60])
    pg.click('#pCasa'); pg.wait_for_function("donde === 'dibujos'"); pg.click('#bAlbum'); pg.wait_for_selector('.cuadro')
    pg.click('#aMayores'); pg.click('#ops [data-ok="1"]'); b = pg.locator('.cuadro .b').first; b.click(); b.click(); pg.wait_for_timeout(300)
    ok('borrar pide confirmar y borra', pg.locator('.cuadro').count() == 2); pg.click('#aCasa'); pg.wait_for_function("donde === 'dibujos'")

    print('Todos los dibujos se pueden pintar')
    for i in pg.evaluate('DIBUJOS.filter(d => d.svg).map(d => d.id)'):
        abre(i); z = pg.evaluate('''() => { const t = {}; for (const q of zona) t[q] = (t[q] || 0) + 1; return [Object.keys(t).length, fuera.size, Math.min(...Object.values(t)), t[-1] || 0] }''')
        ok(f'{i}: {z[0]} zonas, la más pequeña de {z[2]} puntos', z[0] >= 10 and z[1] == 1 and z[3] == 0)
        if FOTOS and i in ('dino', 'mel', 'lana', 'mel-lana'): foto('linea-' + i)
        pg.click('#pCasa'); pg.wait_for_function("donde === 'dibujos'")
    for w, h in [(320, 568), (844, 390), (820, 1180)]:
        pg.set_viewport_size({'width': w, 'height': h}); abre('gato'); pg.wait_for_timeout(150)
        c = pg.locator('#hoja').bounding_box(); u = pg.locator('#colores button').last.bounding_box()
        ok(f'cabe en {w}×{h} (hoja de {c["width"]:.0f}×{c["height"]:.0f})', c['x'] >= 0 and c['y'] + c['height'] <= h and u['y'] + u['height'] <= h + 1 and u['x'] + u['width'] <= w); foto(f'tam-{w}')
        pg.click('#pCasa'); pg.wait_for_function("donde === 'dibujos'")
    ok('todo lo que dice está grabado', pg.evaluate('!sinVoz.length && !robot.length')); print('   ', pg.evaluate('[...new Set([...sinVoz, ...robot])].join(" / ")'))
    ok('sin errores ' + '; '.join(errores), not errores); n.close()
print('TODO BIEN' if not fallos else f'{fallos} FALLOS'); sys.exit(bool(fallos))
