#!/usr/bin/env python3
"""Pruebas de los demás juegos de «Juego Sofía» (puzles, parejas, letras, contar, busca, piano y árbol).
Uso: python3 desarrollo/pruebas_juegos.py [carpeta para capturas]"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOTOS = sys.argv[1] if len(sys.argv) > 1 else None
CHROME = os.environ.get('CHROMIUM') or ('/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None)
class M(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(M, directory=RAIZ))
threading.Thread(target=srv.serve_forever, daemon=True).start()
# '11' ('11a' a '11d'): el gran baño de Mel y Lana
# '3': el juego de limpiar · '4': el de saltos · '5': los de Cloe ('5a', '5b' y '5c', un trozo cada una) · '6': los de Cloe en cada tamaño · '7' ('7a', '7b', '7c') y '8': lo mismo con Cloe animada · '9' ('9a', '9b'): el gran baño entero · '10' ('10a', '10b', '10c'): Cocina, Peluquería y De viaje
PARTE = sys.argv[2] if len(sys.argv) > 2 else ''   # '1' juegos, '2' tamaños y temporadas; se pueden lanzar a la vez
fallos = 0
def ok(t, c):
    global fallos; fallos += not c; print(('  ✓ ' if c else '  ✗ ') + t)
with sync_playwright() as pw:
    n = pw.chromium.launch(executable_path=CHROME)
    pg = n.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True).new_page(); pg.set_default_timeout(7000); errores = []
    pg.on('pageerror', lambda e: errores.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errores.append(m.text))
    pg.add_init_script('window.dicho = []; window.sinVoz = []; window.robot = []; SpeechSynthesis.prototype.speak = u => robot.push(u.text)')
    foto = lambda x: FOTOS and pg.screenshot(path=f'{FOTOS}/j-{x}.png')
    pg.goto(f'http://127.0.0.1:{srv.server_port}/pintar/?fecha=2026-12-20'); pg.wait_for_timeout(300); foto('portada')
    ok('16 juegos en la portada', pg.locator('.jue').count() == 16)
    juego = lambda t: pg.locator('.jue', has=pg.get_by_text(t, exact=True)).click()
    premios = 0
    def premio(boton='#prCasa'):
        global premios
        pg.wait_for_selector('#premio:not(.no)', timeout=15000)
        if pg.evaluate('doble'): pg.click('#prRegalo', force=True); premios += 1; pg.wait_for_function("!$('#prRegalo').disabled"); print('  · juego de la semana: dos regalos')
        if not premios: pg.wait_for_timeout(500); foto('regalo')
        pg.click('#prRegalo', force=True); premios += 1
        if premios == 1: pg.wait_for_timeout(500); foto('regalo2')
        ok('da un premio', pg.evaluate('arbol.length') == premios); pg.click(boton)
        if boton == '#prCasa': pg.wait_for_function("donde === 'inicio'")
    def arrastra(a, b):
        pg.mouse.move(*a); pg.mouse.down(); pg.mouse.move(*b, steps=5); pg.mouse.up()

    if PARTE in ('', '1'):
        print('Puzles')
        for niv, tot in [(0, 4), (2, 12)]:
            juego('Puzles'); pg.locator('#pzNiv button').nth(niv).click()
            if not niv: foto('puzles')
            pg.locator('#pzLista [data-id=mel]').click(); pg.wait_for_function(f'piezas.length === {tot}'); pg.wait_for_timeout(100)
            dentro = pg.evaluate('''() => { const z = $('#pzZona').getBoundingClientRect(); return piezas.every(o => { const r = o.q.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return x > z.left + 20 && x < z.right - 20 && y > z.top && y < z.bottom - 20; }) }''')
            ok(f'{tot} piezas, todas a la vista', dentro); foto(f'puzle{tot}')
            sep = pg.evaluate('''() => { const l = piezas.map(o => ({ x: o.x, y: o.y, a: o.q.offsetWidth * o.k, b: o.q.offsetHeight * o.k })); return l.every((p, i) => l.every((q, j) => i === j || Math.abs(p.x - q.x) >= p.a - 1 || Math.abs(p.y - q.y) >= p.b - 1)); }''')
            ok(f'{tot} piezas sin taparse, de {pg.evaluate("Math.round(piezas[0].w * PZ.k)")} puntos', sep)
            sitio = lambda k: pg.evaluate('''k => { const z = $('#pzZona').getBoundingClientRect(), o = piezas[k]; return [z.left + o.x, z.top + o.y, z.left + o.sx, z.top + o.sy]; }''', k)
            if niv:
                for _ in range(2): c = sitio(0); d = sitio(11); arrastra(c[:2], d[2:])
                ok('mal puesta vuelve a la bandeja', pg.evaluate('!piezas[0].bien && piezas[0].x === piezas[0].cx')); ok('a la segunda sale la pista', pg.locator('.pista').count() == 1); foto('puzle-pista')
            for k in range(tot):
                c = sitio(k); arrastra((c[0] + 12, c[1] + 8), (c[2] + 16, c[3] + 2))
                if k == 4: foto('puzle-medio')
                if k == 4:
                    pg.set_viewport_size({'width': 844, 'height': 390}); pg.wait_for_timeout(450); foto('puzle-girado'); ok('al girar no se pierde nada', pg.evaluate('piezas.filter(o => o.bien).length') == 5)
                    pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(450)
            foto(f'puzle{tot}b'); ok('se completa ' + str(pg.evaluate('piezas.map((o, i) => o.bien ? 0 : i).filter(Boolean)')), pg.evaluate('piezas.every(o => o.bien)')); premio()
    
        print('Parejas'); juego('Parejas'); pg.locator('#paNiv button').nth(1).click(); foto('parejas'); pg.wait_for_timeout(3000)
        ids = pg.locator('.vuelta').evaluate_all('l => l.map(b => b.dataset.id)'); ok('12 cartas y 6 parejas', len(ids) == 12 and len(set(ids)) == 6)
        malo = next(i for i in range(1, 12) if ids[i] != ids[0]); pg.locator('.vuelta').nth(0).click(); pg.locator('.vuelta').nth(malo).click(); pg.wait_for_timeout(1500)
        ok('si no son pareja se tapan', pg.locator('.vuelta.ab').count() == 0)
        for d in set(ids):
            for i in [i for i, x in enumerate(ids) if x == d]: pg.locator('.vuelta').nth(i).click()
            pg.wait_for_timeout(450)
        premio()
    
        print('Letras'); juego('Letras'); pg.wait_for_timeout(200); foto('letras')
        REPASA = '''() => { const s = $('#leSvg'), r = s.getBoundingClientRect(), ev = (t, q) => s.dispatchEvent(new PointerEvent(t, { clientX: r.left + (q.x + 14) / 128 * r.width, clientY: r.top + (q.y + 36) / 184 * r.height, pointerId: 1, bubbles: true }));
          for (const p of [...s.querySelectorAll('.cam')]) { const L = p.getTotalLength(); ev('pointerdown', p.getPointAtLength(0)); for (let d = 0; d <= L; d += 12) ev('pointermove', p.getPointAtLength(d)); ev('pointermove', p.getPointAtLength(L)); ev('pointerup', p.getPointAtLength(L)); } return !s.querySelector('.gui'); }'''
        malas = []
        for c in pg.evaluate('Object.keys(TRAZOS)'):
            pg.evaluate('c => abreLetra([c], 0, false)', c)
            if not pg.evaluate(REPASA): malas.append(c)
        ok('todas las letras y números se pueden repasar ' + ''.join(malas), not malas); pg.evaluate("ir('letras')")
        pg.click('#lNombre')
        ok('un toque suelto no completa la letra', pg.evaluate('''() => { const s = $('#leSvg'); s.dispatchEvent(new PointerEvent('pointerdown', { clientX: 200, clientY: 800, bubbles: true })); return !!s.querySelector('.gui') }'''))
        for i in range(5):
            pg.wait_for_function(f'LE.i === {i}'); pg.wait_for_timeout(60); ok('SOFIA'[i], pg.evaluate(REPASA))
            if i == 1: pg.wait_for_timeout(400); foto('sofia')
            if i == 2: pg.wait_for_function('LE.i === 3'); pg.wait_for_timeout(700); foto('sofia2')
        premio(); ok('dice que ha escrito Sofía', pg.evaluate("dicho.includes('¡Has escrito Sofía!')"))
    
        print('Contar'); juego('Contar')
        for i in range(5):
            pg.wait_for_function(f"CO.r === {i} && !document.querySelector('#coPerra.salta')"); pg.wait_for_timeout(80); foto(f'contar{i}') if i < 2 else 0
            k = pg.evaluate('CO.n')
            if i % 2: pg.click(f'#coOps [data-v="{k}"]')
            else:
                for q in range(k): pg.locator('#coCosas button:not([disabled])').first.click()
        premio()
    
        print('Busca'); juego('Busca')
        ok('cada pregunta tiene una sola buena', pg.evaluate('''() => { for (const k in PREGUNTAS) for (let i = 0; i < 15; i++) { const P = PREGUNTAS[k](); if (new Set(P.l.map(x => x.h)).size !== P.l.length || /undefined/.test(JSON.stringify(P))) return false; } return true; }'''))
        pg.evaluate("BU.tipos = ['cosa', 'color', 'sombra', 'letra', 'inicial', 'grande']; pregunta('')")
        for i in range(6):
            pg.wait_for_function(f"BU.r === {i} && !document.querySelector('#buOps .ok')"); pg.wait_for_timeout(120); foto(f'busca{i}')
            if not i: pg.locator('#buOps button:not([data-ok])').first.click(); ok('si falla, puede seguir', pg.evaluate('BU.r') == 0)
            pg.click('#buOps [data-ok]')
        premio()
    
        print('Piano'); juego('Piano'); pg.click('[data-k=alegria]'); pg.wait_for_timeout(150); foto('piano')
        r = pg.evaluate('''async () => { const m = ac.createAnalyser(); m.fftSize = 2048; salida.connect(m); const out = []; for (const b of $('#piTeclas').children) { b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await new Promise(r => setTimeout(r, 120)); const d = new Float32Array(2048); m.getFloatTimeDomainData(d); out.push(Math.max(...d.map(Math.abs))); } return [ac.state, ...out]; }''')
        ok(f'las 8 teclas suenan ({r[0]}, volumen {min(r[1:]):.2f}–{max(r[1:]):.2f})', r[0] == 'running' and min(r[1:]) > .2)
        pg.evaluate("$('#bSon').onclick(); abrePiano()"); ok('sin sonido, sale el altavoz para ponerlo', pg.locator('#piSon').is_visible()); pg.click('#piSon'); ok('y lo pone', pg.evaluate('son') and pg.locator('#piSon').is_hidden())
        pg.evaluate("ac.suspend()"); pg.wait_for_timeout(100); pg.touchscreen.tap(40, 600); pg.wait_for_timeout(200); ok('si el móvil lo apaga, un toque lo enciende', pg.evaluate('ac.state') == 'running'); pg.click('[data-k=alegria]')
        for _ in range(30): pg.locator('#piTeclas .toca').dispatch_event('pointerdown')
        premio('#prArbol'); pg.wait_for_timeout(300); ok('los premios están en el árbol', pg.locator('.ad').count() == premios); foto('arbol')
        c = pg.locator('.ad').first.bounding_box(); arrastra((c['x'] + 20, c['y'] + 20), (100, 300)); y = pg.evaluate('arbol.map(q => q.y).join()'); pg.reload()
        ok('se guardan donde los pone', pg.evaluate('arbol.map(q => q.y).join()') == y)
    
        print('Puzle con su dibujo'); pg.locator('.jue').first.click(); pg.click('.carta[data-id=gato]'); pg.wait_for_function('D !== null'); pg.click('[data-t=cubo]')
        c = pg.locator('#hoja').bounding_box(); pg.touchscreen.tap(c['x'] + c['width'] * .5, c['y'] + c['height'] * .5); pg.wait_for_timeout(650)
        pg.click('#pCasa'); pg.click('#dCasa'); pg.wait_for_function("donde === 'inicio'"); juego('Puzles'); pg.click('.carta.mia'); pg.wait_for_function("donde === 'puzle'"); pg.wait_for_timeout(200); foto('puzle-mio')
        pg.go_back(); pg.wait_for_function("donde === 'puzles'"); pg.wait_for_timeout(100); pg.go_back(); pg.wait_for_function("donde === 'inicio'"); ok('«atrás» sube de nivel en nivel', True)
    
    if PARTE in ('', '3'):
        print('Limpia'); juego('Limpia'); pg.wait_for_function("[...document.querySelectorAll('#liLista img')].every(i => i.src.startsWith('data:image/png'))"); foto('limpias')
        ok('8 cosas para limpiar', pg.locator('#liLista .carta').count() == 8)
        def limpia(id, fotos):
            for et in range(pg.evaluate(f"1 + SUCIAS.find(d => d.id === '{id}').mas.length")):
                pg.wait_for_function(f"donde === 'limpia' && LI.cosa.id === '{id}' && LI.et === {et} && !LI.ocupado"); pan, us = pg.evaluate('[LI.d.id, LI.u]'); ok(f'{id} {et + 1}/4, {pan}: empieza sucia', pg.evaluate('queda()') > 1200)
                pg.wait_for_timeout(500 if et else 0); b = pg.locator('#liZona' if pg.evaluate('!!LI.d.llena') else '#liHoja').bounding_box()
                if pg.evaluate('!!LI.d.llena'): b['height'] -= pg.locator('#liPie').bounding_box()['height']
                for paso, u in enumerate(us):
                    if fotos: foto(f'li-{id}-{et}{paso}')
                    if paso == 1 and not et:
                        antes = pg.evaluate('queda()'); arrastra((b['x'] + b['width'] / 2, b['y'] + b['height'] * .7), (b['x'] + b['width'] * .7, b['y'] + b['height'] * .7)); ok('con otra herramienta no limpia', pg.evaluate('queda()') == antes)
                    pg.locator('#liUtil button').nth(paso).click(force=True)
                    for f in range(26):
                        y = b['y'] + b['height'] * (f + .5) / 26; pg.mouse.move(b['x'] + 2, y); pg.mouse.down(); pg.mouse.move(b['x'] + b['width'] - 2, y, steps=6); pg.mouse.up()
                        if pg.evaluate(f'LI.paso !== {paso} || LI.d.id !== "{pan}"'): break
                    ok(f'  {u} acaba en {f + 1} pasadas', pg.evaluate('LI.paso') == paso + 1)
                ok('  sale la sorpresa y queda limpia', pg.evaluate("LI.visto && [...document.querySelectorAll('#liHoja canvas')].every(c => !c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v))"))
                if fotos: foto(f'li-{id}-{et}9')
        pg.click('#liLista [data-id=vater]'); limpia('vater', True); premio('#prOtra'); pg.wait_for_function("LI.cosa.id === 'banera' && !LI.ocupado"); pg.go_back(); pg.wait_for_function("donde === 'limpias'"); pg.go_back(); pg.wait_for_function("donde === 'inicio'")
        for w, h in [(800, 1280), (1280, 800), (844, 390)]:
            pg.set_viewport_size({'width': w, 'height': h}); juego('Limpia'); pg.click('#liLista [data-id=vater]'); pg.wait_for_function("LI.d.id === 'vater' && !LI.ocupado"); pg.wait_for_timeout(100); foto(f'li-pared-{w}-0')
            pg.evaluate('LI.et = 1; abrePantalla()'); pg.wait_for_function("LI.d.id === 'pared' && !LI.ocupado"); pg.wait_for_timeout(100); foto(f'li-pared-{w}-1'); b = pg.locator('#liZona').bounding_box()
            ok(f'la pared llena la pantalla en {w}×{h}', pg.evaluate("(() => { const a = $('#liHoja').getBoundingClientRect(), z = $('#liZona').getBoundingClientRect(); return a.left <= z.left + 1 && a.right >= z.right - 1 && a.top <= z.top + 1 && a.bottom >= z.bottom - 1; })()"))
            for f in range(9): y = b['y'] + b['height'] * (f + .5) / 26; pg.mouse.move(b['x'] + 2, y); pg.mouse.down(); pg.mouse.move(b['x'] + b['width'] * .8, y, steps=6); pg.mouse.up()
            foto(f'li-pared-{w}-2'); pg.go_back(); pg.wait_for_function("donde === 'limpias'"); pg.go_back(); pg.wait_for_function("donde === 'inicio'")
        pg.set_viewport_size({'width': 390, 'height': 844})
        pg.set_viewport_size({'width': 800, 'height': 1280}); ok('todas tienen pared, y va la segunda', pg.evaluate("SUCIAS.every(d => PANTALLAS[d.mas[0]].con && d.mas.at(-1) === 'manos')"))
        for id in ['mel', 'nevera', 'ventilador', 'coche', 'zapatilla']:
            juego('Limpia'); pg.click(f'#liLista [data-id={id}]')
            for et in (0, 1, 2): pg.evaluate(f'if (LI.et !== {et}) {{ LI.et = {et}; abrePantalla(); }}'); pg.wait_for_function(f"LI.cosa.id === '{id}' && LI.d.id === LI.todas[{et}].id && !LI.ocupado"); pg.wait_for_timeout(500 if et > 1 else 100); foto(f'li-w-{id}-{et}')
            pg.go_back(); pg.wait_for_function("donde === 'limpias'"); pg.go_back(); pg.wait_for_function("donde === 'inicio'")
        pg.set_viewport_size({'width': 390, 'height': 844})
        # todas las pantallas nuevas, limpias y sucias, en una hoja
        pg.evaluate('''async () => { const c = lienzo(2240, 2160), x = c.getContext('2d'); x.fillStyle = '#bfeaf5'; x.fillRect(0, 0, 2240, 2160); let i = 0; for (const k in PANTALLAS) { const d = { ...PANTALLAS[k], svg: PANTALLAS[k].svg() }, im = await cargaImg(aUrl(svgSucia(d))), q = ensucia(d, im, .3), X = i % 8 * 280, Y = (i / 8 | 0) * 720; for (const [s, y] of [[[im], 0], [[im, q.B, q.A], 345]]) for (const z of s) x.drawImage(z, X + 5, Y + y, 270, 330); i++; } window.hojaP = c.toDataURL(); }''')
        if FOTOS: import base64; open(f'{FOTOS}/j-pantallas.png', 'wb').write(base64.b64decode(pg.evaluate('hojaP').split(',')[1]))
        for w, h in [(320, 568), (844, 390), (800, 1280)]:
            pg.set_viewport_size({'width': w, 'height': h}); juego('Limpia'); pg.click('#liLista [data-id=coche]'); pg.wait_for_function("LI.d.id === 'coche' && !LI.ocupado"); pg.wait_for_timeout(150); foto(f'li-{w}')
            ok(f'cabe en {w}×{h}', pg.evaluate('''() => { const q = s => $(s).getBoundingClientRect(), a = q('#liHoja'), l = [...$('#liUtil').children].map(b => b.getBoundingClientRect()); return a.width > 150 && l.concat([a, q('#liMel')]).every(r => r.left >= -1 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1) && l.every(r => r.right <= a.left + 1 || r.left >= a.right - 1 || r.top >= a.bottom - 1); }'''))
            pg.go_back(); pg.wait_for_function("donde === 'limpias'"); pg.go_back(); pg.wait_for_function("donde === 'inicio'")
    if PARTE in ('', '4'):
        print('Saltos'); juego('Saltos'); pg.wait_for_function("[...document.querySelectorAll('#saLista img')].every(i => i.src.startsWith('data:'))"); pg.wait_for_timeout(200); foto('saltos')
        ok('6 mundos', pg.locator('.mundo').count() == 6)
        # juega: k = 'nada' (sin tocar), 'bien' (salta en los huecos y bajo las cajas) o 'loco' (salta sin parar)
        JUEGA = '''([i, k]) => { SA = creaNivel(MUNDOS[i]); SA.i = i; SA.dir = 1; let caidas = 0, b = null, t = 0, malo = 0; const g = luego_; for (; t < 9000 && !SA.fin; t++) { if (SA.burbuja && b !== SA.burbuja) caidas++; b = SA.burbuja;
          const s = SA.suelos.find(([a, c]) => SA.x > a - 21 && SA.x < c + 21), borde = SA.sobre ? SA.sobre.x + SA.sobre.w : s ? s[1] : 0;
          if (k === 'bien' && !SA.aire && (borde - SA.x < 25 && (SA.sobre ? SA.sobre.mueve : true) || SA.cajas.some(c => !c.fuera && c.x - SA.x > 40 && c.x - SA.x < 90))) saltaPerra(); if (k === 'loco' && t % 9 === 0) saltaPerra();
          mueveSalto(1 / 60); if (!isFinite(SA.x + SA.y) || SA.y > 260) malo++; } return { fin: SA.fin > 0, seg: t / 60 | 0, caidas, huesos: SA.n, de: SA.huesos.length, cajas: SA.cajas.filter(c => c.fuera).length + '/' + SA.cajas.length, malo }; }'''.replace("const g = luego_; ", '')
        pg.evaluate("window.llega0 = llegaSalto; llegaSalto = () => { SA.fin = .01; }; 0")
        for i in range(6):
            q = {k: pg.evaluate(JUEGA, [i, k]) for k in ('nada', 'bien', 'loco')}; print('   ', q)
            ok(f'mundo {i + 1}: siempre se llega a la meta', all(v['fin'] and not v['malo'] for v in q.values())); ok(f'mundo {i + 1}: saltando bien no se cae', q['bien']['caidas'] == 0)
        pg.evaluate("llegaSalto = llega0; 0")
        pg.click('#saPerra [data-q=lana]'); ok('se elige a Lana', pg.evaluate("perra") == 'lana'); pg.locator('.mundo').first.click(); pg.wait_for_function("donde === 'salto' && SA && !SA.fin && SA.espera <= 0"); foto('sa-1')
        pg.touchscreen.tap(200, 500); ok('al tocar, salta', pg.evaluate('SA.aire && SA.vy < 0')); pg.wait_for_timeout(200); foto('sa-2')
        def escena(nombre, i, js, seg=0):
            pg.evaluate("([i, js, seg]) => { const v = SA; SA = creaNivel(MUNDOS[i]); SA.i = i; SA.dir = 1; eval(js); for (let t = 0; t < seg * 60; t++) mueveSalto(1 / 60); SA.parado = true; }", [i, js, seg]); pg.wait_for_timeout(120); foto(nombre)
        escena('sa-3', 1, "SA.x = SA.plats.find(q => q.mueve).x - 60; SA.y = -100; SA.vy = 300; SA.aire = true; SA.saltos = 2", .5); escena('sa-4', 2, "SA.x = SA.cajas.find(c => c.p).x - 40; SA.vuela = 6; SA.y = -200", 1); escena('sa-5', 3, "SA.x = SA.bichos[0].x - 150", .1); escena('sa-6', 4, "SA.x = SA.camas[0].x - 60", .75)
        escena('sa-7', 0, "SA.x = SA.suelos[0][1] - 10", 1.3); ok('la burbuja la rescata', pg.evaluate('!!SA.burbuja')); escena('sa-8', 5, "SA.x = SA.meta - 700; SA.n = 41", .2)
        pg.evaluate("SA.parado = false"); pg.wait_for_function('SA.fin > 1'); foto('sa-9'); premio('#prOtra'); pg.wait_for_function("SA.i === 0"); ok('pasa al siguiente mundo', True)
        pg.click('#salto .vuelve'); ok('estrella en el mundo terminado', pg.locator('.mundo.hecha').count() == 1); pg.click('#saModo'); pg.locator('.mundo').nth(1).click(); pg.wait_for_function("donde === 'salto' && SA.i === 1 && SA.espera <= 0"); ok('con flechas espera quieta', pg.evaluate('SA.x') == 90)
        b = pg.locator('#saBot [data-d="1"]').bounding_box(); pg.mouse.move(b['x'] + 30, b['y'] + 30); pg.mouse.down(); pg.wait_for_function('SA.x > 200'); foto('sa-10'); pg.mouse.up(); pg.wait_for_timeout(700); x = pg.evaluate('SA.x'); pg.wait_for_timeout(100); ok('al soltar la flecha, para', abs(pg.evaluate('SA.x') - x) < 3)
        for w, h in [(320, 568), (844, 390), (800, 1280)]:
            pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(200); foto(f'sa-{w}'); ok(f'cabe en {w}×{h}', pg.evaluate("[...document.querySelectorAll('#saBot button, #salto .barra > *')].filter(b => b.offsetWidth).every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; }) && $('#saC').offsetHeight > 200"))
        pg.go_back(); pg.wait_for_function("donde === 'saltos'"); pg.set_viewport_size({'width': 320, 'height': 568}); ok('la elección cabe en 320', pg.evaluate("$('#saModo').getBoundingClientRect().right <= 320")); foto('saltos-320')
    if PARTE in ('', '4'):
        print('Voces'); falta = pg.evaluate(f"Object.keys(({open(os.path.join(RAIZ, 'desarrollo', 'voces_sofia_frases.js')).read()[open(os.path.join(RAIZ, 'desarrollo', 'voces_sofia_frases.js')).read().index('() =>'):]})()).filter(k => !VOCES.f[k])"); ok(f'todas las frases están grabadas {falta[:5]}', not falta)
        falta = pg.evaluate("(() => { const m = new Set(); for (const k in PREGUNTAS) for (let i = 0; i < 150; i++) { const P = PREGUNTAS[k](); for (const t of [P.voz || P.q, P.si ? P.si(P.l[0]) : '¡Sí!', ...P.l.map(x => P.es(x))]) for (const q of trozos(t)) if (!VOCES.f[claveVoz(q)]) m.add(q); } return [...m]; })()"); ok(f'y las de Busca {falta[:5]}', not falta)
        d = pg.evaluate("(async () => { audio(); const b = await traeVoces(), l = []; for (const k in VOCES.f) l.push([k, (await bufer(b, k)).duration]); return l; })()"); mal_ = [q for q in d if not .15 < q[1] < 9]; ok(f'las {len(d)} suenan ({sum(q[1] for q in d) / 60:.0f} minutos) {mal_[:4]}', d and not mal_)
        pg.evaluate("di('¡Muy bien! ¡Prueba otra vez!')"); pg.wait_for_function('hablando.length === 2'); pg.evaluate('calla()'); ok('se calla', pg.evaluate('!hablando.length'))
    if PARTE in ('', '5', '5a', '5b', '5c'):
        print('Cloe'); juego('Cloe'); pg.wait_for_function("donde === 'cloes'"); pg.wait_for_function("[...document.querySelectorAll('#cloes img')].every(i => i.complete && i.naturalWidth)"); foto('cl-menu')
        ok('8 juegos', pg.locator('#cLista .cjue').count() == 8); hoja = lambda i: pg.locator('#cLista .cjue').nth(i).click()
        centro = lambda s: (lambda b: (b['x'] + b['width'] / 2, b['y'] + b['height'] / 2))(pg.locator(s).bounding_box())
        def en(id, x, y): b = pg.locator(f'#{id}T').bounding_box(); return b['x'] + b['width'] * x / 100, b['y'] + b['height'] * y / 100
        libre = lambda: pg.wait_for_function('!C_.ocupado')
        def fin(id, n): premio('#prOtra'); ok(f'{id}: huella en el carné', pg.evaluate('CL.length') == n); pg.click(f'#{id} .vuelve'); pg.wait_for_function("donde === 'cloes'")
        def cuerpo():
            for r in range(6):
                libre(); k = pg.evaluate('CC.l[CC.r]'); x, y = pg.evaluate('k => sitioC(k)', k)
                if not r: m = pg.evaluate("k => sitioC(k === 'pata' ? 'oreja' : 'pata')", k); pg.touchscreen.tap(*en('ccuerpo', *m)); ok('si se equivoca, sigue', pg.evaluate('CC.r === 0 && !C_.ocupado'))
                pg.touchscreen.tap(*en('ccuerpo', x, y)); pg.wait_for_timeout(500); foto(f'cl-cuerpo-{k}'); pg.wait_for_function(f'CC.r === {r + 1}')
        def medico():
            for r in range(7):
                libre(); pg.wait_for_function(f'CM.r === {r}'); m = pg.evaluate('MEDICO[CM.r]'); p = pg.evaluate('k => sitioC(k)', m['en'])
                if not r: arrastra(centro('#cmedicoP [data-k=galleta]'), en('cmedico', *p)); ok('otra herramienta no vale', pg.evaluate('CM.r === 0 && !C_.ocupado'))
                arrastra(centro(f"#cmedicoP [data-k={m['k']}]"), en('cmedico', *p)); pg.wait_for_timeout(700); foto(f"cl-medico-{m['k']}"); pg.wait_for_function(f'CM.r === {r + 1}')
        def comer():
            for r in range(8):
                libre(); pg.wait_for_function(f"CO2.r === {r} && document.querySelector('#ccomerP .cutil')"); pg.wait_for_timeout(450); si = pg.evaluate('CO2.l[CO2.r][2]'); bien_, otro = ((17, 91), (14, 58))[:: 1 if si else -1]
                if r < 3: arrastra(centro('#ccomerP .cutil'), en('ccomer', *otro)); ok('al revés no vale', pg.evaluate(f'CO2.r === {r} && !C_.ocupado')); pg.wait_for_timeout(300)
                arrastra(centro('#ccomerP .cutil'), en('ccomer', *bien_)); pg.wait_for_timeout(300); foto(f'cl-comer-{r}'); pg.wait_for_function(f'CO2.r === {r + 1}')
        def paseo():
            pg.click('#cpaseoP [data-k=piruleta]'); ok('la piruleta no entra', not pg.locator('#cpaseoP .usada').count())
            pg.click('#cpaseoP [data-k=correa]'); arrastra(centro('#cpaseoP [data-k=agua]'), en('cpaseo', 20, 80)); pg.click('#cpaseoP [data-k=bolsa]'); pg.wait_for_function('CS.e === 1'); pg.wait_for_timeout(900); foto('cl-rojo')
            pg.click('#cCruza'); ok('en rojo no se cruza', pg.evaluate('CS.e === 1 && !C_.ocupado')); pg.wait_for_function('CS.v', timeout=15000); pg.wait_for_timeout(200); foto('cl-verde'); ok('en verde no pasan coches', not pg.locator('.ccoche').count()); pg.click('#cCruza', force=True); pg.wait_for_timeout(1300); foto('cl-cruza')
            pg.wait_for_function('CS.e === 2'); pg.wait_for_timeout(300); o = '#cpaseoP [data-k=bolsa]'; arrastra(centro(o), en('cpaseo', 24, 93)); ok('recoge la caca', pg.locator('.cutil.llena').count() == 1); arrastra(centro(o), en('cpaseo', 16, 56)); pg.wait_for_timeout(200); foto('cl-papelera'); pg.wait_for_function('CS.e === 3')
            for i in range(5): libre(); pg.wait_for_timeout(950); pg.touchscreen.tap(*centro('#cPelota')); pg.wait_for_timeout(900); i or foto('cl-pelota')
        def donde_():
            for r in range(6):
                libre(); pg.wait_for_function(f"CD.r === {r}"); k = pg.evaluate('CD.l[CD.r]'); p = pg.evaluate('k => LUGARES[k][1]', k)
                if not r: m = pg.evaluate("k => LUGARES[k === 'encima' ? 'dentro' : 'encima'][1]", k); arrastra(centro('#cdondeP .cutil'), en('cdonde', *m)); ok('mal puesta, no avanza', pg.evaluate('CD.r === 0 && C_.ocupado')); libre()
                arrastra(centro('#cdondeP .cutil'), en('cdonde', *p)); pg.wait_for_timeout(700); foto(f'cl-donde-{k}'); pg.wait_for_function(f'CD.r === {r + 1}')
        def dice():
            for r in range(4):
                pg.wait_for_function(f'CI.l.length === {r + 2} && !C_.ocupado', timeout=16000); r or foto('cl-dice')
                if not r: pg.locator('.cpose').nth(pg.evaluate('(CI.l[0] + 1) % 4')).click(); ok('si falla, lo repite', pg.evaluate('C_.ocupado && CI.l.length === 2')); pg.wait_for_function('!C_.ocupado', timeout=16000)
                for i in pg.evaluate('CI.l'): pg.locator('.cpose').nth(i).click(); pg.wait_for_timeout(120)
        def dia():
            foto('cl-dia'); pg.click('.cpola[data-k="3"]'); ok('la noche no va primero', pg.evaluate('CE.i === 0'))
            for i in range(4): libre(); pg.click(f'.cpola[data-k="{i}"]'); pg.wait_for_timeout(500); i == 2 and foto('cl-dia-2')
        def puzle():
            pg.wait_for_function("donde === 'puzle' && piezas.length"); pg.wait_for_timeout(300); foto('cl-puzle')
            for k in range(pg.evaluate('piezas.length')): c = pg.evaluate("k => { const z = $('#pzZona').getBoundingClientRect(), o = piezas[k]; return [z.left + o.x, z.top + o.y, z.left + o.sx, z.top + o.sy]; }", k); arrastra(c[:2], c[2:])
        for i, (id, f) in list(enumerate([('ccuerpo', cuerpo), ('cmedico', medico), ('ccomer', comer), ('cpaseo', paseo), ('cdonde', donde_), ('cdice', dice), ('cdia', dia), ('puzle', puzle)]))[{'5b': 4, '5c': 3}.get(PARTE, 0):{'5a': 3, '5c': 4}.get(PARTE, 8)]:
            if (PARTE, i) in (('5b', 4), ('5c', 3)): pg.evaluate("['ccuerpo', 'cmedico', 'ccomer', 'cpaseo'].slice(0, %d).forEach(hechoCloe); 0" % i); pg.wait_for_timeout(300)
            hoja(i); print('  ·', id); f()
            if i < 7: fin(id, i + 1)
        if PARTE not in ('5a', '5c'):
            pg.wait_for_selector('#premio:not(.no)'); pg.click('#prRegalo', force=True); premios += 1; pg.click('#prCasa'); pg.wait_for_function("donde === 'ccarne'"); pg.wait_for_timeout(1500); foto('cl-carne'); ok('carné completo, con su medalla', pg.locator('.ccar.ya').count() == 1)
            pg.click('#ccarne .vuelve'); pg.wait_for_function("donde === 'cloes'"); foto('cl-menu2'); ok('8 estrellas', pg.locator('.cjue.hecha').count() == 8); pg.go_back(); pg.wait_for_function("donde === 'inicio'")
            juego('Puzles'); pg.locator('#pzLista .carta').first.click(); pg.wait_for_function("donde === 'puzle'"); pg.click('#puzle .vuelve'); ok('los otros puzles vuelven a su sitio', pg.evaluate("donde === 'puzles'")); pg.click('#puzles .vuelve'); pg.wait_for_function("donde === 'inicio'")
    if PARTE in ('', '6'):
        print('Cloe: tamaños')
        for w, h in [(320, 568), (844, 390), (800, 1280), (1280, 800)]:
            pg.set_viewport_size({'width': w, 'height': h}); pg.evaluate('abreCloes(true)')
            for id, js in [('ccuerpo', 'abreCuerpo()'), ('cmedico', 'abreMedico()'), ('ccomer', 'abreComer()'), ('cpaseo', 'abrePaseo()'), ('cpaseo', 'semaforoC()'), ('cdonde', 'abreDonde()'), ('cdice', 'abreDice()'), ('cdia', 'abreDia()'), ('ccarne', 'abreCarne()')]:
                pg.evaluate(js + '; 0'); pg.wait_for_timeout(150); r = pg.evaluate("""() => [...document.querySelectorAll('.p.ver .cpie > *, .p.ver .ctab, .p.ver .barra button, .p.ver .ccar')].filter(b => b.offsetWidth).filter(b => { const r = b.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map(b => b.className)""")
                ok(f'{js} cabe en {w}×{h} {r[:3]}', not r); foto(f'cl-{w}-{js[:-2]}')
            pg.evaluate("ir('inicio'); 0")
        pg.set_viewport_size({'width': 390, 'height': 844})
    if PARTE in ('', '7', '7a', '7b', '7c'):
        print('Cloe animada'); juego('Cloe animada'); pg.wait_for_function("donde === 'animada'"); pg.wait_for_function("[...document.querySelectorAll('#cLista2 img')].every(i => i.complete && i.naturalWidth)"); foto('ca-menu'); ok('va aparte de la Cloe de verdad', pg.locator('#cloes #cLista2').count() == 0 and pg.locator('#animada #cLista').count() == 0); ok('8 tarjetas', pg.locator('#cLista2 .cjue').count() == 8)
        # toca en el lienzo, en medidas del juego; q es una expresión que da {x, y}
        def pos(q): return pg.evaluate("q => { const s = eval('(' + q + ')'), b = lienzoA.getBoundingClientRect(); return [b.left + b.width / 2 + s.x * AX.k, b.top + b.height / 2 + s.y * AX.k]; }", q)
        def dale(q): pg.touchscreen.tap(*pos(q))
        libreA = lambda t=20000: pg.wait_for_function('!C_.ocupado', timeout=t)
        def abre(i): pg.locator('#cLista2 .cjue').nth(i + 1).click(); pg.wait_for_function('AX.t > .1')
        def finA(id): premio('#prOtra'); pg.wait_for_function('AX.t > .05 && AX.t < 5'); ok(f'{id}: se guarda y da su disfraz', pg.evaluate('id => JA_OK.includes(id) && TRAJES[trajeC].de === id', id)); pg.click(f'#{id} .vuelve'); pg.wait_for_function("donde === 'animada'")
        def pinta():
            for r in range(6):
                libreA(); pg.wait_for_function(f'PIN_.r === {r}'); l = pg.evaluate('MUNDO_C[PIN_.r][2]')
                if r in (0, 3): mal_ = ['rojo'] if r == 0 else ['rojo', 'azul']; [(libreA(), dale(f"cubosP().find(q => q.k === '{k}')"), pg.wait_for_timeout(700)) for k in mal_]; libreA(); ok('si se equivoca, sigue', pg.evaluate(f'PIN_.r === {r} && PIN_.fallos === 1'))
                for k in l: libreA(); dale(f"cubosP().find(q => q.k === '{k}')"); pg.wait_for_timeout(700)
                pg.wait_for_timeout(900); foto(f'ca-pinta-{r}')
            pg.wait_for_function('PIN_.arco'); pg.wait_for_timeout(1900); foto('ca-pinta-fin')
        def espacio():
            dale('sitioNum(ES.nums.find(q => q.n === 2))'); ok('otro número no vale', pg.evaluate('ES.n === 5'))
            for u in (5, 4, 3, 2, 1): dale(f'sitioNum(ES.nums.find(q => q.n === {u}))'); pg.wait_for_timeout(150)
            pg.wait_for_timeout(2300); foto('ca-despega')
            for r in range(6):
                pg.wait_for_function(f"ES.fase === 'viaje' && ES.r === {r} && !C_.ocupado", timeout=20000); pg.wait_for_timeout(900)
                if not r: dale('sitioPl(ES.op.find(q => q.k !== ES.l[0]))'); ok('otro planeta no vale', pg.evaluate('!C_.ocupado && ES.r === 0'))
                foto(f'ca-esp-{r}'); dale('sitioPl(ES.op.find(q => q.k === ES.l[ES.r]))'); pg.wait_for_timeout(1700); foto(f"ca-pl-{pg.evaluate('ES.l[ES.r]')}")
        def bucea():
            for r in range(3):
                pg.wait_for_function(f'BC.r === {r} && !C_.ocupado'); letras = pg.evaluate('BC.w.length')
                for i in range(letras):
                    pg.wait_for_function(f'BC.i === {i}'); x, y = pos('BC.b.find(q => q.l === BC.w[BC.i])'); pg.mouse.move(x, y); pg.mouse.down()
                    for _ in range(80):
                        if pg.evaluate(f'BC.i !== {i} || BC.fin > 0'): break
                        x, y = pos('BC.b.find(q => q.l === BC.w[BC.i]) || BC'); pg.mouse.move(x + 2, y); pg.wait_for_timeout(80)
                    pg.mouse.up(); (r, i) == (1, 2) and foto('ca-bucea')
                pg.wait_for_timeout(600); foto(f'ca-bucea-{r}')
        def excava():
            for i in range(6):
                x, y = pos(f'sitioE(EX.h[{i}])'); pg.mouse.move(x - 40, y); pg.mouse.down()
                for k in range(14): pg.mouse.move(x + (28 if k % 2 else -28), y + k - 6, steps=4)
                pg.mouse.up(); ok(f'hueso {i + 1}', pg.evaluate(f'EX.h[{i}].k > 0')); i == 2 and (pg.wait_for_timeout(300), foto('ca-excava'))
            pg.wait_for_function('EX.fin'); pg.wait_for_timeout(500); foto('ca-dino-0'); pg.wait_for_timeout(1500); foto('ca-dino-1')
        def baila():
            for r in range(3):
                pg.wait_for_function(f'BA.r === {r} && !C_.ocupado', timeout=30000)
                if not r: dale('pasoS(0)'); pg.wait_for_timeout(60); dale('huecoS(0, 3)'); ok('se puede quitar un paso', pg.evaluate('BA.l.length === 0'))
                for i in range(r + 3): dale(f'pasoS({(i * 2 + r) % 6})'); pg.wait_for_timeout(80)
                pg.wait_for_function('BA.act === 1'); pg.wait_for_timeout(300); foto(f'ca-baila-{r}')
        def siente():
            for r in range(5):
                pg.wait_for_timeout(1500); k = pg.evaluate('SI.k'); foto(f'ca-{k}-1'); pg.wait_for_function(f"SI.r === {r} && SI.fase === 'cara'", timeout=20000); pg.wait_for_timeout(500)
                if not r: dale('opS(SI.op.findIndex(q => q !== SI.k))'); ok('otra cara no vale', pg.evaluate("SI.fase === 'cara' && !C_.ocupado"))
                foto(f'ca-{k}-2'); dale('opS(SI.op.indexOf(SI.k))'); pg.wait_for_function("SI.fase === 'ayuda'"); pg.wait_for_timeout(500); foto(f'ca-{k}-3')
                if not r: dale('opS(SI.op.findIndex(q => q !== EMO[SI.k].r))'); ok('otra cosa no vale', pg.evaluate("SI.fase === 'ayuda' && !C_.ocupado"))
                dale('opS(SI.op.indexOf(EMO[SI.k].r))'); pg.wait_for_timeout(2600); foto(f'ca-{k}-4'); pg.wait_for_function(f"SI.fase === 'mira' || SI.r > {r}", timeout=9000)
        L7 = [('cpinta', pinta, 'a'), ('cespacio', espacio, 'a'), ('cbucea', bucea, 'b'), ('cexcava', excava, 'b'), ('cbaila', baila, 'b'), ('csiente', siente, 'c')]
        for i, (id, f, q) in enumerate(L7):
            if PARTE in ('', '7', '7' + q): print('  ·', id); abre(i); f(); finA(id)
        if PARTE in ('', '7', '7c'):
            pg.evaluate("{ const i = JA_OK.indexOf('cpinta'); if (i >= 0) JA_OK.splice(i, 1); }"); abre(6); pg.wait_for_timeout(400); dale('percha(0)'); ok('lo que no se ha ganado tiene candado', pg.evaluate("trajeC !== 'boina'")); dale('percha(5)'); pg.wait_for_timeout(200); ok('se quita y se pone', pg.evaluate("trajeC === ''")); dale('percha(5)'); pg.wait_for_timeout(700); foto('ca-armario'); dale('{ x: 0, y: 0 }'); ok('al tocarla hace algo', pg.evaluate('AX.t - AR.t < 1')); pg.click('#carmario .vuelve')
        pg.evaluate("ir('inicio'); 0")
    if PARTE in ('', '9', '9a', '9b'):
        # El gran baño, jugado entero con el dedo (9a: hasta el peinado · 9b: desde la carita, siguiendo por donde se quedó)
        print('El gran baño'); ids = pg.evaluate('PB.map(p => p.id)'); mitad = ids.index('cara'); ok(f'es muy largo: {len(ids)} pasos', len(ids) >= 30)
        def pos(x, y): return pg.evaluate("([x, y]) => { const b = lienzoA.getBoundingClientRect(); return [b.left + b.width / 2 + x * AX.k, b.top + b.height / 2 + y * AX.k]; }", [x, y])
        def dale(q): x, y = pg.evaluate(q); x, y = pos(x, y); pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.up()
        def raya(q, n=8, dx=26, dy=0):
            x, y = pg.evaluate(q); x, y = pos(x, y); pg.mouse.move(x - dx, y - dy); pg.mouse.down()
            for k in range(n): pg.mouse.move(x + (dx if k % 2 else -dx), y + (dy if k % 2 else -dy) + k % 3 * 5 - 5, steps=5)
            pg.mouse.up()
        listo = lambda i: pg.evaluate('i => BN.i !== i || !!BN.s.listo', i)
        def hasta(i, f, n=90, ms=40):
            for _ in range(n):
                if listo(i): return True
                if pg.evaluate('!C_.ocupado'): f()
                pg.wait_for_timeout(ms)
            return False
        cen = lambda q: f'(() => {{ const q = {q}; return [q.x, q.y]; }})()'
        if PARTE == '9b': pg.evaluate("i => poner('pin_bano', i)", mitad)
        juego('Cloe animada'); pg.locator('#cLista2 .cjue').first.click(); pg.wait_for_function('AX.t > .1'); fallo_util = 0
        if PARTE == '9b': ok('sigue por donde se quedó', pg.evaluate('BN.i') == mitad)
        for i in range(mitad if PARTE == '9b' else 0, mitad if PARTE == '9a' else len(ids)):
            pg.wait_for_function('i => BN.i === i', arg=i, timeout=15000); id = ids[i]; pg.wait_for_timeout(250)
            if pg.evaluate('!!BN.s.coger'):
                if not fallo_util: fallo_util = 1; dale(cen('cajaB(BN.s.op.findIndex(k => k !== PB[BN.i].util))')); ok('otra herramienta no vale', pg.evaluate('BN.s.coger')); pg.wait_for_timeout(200); foto('ba-coge')
                dale(cen('cajaB(BN.s.op.indexOf(PB[BN.i].util))')); ok(f'{id}: coge la herramienta', pg.evaluate('!BN.s.coger'))
            if id in ('pelota', 'pelota2'):
                def lanza():
                    if pg.evaluate("BN.s.est === 'espera'"): x, y = pos(0, 0); a, b = pos(*pg.evaluate('[BN.s.b.x, BN.s.b.y]')); pg.mouse.move(a, b); pg.mouse.down(); pg.mouse.move(a + 40 * (-1) ** pg.evaluate('BN.s.n'), b - 90, steps=4); pg.mouse.up(); pg.wait_for_timeout(500); foto(f'ba-{id}')
                bien_ = hasta(i, lanza, 300)
            elif id == 'charcos': bien_ = hasta(i, lambda: dale('(() => { const q = BN.s.ch.find(q => !q.ya), g = suB(q.u, q.v); return [g.x, g.y]; })()') if pg.evaluate('!BN.s.a && BN.s.ch.some(q => !q.ya)') else None, 300)
            elif id == 'croqueta': bien_ = hasta(i, lambda: raya('[0, 10]'))
            elif id == 'grifo': bien_ = hasta(i, lambda: dale(cen('grifoB()')), 200)
            elif id == 'temple':
                for _ in range(5): dale(cen('opB(0, 2)')); pg.wait_for_timeout(60)
                ok('se pasa de caliente', pg.evaluate('BN.s.g === 5')); dale(cen('opB(1, 2)')); pg.wait_for_timeout(60); dale(cen('opB(1, 2)')); bien_ = hasta(i, lambda: None)
            elif id in ('gel', 'lazo'): dale(cen('opB(1)')); bien_ = hasta(i, lambda: None, 120)
            elif id == 'escondite':
                dale("(() => { const q = escB((BN.s.w + 1) % 4); return [q.x, q.y - 20]; })()"); ok('donde no está, no vale', pg.evaluate('BN.s.n === 0')); bien_ = hasta(i, lambda: dale('(() => { const q = escB(BN.s.w); return [q.x, q.y - 20]; })()') if pg.evaluate('!BN.s.sale') else None, 250)
            elif id == 'alagua': bien_ = hasta(i, lambda: None, 120)
            elif id in ('cubo1', 'cubo2', 'colonia'): bien_ = hasta(i, lambda: dale('centroB()'), 250)
            elif id == 'peinado':
                for k in range(3): dale(cen(f'opB({k})')); pg.wait_for_timeout(350); foto(f'ba-pelo{k}')
                bien_ = hasta(i, lambda: None, 120)
            elif id == 'pompas': bien_ = hasta(i, lambda: dale('BN.s.p.length ? [BN.s.p[0].x, BN.s.p[0].y] : [0, 0]'), 400)
            elif id == 'tapon': dale('(() => { const m = mesaB(); return [m.cx + 30, m.sy - 30]; })()'); bien_ = hasta(i, lambda: None, 150)
            elif id == 'galleta': bien_ = hasta(i, lambda: dale(cen('galB(BN.s.g[0])')) if pg.evaluate('!BN.s.va && BN.s.g.length') else None, 250)
            elif id == 'cuerda': bien_ = hasta(i, lambda: raya('[10, AX.b - 40]'))
            elif id == 'manta': bien_ = hasta(i, lambda: raya('[0, AX.b - 50]', 4, 0, 40))
            elif id == 'luz': dale(cen('lampB()')); bien_ = hasta(i, lambda: None, 150)
            else:   # frotar punto a punto con el dedo
                if id == 'sacude': pg.wait_for_function('BN.s.zs.length > 0 && !C_.ocupado')
                k = 0
                while not listo(i) and k < 90: raya('sitioZ(BN.s.zs.find(z => z.f < 1) || BN.s.zs[0])', 3, 9); k += 1; k == 4 and foto(f'ba-{id}')
                bien_ = listo(i)
            ok(f'paso {i + 1}: {id}', bien_); pg.wait_for_timeout(120); foto(f'ba-{id}-fin')
        if PARTE == '9a': pg.wait_for_function('i => BN.i === i', arg=mitad); pg.click('#cbano .vuelve'); ok('se acuerda de por dónde va', pg.evaluate("+leer('pin_bano', '0')") == mitad)
        else: pg.wait_for_timeout(2500); foto('ba-noche'); premio('#prOtra'); pg.wait_for_function('AX.t > .05 && BN.i === 0'); ok('da el gorro de ducha y vuelve a empezar', pg.evaluate("JA_OK.includes('cbano') && trajeC === 'gorro' && +leer('pin_bano', '9') === 0")); pg.click('#cbano .vuelve')
        pg.wait_for_function("donde === 'animada'"); pg.evaluate("ir('inicio'); 0")
    if PARTE in ('', '10', '10a', '10b', '10c'):
        print('Cocina, Peluquería y De viaje')
        def pun(q):
            c = pg.locator('#lienzoA' if pg.locator('#lienzoA').count() else '.p.ver canvas').bounding_box(); X, Y = pg.evaluate(f'(() => {{ const q = {q}; const [x, y] = Array.isArray(q) ? q : [q.x, q.y]; return [AX.w / 2 + x * AX.k, AX.h / 2 + y * AX.k]; }})()'); return c['x'] + X, c['y'] + Y
        def tap(q): pg.touchscreen.tap(*pun(q)); pg.wait_for_timeout(60)
        def lleva(a, b, n=6):
            x, y = pun(a); u, v = pun(b); pg.mouse.move(x, y); pg.mouse.down()
            for i in range(1, n + 1): pg.mouse.move(x + (u - x) * i / n, y + (v - y) * i / n); pg.wait_for_timeout(16)
            pg.mouse.up(); pg.wait_for_timeout(60)
        libre = lambda q='true': pg.wait_for_function(f'!C_.ocupado && ({q})', timeout=20000)
        amigo = lambda i: tap(f'(() => {{ const q = sitioAm({i}); return [q.x, q.y - 20]; }})()')
        if PARTE in ('', '10', '10a'):
            juego('Cocina'); libre("donde === 'cocina' && AX.t > .1"); foto('co-elige'); amigo(0)
            for n_, (k, us, sal, cara) in enumerate([('pepino', None, None, 'asco'), ('huevo', 3, None, 'feliz'), ('fresa', 4, None, 'feliz'), ('manzana', 1, 2, 'picante'), ('zanahoria', 2, None, 'feliz')]):
                libre('KC.abierta'); tap(f"rejaC(DESPENSA.findIndex(d => d[0] === '{k}'))"); ok(f'saca {k}', pg.evaluate(f"KC.f && KC.f.k === '{k}'")); pg.wait_for_timeout(350)
                if us is not None: tap(f'utilC({us})')
                if us == 1:
                    for _ in range(4): tap('sitC().pl')
                    ok('cortada en trozos', pg.evaluate('KC.f.cor') == 4)
                if us == 3: pg.wait_for_function('AX.t - KC.te > 2'); tap('sitC().pl')
                if us and us > 1: pg.wait_for_function('!KC.en', timeout=20000); ok('cocinada: ' + pg.evaluate('KC.f.coc'), pg.evaluate('KC.f.coc') == {2: 'cocido', 3: 'frito', 4: 'zumo'}[us])
                if sal is not None: tap(f'salsaC({sal})')
                lleva('sitC().pl', 'bocaC()'); pg.wait_for_function('KC.cara', timeout=20000); ok(f'pone cara de {cara}', pg.evaluate('KC.cara') == cara); pg.wait_for_timeout(250); foto(f'co-{n_}')
            premio('#prCasa'); pg.wait_for_function("donde === 'inicio'")
        if PARTE in ('', '10', '10b'):
            juego('Peluquería'); libre("donde === 'pelu' && AX.t > .1"); amigo(1); libre("PE.fase === 'pelu'"); media = lambda c: pg.evaluate(f'PE.l.reduce((s, q) => s + {c}, 0) / PE.l.length'); a = media('q.L')
            def pasa(i, y0=-75, y1=-15):
                tap(f'utilP({i})')
                for y in range(y0, y1, 12): lleva(f'[-44, sitP().y + {y}]', f'[44, sitP().y + {y}]', 9)
            pasa(0); b = media('q.L'); ok(f'las tijeras cortan ({a:.0f} → {b:.0f})', b < a * .75); foto('pe-corta'); pasa(1); ok('la poción hace crecer', media('q.L') > b); pasa(3); ok('el rizador riza', media('q.z') > .3); foto('pe-riza'); pasa(2); ok('el peine alisa', media('q.z') < .3); a = pg.evaluate('PE.l.map(q => q.a)'); pasa(4); ok('el secador mueve el pelo', pg.evaluate('a => PE.l.some((q, i) => Math.abs(q.a - a[i]) > .1)', a)); tap('utilP(5)'); tap('tinteP(4)'); pasa(5); ok('el tinte tiñe', pg.evaluate("PE.l.filter(q => q.c === TINTES[4]).length > PE.l.length / 3")); tap('utilP(6)'); ok('sale un adorno', pg.evaluate('PE.ad') == 1); foto('pe-fin'); tap('utilP(7)'); premio('#prCasa'); pg.wait_for_function("donde === 'inicio'")
        if PARTE in ('', '10', '10c'):
            juego('De viaje'); libre("donde === 'viaje' && AX.t > .1"); amigo(2); libre("V.fase === 'destino'"); tap('cartaV(1, 3)'); libre("V.fase === 'coche'"); tap('cartaV(2, 4)'); libre("V.fase === 'maleta'"); tap('cosaV(V.op.findIndex(k => !V.D.l.includes(k)))'); ok('lo que no hace falta no entra', pg.evaluate('V.m.length') == 0)
            for _ in range(3): tap('cosaV(V.op.findIndex(k => k && V.D.l.includes(k)))'); pg.wait_for_timeout(500)
            libre("V.fase === 'ruta'"); tap('[0, 0]'); ok('un toque y salta', pg.evaluate('V.y < 0 || V.vy < 0')); foto('vi-salta')
            for i, k in enumerate(['vaca', 'gasolina', 'lavado', 'rueda']):
                pg.wait_for_function(f"V.en === '{k}' && !C_.ocupado", timeout=25000); pg.wait_for_timeout(150); foto(f'vi-{k}')
                if k == 'vaca': tap('opB(1)')
                if k == 'gasolina': x, y = pun('[0, 0]'); pg.mouse.move(x, y); pg.mouse.down(); pg.wait_for_function('C_.ocupado', timeout=20000); pg.mouse.up()
                if k == 'lavado':
                    for _ in range(20):
                        if pg.evaluate('C_.ocupado'): break
                        lleva('[-40, 10]', '[20, 20]')
                if k == 'rueda': tap("opB(V.ru.indexOf('triangulo'))"); ok('la triangular no rueda', pg.evaluate('V.pin') == 1); tap("opB(V.ru.indexOf('redonda'))")
                pg.wait_for_function(f'V.par === {i + 1}', timeout=15000); ok(f'parada: {k}', True); pg.evaluate(f'V.X = Math.max(V.X, {[500, 800, 1090, 1430][i]}); 0')
            pg.wait_for_function("V.fase === 'llega'", timeout=25000); pg.wait_for_timeout(900)
            for i in range(3): tap(f'opB({i})'); pg.wait_for_timeout(200)
            foto('vi-llega'); ok('usa las tres cosas de la maleta', pg.evaluate('V.us.length') == 3); premio('#prOtra'); pg.wait_for_function("V.fase === 'amigo'"); ok('y vuelve a empezar', True)
            ok('sin tocar nada también se llega', pg.evaluate("(() => { V.a = AMIGOS[0]; V.D = DESTINOS[0]; V.co = 'coche'; V.m = V.D.l.slice(); V.fase = 'ruta'; V.par = 4; let i = 0; while (V.fase === 'ruta' && i++ < 9000) cuadroA(.02); return V.fase; })()") == 'llega'); pg.evaluate("ir('inicio'); 0")
        for w, h in ([] if PARTE in ('10a', '10c') else [(320, 568), (844, 390), (800, 1280), (1280, 800)]):
            pg.set_viewport_size({'width': w, 'height': h})
            for nom, js, bot in [('cocina', "abreCocina(); KC.a = AMIGOS[0]; KC.fase = 'cocina'", '[0, 1, 2, 3, 4].map(utilC).concat([0, 1, 2].map(salsaC), DESPENSA.map((_, i) => rejaC(i)))'), ('pelu', "abrePelu(); PE.a = AMIGOS[2]; PE.l = creaPelo(PE.a); PE.t0 = 0; PE.u = 5; PE.fase = 'pelu'", 'UTIL_P.map((_, i) => utilP(i)).concat(TINTES.map((_, i) => tinteP(i)))'), ('viaje', "abreViaje(); V.a = AMIGOS[1]; V.fase = 'coche'", '[0, 1, 2].map(i => cartaV(i, 3)).concat([0, 1, 2, 3].map(i => cartaV(i, 4)), [0, 1, 2, 3, 4, 5].map(cosaV), [0, 1, 2].map(i => opB(i)))')]:
                pg.evaluate(js + '; 0'); pg.wait_for_timeout(350); r = pg.evaluate("q => eval(q).filter(b => b.x - b.w / 2 < AX.l - .5 || b.x + b.w / 2 > AX.r + .5 || b.y - (b.h || b.w) / 2 < AX.T - .5 || b.y + (b.h || b.w) / 2 > AX.b + .5).map(b => [b.x, b.y])", bot); ok(f'{nom} cabe en {w}×{h} {r[:2]}', not r); foto(f'n-{w}-{nom}')
        pg.evaluate("ir('inicio'); 0"); pg.set_viewport_size({'width': 390, 'height': 844})
    if PARTE in ('', '11', '11a', '11b', '11c', '11d'):
        # El gran baño de Mel y Lana, jugado entero con el dedo (en tres trozos, cada uno sigue donde acaba el otro; 11d: tamaños)
        ids = pg.evaluate('PM.map(p => p.id)'); c1, c2 = ids.index('bate'), ids.index('pelos'); print('Mel y Lana')
        def pos(q): return pg.evaluate("q => { const r = eval(q); if (!r) return null; const b = lienzoA.getBoundingClientRect(); return [b.left + b.width / 2 + r[0] * AX.k, b.top + b.height / 2 + r[1] * AX.k]; }", q)
        def va(q, n=2):
            p_ = pos(q)
            if p_: pg.mouse.move(*p_, steps=n)
            return p_
        def toca(q):
            if va(q, 1): pg.mouse.down(); pg.mouse.up()
        def sigue(i): return pg.evaluate('i => ML.i === i && !ML.s.listo', i)
        PI = 'PM[ML.i].pista && !C_.ocupado && PM[ML.i].pista(ML.s)'
        def juega(i, k):
            toque = None
            if k == 'juguetes':
                pg.evaluate('ML.s.j[0].i; 0'); va('bandejaM(0)'); pg.mouse.down(); va('[mML()[OTRA[ML.s.j[0].q]], mML().y - 16]', 5); pg.mouse.up(); ok('el juguete que no es de ella vuelve', not pg.evaluate('!!ML.s.j[0].ya'))
                for j in range(6): va(f'bandejaM({j})'); pg.mouse.down(); va(f'[mML()[ML.s.j[{j}].q], mML().y - 16]', 5); pg.mouse.up()
            elif k == 'letras':
                pg.wait_for_function('ML.s.b.length', timeout=9000); toca('(b => b && [b.x, b.y])(ML.s.b.find(b => b.l !== ML.s.w[ML.s.i]))'); ok('otra letra no vale', pg.evaluate('ML.s.i') == 0); toque = '(b => b && [b.x, b.y])(ML.s.b.find(b => b.l === ML.s.w[ML.s.i]))'
            elif k == 'disco': toca("[mML()[OTRA[ML.s.o[0]]], mML().y - 30]"); ok('a la otra perrita no', not pg.evaluate('ML.s.v || ML.s.n')); toque = PI
            elif k == 'reparte': toque = '!ML.s.v && [mML()[ML.s.n.mel < 3 ? "mel" : "lana"], mML().y - 3]'
            elif k in ('manguera', 'moja', 'nube', 'ventilador'):
                va(PI); pg.mouse.down()
                for _ in range(400):
                    if not sigue(i): break
                    va(PI, 3); pg.wait_for_timeout(50)
                pg.mouse.up()
            elif k == 'bate':
                va('(c => [c[0] + 15, c[1]])(cuboM())'); pg.mouse.down()
                for g in range(400):
                    if not sigue(i): break
                    va(f'(c => [c[0] + 15 * Math.cos({g} * .5), c[1] + 15 * Math.sin({g} * .5)])(cuboM())', 1)
                pg.mouse.up()
            elif k == 'esponjas':
                for _ in range(260):
                    if not sigue(i): break
                    p_ = pos(PI)
                    if not p_: pg.wait_for_timeout(50); continue
                    pg.mouse.move(*p_); pg.mouse.down()
                    for dx in (12, -12, 12, -12, 0): pg.mouse.move(p_[0] + dx, p_[1])
                    pg.mouse.up()
            elif k == 'pelos':
                for _ in range(40):
                    if not sigue(i): break
                    va(PI, 1); pg.mouse.down(); va(PI, 3); pg.mouse.up()
            elif k == 'peina':
                for _ in range(30):
                    if not sigue(i): break
                    va('[0, -24]', 1); pg.mouse.down(); va('[0, 24]', 8); pg.mouse.up()
            else: toque = PI
            if toque:
                for _ in range(260):
                    if not sigue(i): break
                    toca(toque); pg.wait_for_timeout(60)
        t = {'': [0, len(ids)], '11': [0, len(ids)], '11a': [0, c1], '11b': [c1, c2], '11c': [c2, len(ids)], '11d': [0, 0]}[PARTE]
        if t[1]:
            pg.evaluate(f"poner('pin_ml', {t[0]}); ir('inicio')"); juego('Mel y Lana'); pg.wait_for_function("donde === 'mlbano' && AX.t > .1"); ok('sigue por donde iba', pg.evaluate('ML.i') == t[0])
        for i in range(*t):
            pg.wait_for_function('i => ML.i === i && !ML.s.listo && !C_.ocupado', arg=i, timeout=12000); pg.wait_for_timeout(120); k = ids[i]; juega(i, k); pg.wait_for_function('i => ML.i !== i || ML.s.listo', arg=i, timeout=9000); pg.wait_for_timeout(900); foto(f'ml-{i:02d}-{k}'); ok(f'{i + 1}. {k}', True)
            if k == 'visteL': ok('cada una con su adorno', pg.evaluate("ML.ropa.mel === 'flor' && ML.ropa.lana === 'gorra'"))
        if t[1] == len(ids): premio('#prOtra'); pg.wait_for_function('ML.i === 0'); ok('y vuelve a empezar', pg.evaluate("+leer('pin_ml', '9')") == 0)
        elif t[1]: pg.wait_for_function('i => ML.i === i', arg=t[1], timeout=9000); pg.click('#mlbano .vuelve'); pg.wait_for_function("donde === 'inicio'"); ok('se acuerda de por dónde va', pg.evaluate("+leer('pin_ml', '0')") == t[1])
        for w, h in ([(320, 568), (844, 390), (800, 1280), (1280, 800)] if PARTE in ('', '11', '11d') else []):
            pg.set_viewport_size({'width': w, 'height': h}); pg.evaluate("abreML(); 0"); pg.wait_for_timeout(250); mal = []
            for i, k in enumerate(ids):
                pg.evaluate(f'pasoM({i}); 0'); pg.wait_for_timeout(110); foto(f'ml{w}-{k}')
                if pg.evaluate("(() => { const q = PM[ML.i].pista && PM[ML.i].pista(ML.s); return q && (q[0] < AX.l + 3 || q[0] > AX.r - 3 || q[1] < AX.T + 3 || q[1] > AX.b - 3); })()"): mal.append(k)
            ok(f'{w}×{h}: todo a mano {mal}', not mal)
        pg.evaluate("ir('inicio'); 0"); pg.set_viewport_size({'width': 390, 'height': 844})
    if PARTE in ('', '8'):
        print('Cloe animada: tamaños')
        for w, h in [(320, 568), (844, 390), (800, 1280), (1280, 800)]:
            pg.set_viewport_size({'width': w, 'height': h}); pg.evaluate("abreAnimada(true)"); pg.wait_for_timeout(200); foto(f'ca-{w}-menu')
            for nom, js, bot in [('pinta', 'abrePinta()', 'cubosP()'), ('cuenta', 'abreEspacio()', 'ES.nums.map(sitioNum)'), ('viaje', "abreEspacio(); ES.fase = 'viaje'; sigueEspacio('')", 'ES.op.map(q => ({ ...sitioPl(q), w: PLANETAS[q.k][3] * 2 }))'), ('bucea', 'abreBucea()', 'BC.b.map(q => ({ ...q, w: 20 }))'), ('excava', 'abreExcava()', 'EX.h.map(h => ({ ...sitioE(h), w: 4 }))'), ('dino', 'abreExcava(); EX.h.forEach(h => { h.k = 1; h.de = [0, 0]; }); EX.fin = .01; AX.t = 3', '[]'), ('baila', 'abreBailaC()', '[0, 1, 2, 3, 4, 5].map(pasoS).concat([0, 1, 2, 3, 4].map(i => huecoS(i, 5)))'), ('siente', "abreSiente(); SI.fase = 'cara'; SI.op = ['susto', 'triste', 'calor']; SI.t = -1", '[0, 1, 2].map(opS)'), ('armario', 'abreArmario()', '[0, 1, 2, 3, 4, 5, 6].map(percha)')]:
                pg.evaluate(js + '; 0'); pg.wait_for_timeout(350); r = pg.evaluate("q => eval(q).filter(b => b.x - b.w / 2 < AX.l - .5 || b.x + b.w / 2 > AX.r + .5 || b.y - (b.h || b.w) / 2 < AX.T - .5 || b.y + (b.h || b.w) / 2 > AX.b + .5).map(b => [b.x, b.y])", bot); ok(f'{nom} cabe en {w}×{h} {r[:2]}', not r); foto(f'ca-{w}-{nom}')
            r = pg.evaluate("""() => { abreBano(); const mal = [], cabe = (n, x, y, w, h = w) => { if (x - w / 2 < AX.l - .5 || x + w / 2 > AX.r + .5 || y - h / 2 < AX.T - .5 || y + h / 2 > AX.b + .5) mal.push(n); }; for (let i = 0; i < PB.length; i++) { BN.pelu = ''; pasoB(i); cuadroA(.02); [0, 1, 2].forEach(k => { const q = cajaB(k), g = galB(k), e = escB(k); cabe('caja', q.x, q.y, q.w); cabe('galleta', g.x, g.y, 15); cabe('mueble', e.x, e.y - 20, 30, 50); }); if (!BN.s.zs) continue; for (const z of BN.s.zs) { const [a, b] = sitioZ(z); cabe(PB[i].id, a, b, 4); } } return [...new Set(mal)]; }"""); ok(f'el gran baño cabe en {w}×{h} {r}', not r)
            pg.evaluate("ir('inicio'); 0")
        pg.set_viewport_size({'width': 390, 'height': 844})
    if PARTE in ('', '2'):
        print('Tamaños')
        for w, h in [(320, 568), (844, 390), (820, 1180)]:
            pg.set_viewport_size({'width': w, 'height': h})
            for j in ['Parejas', 'Contar', 'Busca', 'Piano', 'Mi árbol']:
                juego(j); pg.wait_for_timeout(350)
                r = pg.evaluate('''() => [...document.querySelectorAll('.p.ver .zona button, .p.ver .barra button, #aHoja')].filter(b => b.offsetWidth).every(b => { const r = b.getBoundingClientRect(); return r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && r.width > 28; })''')
                ok(f'{j} cabe en {w}×{h}', r); foto(f'{j[:3]}-{w}'); pg.locator('.p.ver .vuelve').click(); pg.wait_for_function("donde === 'inicio'")
        print('Portada'); pg.wait_for_function("!$('#aviso').classList.contains('ver')"); pg.wait_for_timeout(300)
        for w, h in [(320, 568), (390, 844), (844, 390), (800, 1280), (1280, 800)]:
            pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(100); foto(f'por-{w}')
            ok(f'{w}×{h}: título y saludo sin pisarse ni taparse', pg.evaluate('''() => { const q = s => $(s).getBoundingClientRect(), t = q('.cab h1'), s = q('#saludo'), c = q('.colina'); return s.top >= t.bottom - 8 && s.bottom < c.top + c.height * .42 && t.right < innerWidth * .62; }'''))
        ok('sin poder instalar, no sale el botón', pg.locator('#bInst').is_hidden())
        pg.evaluate("{ const q = new Event('beforeinstallprompt', { cancelable: true }); q.prompt = async () => { dicho.push('INSTALA'); }; dispatchEvent(q); }"); foto('instalar'); pg.click('#bInst'); ok('«Instalar» lo pide y se quita', pg.evaluate("dicho.includes('INSTALA')") and pg.locator('#bInst').is_hidden())
        print('Temporadas'); pg.set_viewport_size({'width': 390, 'height': 844})
        r = pg.evaluate('''() => Object.fromEntries(['2026-12-28','2027-01-01','2027-01-04','2027-01-07','2027-02-15','2027-02-18','2027-02-19','2027-02-21','2027-02-22','2027-03-21','2027-06-21','2027-09-21','2027-09-22','2027-10-18','2027-11-02','2027-11-03','2027-12-01'].map(f => { const c = calendario(new Date(f + 'T12:00')); return [f, c.id + '|' + c.heroe + '|' + c.saluda]; }))''')
        for f, t in {'2026-12-28': 'navidad|santa', '2027-01-01': 'navidad|santa|¡Feliz año nuevo!', '2027-01-04': 'navidad|rey', '2027-01-07': 'invierno', '2027-02-15': 'cumple|tarta|¡Faltan 4 días', '2027-02-18': 'cumple|tarta|¡Mañana', '2027-02-19': 'cumple|tarta|¡Feliz cumpleaños!', '2027-02-21': 'cumple', '2027-02-22': 'invierno', '2027-03-21': 'primavera', '2027-06-21': 'verano', '2027-09-21': 'verano', '2027-09-22': 'otono', '2027-10-18': 'halloween', '2027-11-02': 'halloween', '2027-11-03': 'otono', '2027-12-01': 'navidad'}.items(): ok(f'{f}: {r[f]}', r[f].startswith(t))
        ok('todos los días de 3 años: 16 pegatinas, dibujo de la semana y nada repetido', pg.evaluate('''() => { let ant = null; for (let i = 0; i < 1100; i++) { const f = new Date(2026, 11, 1 + i), c = calendario(f); if (c.peg.length !== 16 || new Set(c.peg).size !== 16 || c.peg.some(k => !PEGATINAS[k]) || !c.dibujo || !c.dibujo.svg || !c.juego || new Set(c.dibujos).size !== c.dibujos.length || !DIBUJOS.some(d => d.id === c.heroe)) return false; if (f.getDay() === 1 && ant && ant === c.dibujo.id) { dicho.push('REPE ' + f + ant); return false; } if (f.getDay() === 1) ant = c.dibujo.id; } return true; }'''))
        print('   Dibujo de cada semana:', pg.evaluate('''() => Array.from({ length: 53 }, (_, i) => calendario(new Date(2027, 0, 4 + i * 7)).dibujo.id).join(' ')'''))
        ok('dibujos bien cerrados', pg.evaluate('''async () => { for (const d of DIBUJOS.filter(d => d.svg)) { await prepara(d); const t = {}; for (const q of zona) t[q] = (t[q] || 0) + 1; if (fuera.size !== 1 || Object.keys(t).length < 10 || t[-1]) { console.log(d.id); dicho.push('MAL ' + d.id + ' ' + fuera.size + ' ' + Object.keys(t).length); return false; } } return true; }''')); print('   ', pg.evaluate("dicho.filter(t => t.startsWith('MAL')).join()"))
        for f in ['2027-01-04', '2027-02-21', '2027-01-20', '2027-02-19', '2027-04-20', '2027-07-20', '2027-10-05', '2027-10-28']:
            pg.goto(f'http://127.0.0.1:{srv.server_port}/pintar/?fecha={f}'); pg.wait_for_timeout(400); foto('t-' + f); ok(f'{f}: el saludo no pisa el dibujo', pg.evaluate("$('#saludo').getBoundingClientRect().right < 195 && $('#saludo').getBoundingClientRect().top >= $('.cab h1').getBoundingClientRect().bottom - 8"))
            pg.click('#semana'); pg.wait_for_function('D !== null'); pg.click('[data-t=cubo]'); c = pg.locator('#hoja').bounding_box()
            for x, y in [(.5, .4), (.5, .7), (.3, .5)]: pg.touchscreen.tap(c['x'] + c['width'] * x, c['y'] + c['height'] * y); pg.wait_for_timeout(80)
            pg.click('#listo', force=True); pg.wait_for_timeout(2300); foto('b-' + f); ok(f'{f}: baila con su temporada', pg.evaluate('bailando')); pg.evaluate("ir('dibujos'); ir('inicio'); abreArbol()"); pg.wait_for_timeout(150); foto('a-' + f)
    if PARTE in ('', '2'):
        print('Dentro de la app de Android (puente simulado)')
        q = n.new_context(viewport={'width': 800, 'height': 1280}, has_touch=True).new_page(); q.set_default_timeout(7000); q.on('pageerror', lambda e: errores.append('app: ' + str(e)))
        q.add_init_script("window.app = []; window.AppSofia = { di: t => app.push('di ' + t), calla: () => app.push('calla'), envia: b => { app.push('envia ' + b.slice(0, 4)); return true; } }")
        q.goto(f'http://127.0.0.1:{srv.server_port}/pintar/?fecha=2026-12-20'); q.wait_for_timeout(300); q.locator('.jue').first.click(); q.evaluate("diAparato('Prueba')"); ok('si falta una frase, habla la voz de Android', q.evaluate("app.includes('di Prueba')"))
        q.click('.carta[data-id=gato]'); q.wait_for_function('D !== null'); q.evaluate("aBlob(compone(RES), 'image/jpeg', .9).then(manda)"); q.wait_for_function("app.some(t => t === 'envia /9j/')"); ok('manda el dibujo a Android', True)
    ok('todo lo que dice está grabado', pg.evaluate('!sinVoz.length && !robot.length')); print('   ', pg.evaluate('[...new Set([...sinVoz, ...robot])].join(" / ")'))
    ok('sin errores ' + '; '.join(errores[:4]), not errores); n.close()
print('TODO BIEN' if not fallos else f'{fallos} FALLOS'); sys.exit(bool(fallos))
