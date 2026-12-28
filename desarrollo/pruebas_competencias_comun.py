#!/usr/bin/env python3
"""Pruebas de la base de datos común de competencias con varios móviles y el servidor de verdad (D1 simulada, Node 22+).
Uso: python3 desarrollo/pruebas_competencias_comun.py . Datos inventados; capturas en desarrollo/capturas_competencias/."""
import os, sys, json, threading, http.server, functools, subprocess, socket
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAP = os.path.join(RAIZ, 'desarrollo', 'capturas_competencias'); os.makedirs(CAP, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=RAIZ)); threading.Thread(target=srv.serve_forever, daemon=True).start()
ORI = f'http://127.0.0.1:{srv.server_port}'; URL = ORI + '/competencias/'
with socket.socket() as s: s.bind(('127.0.0.1', 0)); PU = s.getsockname()[1]
W = subprocess.Popen(['node', '--no-warnings', os.path.join(RAIZ, 'desarrollo/d1_simulado.mjs'), str(PU), ORI], stdout=subprocess.PIPE); W.stdout.readline()
SRV = 'https://competencias.cumple-sofia.workers.dev'
fallos = []; errs = []
def ok(c, m): print(('OK   ' if c else 'FALLO ') + m, flush=True); c or fallos.append(m)
RELLENA = '''([nombre, centro]) => { const r = crear(); Object.assign(r, {nombre, num: nombre, puesto: 'Puesto 1', linea: 'L1', turno: 'A', centro: centro || r.centro, evaluador: r.evaluador || 'Ev', tipo: 'Inicial', res: 'form'});
  r.con.forEach(c => c.r = 'si'); r.niv.forEach((n, i) => { n.r = i ? 'no' : 'si'; n.f = i ? '' : r.fecha; }); const f = {img: 'data:image/png;base64,iVBORw0KGgo=', fecha: hoy()}; r.firmas = {ev: f, op: f}; E.push(r); cerrar(r); return r.id; }'''
