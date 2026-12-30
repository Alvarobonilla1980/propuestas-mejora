#!/usr/bin/env python3
"""Pruebas del juego «Pulpín»: mandos, pantallas y un robot que juega para comprobar que siempre hay camino.
Uso:  python3 desarrollo/pruebas_pulpin.py [carpeta_capturas]"""
import os, sys
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAP = sys.argv[1] if len(sys.argv) > 1 else None
fallos = []
def ok(c, t, x=''):
    print(('  ok   ' if c else ' FALLA ') + t, x)
    if not c: fallos.append(t)
# El robot va a la plataforma más alta a la que llega; el tiempo se simula, sin esperar
ROBOT = """hasta => { empieza(); modo = 'robot'; let n = 0;
  while (P.viva && P.y > cam - 40 && metros() < hasta && n++ < 120 * 900) {
    const alc = P.vy > 0 ? P.y + P.vy * P.vy / 2 / GRAV : P.y;
    const c = plats.filter(p => !p.roto && p.y < alc - 24 && p.y > cam + 5 && (P.vy > 0 || p.y < P.y - 18)).sort((a, b) => b.y - a.y)[0];
    if (c) P.tx = c.t === 'suelo' ? P.x : lim(c.x, P.x - 170, P.x + 170);
    for (const e of males) if (Math.abs(e.y - P.y) < 80 && Math.abs(e.x - P.x) < 62) { P.tx = P.x + (P.x < e.x ? -90 : 90); if (Math.hypot(e.x - P.x, e.y - P.y) < 48 && P.tinta) { modo = 'juego'; echaTinta(); modo = 'robot'; } }
    if (P.vy < -500 && P.y < cam + 70 && P.tinta) { modo = 'juego'; echaTinta(); modo = 'robot'; }
    paso(PASO);
  } const r = metros(); return [r, P.viva && P.y <= cam - 40, !P.viva]; }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None); cx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=2 if CAP else 1)
    pg = cx.new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)))
    pg.goto('file://' + RAIZ + '/pulpin/index.html'); pg.wait_for_timeout(500)
    foto = lambda n: CAP and pg.screenshot(path=f'{CAP}/pulpin_{n}.png')
    foto('inicio')
    pg.tap('#bJug'); pg.wait_for_timeout(250); ok(pg.evaluate('modo') == 'juego', 'Jugar empieza la partida')
    x = pg.evaluate('P.x'); pg.mouse.move(150, 500); pg.mouse.down(); pg.mouse.move(210, 500, steps=6); pg.wait_for_timeout(250)
    ok(pg.evaluate('P.x') > x + 50, 'Arrastrar mueve a Pulpín'); ok(pg.evaluate('P.tinta') == 1, 'Arrastrar no gasta tinta'); pg.wait_for_timeout(150); pg.mouse.up()
    pg.touchscreen.tap(200, 500); ok(pg.evaluate('P.tinta') == 0 and pg.evaluate('P.vy') > 500, 'Un toque corto echa tinta'); foto('mar')
    pg.tap('#bPau'); y = pg.evaluate('P.y'); pg.wait_for_timeout(200); ok(pg.evaluate('P.y') == y and pg.is_visible('#pausa'), 'La pausa para el juego')
    pg.tap('#bSeg'); pg.evaluate("P.vx=0; plats=[]; P.y=cam-39; P.vy=-300; tope=1234"); pg.wait_for_timeout(200)
    ok(pg.is_visible('#fin') and pg.inner_text('#finM') == '123 m', 'Al caer sale el final con los metros'); foto('fin')
    pg.reload(); ok(pg.evaluate('mejor') == 123, 'El récord se guarda')
    pg.evaluate("empieza(); males=[{x:P.x,x0:P.x,y:P.y+40,y0:P.y+40,t:0,f:0,v:0}]"); pg.wait_for_timeout(120); ok(not pg.evaluate('P.viva'), 'Un erizo te tira')
    pg.evaluate("empieza(); males=[{x:P.x,x0:P.x,y:P.y+40,y0:P.y+40,t:0,f:0,v:0}]; echaTinta()"); pg.wait_for_timeout(120); ok(pg.evaluate('P.viva && !males.some(e=>e.v===0)'), 'Con tinta se quita el erizo')
    hu = pg.evaluate("""() => { nueva(); let ant = 40, max = 0; for (let i = 0; i < 400; i++) { cam += 100; crea(); } for (const p of plats.filter(p => p.t === 'firme' || p.t === 'movil')) { max = Math.max(max, p.y - ant); ant = p.y; } return max; }""")
    ok(hu < 780 ** 2 / 2 / 1500 - 30, 'Siempre hay otra plataforma firme a un salto', f'(mayor hueco {hu:.0f} de 203)')
    rs = [pg.evaluate(ROBOT, 2300) for _ in range(12)]; print('       robot:', rs)
    ok(max(r[0] for r in rs) >= 2000, 'El robot llega a la Luna'); ok(min(r[0] for r in rs) > 60, 'El robot nunca se atasca al principio')
    if CAP:
        for n, m in (('arrecife', 330), ('superficie', 478), ('nubes', 850), ('ocaso', 1010), ('espacio', 1500), ('luna', 1960)):
            for _ in range(15):
                if pg.evaluate(ROBOT, m)[0] >= m: break
            pg.evaluate("modo='pausa'; $('zona').classList.remove('ve'); $('metros').textContent=metros()+' m'"); pg.wait_for_timeout(700); foto(n)
        pc = b.new_page(viewport={'width': 1280, 'height': 900}); pc.goto('file://' + RAIZ + '/pulpin/index.html'); pc.wait_for_timeout(500); pc.screenshot(path=f'{CAP}/pulpin_pc.png')
    # Inclinar: iPhone simulado, fuera y dentro de claude.ai
    IPH = "DeviceOrientationEvent.requestPermission = async () => { window.pedido = (window.pedido||0)+1; return 'RES'; };"
    MUEVE = "setInterval(() => dispatchEvent(new DeviceOrientationEvent('deviceorientation', {alpha:0, beta:window.B??45, gamma:window.G??20})), 30);"
    CL = "window.claude = { use: async n => n === 'permissions' ? { state: async () => sessionStorage.ok || 'EST', request: async () => { sessionStorage.ok = 'granted'; location.reload(); return new Promise(() => {}); } } : null };"
    def abre(guion):
        q = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True).new_page(); q.on('pageerror', lambda e: err.append(str(e)))
        q.add_init_script(guion); q.goto('file://' + RAIZ + '/pulpin/index.html'); q.wait_for_timeout(300); return q
    q = abre(IPH.replace('RES', 'granted') + MUEVE); q.tap('#bInc'); q.wait_for_timeout(300)
    ok(q.evaluate('conInclinar && pedido === 1'), 'Inclinar pide permiso al iPhone y se activa')
    q.tap('#bJug'); q.wait_for_timeout(150); ok(q.evaluate('P.vx') > 100, 'Inclinar a la derecha mueve a la derecha'); q.evaluate('G=-20'); q.wait_for_timeout(300); ok(q.evaluate('P.vx') < -100, 'Y a la izquierda, a la izquierda')
    q.evaluate('B=70; G=-90'); q.wait_for_timeout(300); ok(-28 < q.evaluate('inclina') < -15, 'Funciona con el móvil de pie')
    q.reload(); q.wait_for_timeout(200); q.tap('#bJug'); q.wait_for_timeout(400); ok(q.evaluate("conInclinar && modo === 'juego'"), 'La próxima vez se acuerda y pide permiso al tocar Jugar')
    q = abre(IPH.replace('RES', 'denied')); q.tap('#bInc'); q.wait_for_timeout(200); ok(not q.evaluate('conInclinar') and 'no ha dado' in q.inner_text('#bInc'), 'Si se niega el permiso, sigue con el dedo')
    q = abre(''); q.tap('#bInc'); q.wait_for_timeout(1700); ok('usa el dedo' in q.inner_text('#bInc'), 'Sin sensor avisa y sigue con el dedo')
    q = abre(CL.replace('EST', 'prompt') + IPH.replace('RES', 'granted') + MUEVE); q.tap('#bInc'); q.wait_for_timeout(900); q.tap('#bJug'); q.wait_for_timeout(500)
    ok(q.evaluate("conInclinar && modo === 'juego'"), 'En claude.ai: permiso, recarga y a jugar inclinando')
    q = abre(CL.replace('EST', 'unavailable')); ok('Safari' in q.inner_text('#bInc'), 'En la app de Claude dice que se abra en Safari'); q.tap('#bJug'); q.wait_for_timeout(200); ok(q.evaluate('modo') == 'juego', 'Y se puede jugar con el dedo')
    ok(not err, 'Sin errores', err)
    b.close()
print('Todo bien' if not fallos else f'{len(fallos)} fallos: {fallos}'); sys.exit(bool(fallos))