try:
  with sync_playwright() as p:
    b = p.chromium.launch(**({'executable_path': '/opt/pw-browsers/chromium'} if os.path.isfile('/opt/pw-browsers/chromium') else {}))
    class Movil:
        def __init__(m, n):
            m.caido = False; m.c = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block'); m.g = m.c.new_page(); m.g.set_default_timeout(8000)
            m.g.on('pageerror', lambda e: errs.append(n + ': ' + str(e)))
            def pasa(r): return r.abort() if m.caido else r.fulfill(response=r.fetch(url=r.request.url.replace(SRV, f'http://127.0.0.1:{PU}')))
            m.g.route(SRV + '/**', pasa); m.g.goto(URL); m.g.wait_for_selector('.hero')
        def bt(m, t): m.g.get_by_role('button', name=t, exact=True).click()
        def ir(m, h): m.g.evaluate('h => ir(h)', h)
        def entra(m, u, c): m.ir('entrar'); m.g.fill('#nU', u); m.g.fill('#nC', c); m.bt('Entrar')
        def sinc(m): m.g.evaluate('(async () => { await sincroniza(); await sincroniza(); })()')
        def hace(m, n, c=''): m.ir(''); return m.g.evaluate(RELLENA, [n, c])
        def nombres(m): return sorted(m.g.evaluate('E.map(r => r.nombre)'))
        def foto(m, n): m.g.screenshot(path=os.path.join(CAP, n + '.png'), full_page=True)
    A = Movil('admin'); g = A.g
    A.hace('Local', 'Centro Uno'); A.ir('entrar'); g.fill('#nU', ' Ádmin  Uno '); g.fill('#nC', 'clave-admin'); g.click('summary'); g.fill('#nN', 'Administración'); g.fill('#nR', 'clave-admin'); g.fill('#nA', 'codigo-de-prueba-1'); A.foto('20-entrar')
    A.bt('Crear administrador'); g.wait_for_selector('#dPreg[open]'); ok('Hay 1 evaluación' in g.inner_text('#dpP'), 'pregunta antes de subir las del móvil'); g.click('#dpSi'); g.wait_for_selector('#nube:has-text("Al día")'); A.sinc()
    ok(g.evaluate('E[0]._rev') == 1 and not g.evaluate('E[0]._pend'), 'sube la que había')
    ok(g.evaluate('SES.yo.usuario') == 'admin.uno', 'el usuario con espacios y tildes se arregla solo')
    def usuario(u, nombre, tipo, centro):
        A.ir('usuarios/nuevo'); g.fill('#nN', nombre); g.fill('#nU', u); g.select_option('#nT', tipo); g.fill('#nZ', centro); A.bt('Crear usuario'); g.wait_for_selector('#prov'); return g.inner_text('#prov')
    pv = {u: usuario(u, n, t, c) for u, n, t, c in [('jefe1', 'Jefe Uno', 'jefe', 'Centro Uno'), ('jefe2', 'Jefe Dos', 'jefe', 'Centro Uno'), ('jefe3', 'Jefe Tres', 'jefe', 'Centro Dos'), ('resp1', 'Resp Uno', 'responsable', 'Centro Uno')]}; A.foto('21-usuario')
    A.ir('usuarios'); g.wait_for_selector('.item'); ok(g.locator('.item').count() == 5, 'lista de usuarios'); A.foto('22-usuarios')
    def alta(u):
        m = Movil(u); m.entra(u, pv[u]); m.g.wait_for_selector('#nK'); m.ir(''); ok(m.g.locator('#nK').count() == 1, u + ': obligado a cambiar la contraseña')
        m.g.fill('#nC', pv[u]); m.g.fill('#nK', 'mi-clave-' + u); m.g.fill('#nR', 'mi-clave-' + u); m.bt('Guardar'); m.g.wait_for_selector('#nube:has-text("Al día")'); return m
    J1, J2, J3, R = alta('jefe1'), alta('jefe2'), alta('jefe3'), alta('resp1')
    ok(J1.nombres() == ['Local'] and J3.nombres() == [], 'cada uno baja solo las de su centro')
    i = J1.hace('Ana'); J1.sinc(); J2.sinc(); J3.sinc(); ok('Ana' in J2.nombres() and J3.nombres() == [] and J1.g.evaluate('E.find(r => r.nombre === "Ana").centro') == 'Centro Uno', 'lo de un móvil llega al otro, con el centro puesto solo'); J2.g.wait_for_selector('.item:has-text("Ana")'); J2.foto('23-registro')
    J2.ir('e/' + i); ok(J2.g.locator('text=Corregir (borra').count() == 0 and J2.g.locator('text=Solo la puede cambiar').count() == 1, 'otro jefe la ve pero no la cambia')
    R.sinc(); R.ir('e/' + i); R.g.fill('[data-k=resp]', 'Resp Uno'); R.g.locator('.firma .mini').click(); q = R.g.locator('#lienzo').bounding_box(); R.g.mouse.move(q['x'] + 30, q['y'] + 60); R.g.mouse.down(); [R.g.mouse.move(q['x'] + 30 + j * 9, q['y'] + 60 + (j % 2) * 30) for j in range(12)]; R.g.mouse.up(); R.g.click('#dfOk'); R.sinc(); J1.sinc()
    ok(J1.g.evaluate('i => !!E.find(r => r.id === i).firmas.re', i), 'la firma del responsable llega a quien la hizo')
    J1.caido = True; J1.hace('Bruno'); J1.sinc(); J1.ir(''); ok('Sin conexión' in J1.g.inner_text('#nube') and '1 sin enviar' in J1.g.inner_text('#nube'), 'sin cobertura espera'); J1.g.reload(); J1.g.wait_for_selector('.hero'); J1.caido = False; J1.sinc(); J2.sinc(); ok('Bruno' in J2.nombres(), 'y se envía al volver, aunque se cierre la app')
    # dos cambian la misma sin verse: queda la más reciente en los dos
    J1.caido = R.caido = True
    CAM = '([i, t]) => { const r = E.find(x => x.id === i); r.obs = t; cambia(r); }'
    R.ir(''); J1.ir(''); R.g.evaluate(CAM, [i, 'responsable']); R.g.wait_for_timeout(30); J1.g.evaluate(CAM, [i, 'jefe, después']); J1.caido = R.caido = False; J1.sinc(); R.sinc(); J1.sinc()
    ob = lambda m: m.g.evaluate('i => E.find(r => r.id === i).obs', i); ok(ob(J1) == ob(R) == 'jefe, después' and not R.g.evaluate('sinEnviar().length'), 'si dos la cambian a la vez queda la última')
    J1.g.evaluate('i => { const r = E.find(x => x.id === i); r.centro = "Centro Dos"; cambia(r); }', i); J1.sinc(); J1.ir('e/' + i); ok('Solo puedes guardar' in J1.g.inner_text('.aviso'), 'si el servidor no la acepta, lo dice'); J1.g.evaluate('i => { const r = E.find(x => x.id === i); r.centro = "Centro Uno"; cambia(r); }', i); J1.sinc()
    J1.ir('e/' + i); J1.bt('Eliminar esta evaluación'); ok('para todos' in J1.g.inner_text('#dpP'), 'avisa de que se elimina para todos'); J1.g.click('#dpSi'); J1.g.wait_for_selector('.hero'); J1.sinc(); J2.ir(''); J2.sinc(); ok('Ana' not in J2.nombres() and 'Ana' not in J1.nombres(), 'eliminar llega a los demás')
    A.sinc(); A.ir('actividad'); g.wait_for_selector('dl'); ok('jefe1 elimina' in g.inner_text('#pant'), 'actividad'); A.foto('24-actividad'); A.ir('ajustes'); A.foto('25-ajustes')
    A.ir('usuarios'); g.locator('.item:has-text("jefe2")').click(); A.bt('Desactivar usuario'); g.click('#dpSi'); g.wait_for_selector('text=Desactivado'); J2.ir(''); J2.sinc(); ok(J2.nombres() == [] and J2.g.evaluate('SES') is None, 'al desactivarlo, su móvil se queda sin los datos')
    J1.ir('ajustes'); J1.bt('Salir de la base de datos común'); J1.g.click('#dpSi'); J1.g.wait_for_selector('text=Has salido'); ok(J1.nombres() == [], 'al salir se quitan del móvil'); J1.entra('jefe1', 'mala-clave'); J1.g.wait_for_selector('#toast.on:has-text("incorrectos")'); J1.g.fill('#nC', 'mi-clave-jefe1'); J1.bt('Entrar'); J1.g.wait_for_selector('.item'); ok(J1.nombres() == ['Bruno', 'Local'], 'al volver a entrar se bajan')
    J1.g.set_viewport_size({'width': 320, 'height': 600}); J1.ir('ajustes'); ok(J1.g.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'ajustes cabe a 320')
    ok(not errs, 'sin errores de JavaScript ' + str(errs)); b.close()
finally: W.terminate()
print('\nFALLOS: ' + str(fallos) if fallos else '\nTodo bien'); sys.exit(bool(fallos))
