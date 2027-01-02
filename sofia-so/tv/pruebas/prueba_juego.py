"""python3 pruebas/prueba_juego.py [carpeta de capturas]. «Saltos» con el mando, tal como va dentro de la app de la tele."""
import functools, http.server, os, subprocess, sys, tempfile, threading
from playwright.sync_api import sync_playwright
Q = os.path.dirname(os.path.abspath(__file__)); D = tempfile.mkdtemp(); cap = sys.argv[1] if len(sys.argv) > 1 else None; mal = 0
subprocess.run([sys.executable, os.path.join(Q, '..', 'juego', 'prepara.py'), D], check=True)
def ve(n, c, x=''):
    global mal
    if not c: mal += 1; print('MAL', n, x)
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(S, directory=D)); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'], **({'executable_path': '/opt/pw-browsers/chromium'} if os.path.exists('/opt/pw-browsers/chromium') else {}))
    def abre(extra=''):
        g = b.new_context(viewport={'width': 960, 'height': 540}).new_page(); g.er = []; g.fuera = []; g.on('pageerror', lambda e: g.er.append(str(e))); g.on('response', lambda r: r.status >= 400 and g.er.append(r.url)); g.on('request', lambda r: r.url.startswith('http') and '127.0.0.1' not in r.url and g.fuera.append(r.url))
        g.add_init_script("window.HH=[];window.dicho=[];window.sinVoz=[];window.AppSofia={di:t=>HH.push('di '+t),calla(){},sal:()=>HH.push('sal')}"); g.goto(f'http://127.0.0.1:{s.server_port}/index.html{extra}'); g.wait_for_function("donde==='saltos'&&SP&&foco&&document.querySelector('.mundo img').src"); g.wait_for_timeout(300); return g
    g = abre(); J = g.evaluate; toca = lambda k: J(f"mando('{k}',true),mando('{k}',false)")
    def foto(n):
        if cap: g.screenshot(path=f'{cap}/{n}.png')
    foto('ju1_menu'); ve('empieza en el prado', J('foco.dataset.i') == '0'); ve('todo cabe', J("[...document.querySelectorAll('.mundo')].every(b=>{const r=b.getBoundingClientRect();return r.top>60&&r.bottom<527&&r.left>40&&r.right<920})"), J("[...document.querySelectorAll('.mundo')].map(b=>b.getBoundingClientRect().bottom)"))
    toca('der'); ve('derecha', J('foco.dataset.i') == '1'); toca('aba'); ve('abajo', J('foco.dataset.i') == '4'); toca('aba'); ve('no se sale', J('foco.dataset.i') == '4')
    toca('arr'); [toca('der') for _ in range(3)]; toca('arr'); ve('llega a las perritas', J('foco.dataset.q') in ('mel', 'lana')); toca('der'); toca('ok'); ve('elige a Lana', J('perra') == 'lana'); toca('aba'); ve('y vuelve a los mundos', J("foco.classList.contains('mundo')"))
    vistos = set()
    for _ in range(9): vistos.add(J('foco.dataset.i')); toca('izq') if len(vistos) < 4 else toca('arr')
    J("pon(document.querySelector('.mundo[data-i=\"0\"]'))"); toca('ok'); g.wait_for_timeout(1300); foto('ju2_salto'); ve('OK empieza', J("donde") == 'salto' and J('SA.i') == 0); ve('dice cómo se salta', not J('ayuda.hidden'))
    J("mando('ok',true)"); ve('OK salta', J('SA.vy<0&&SA.aire&&SA.pulsa')); J("mando('ok',false)"); ve('al soltar cae', not J('SA.pulsa')); toca('arr'); ve('arriba, salto doble', J('SA.saltos') == 2); g.wait_for_timeout(300); ve('se quita la ayuda', J('ayuda.hidden'))
    ve('el dibujo no es enorme', J('$("#saC").width') <= 1200); toca('atras'); ve('atrás, a los mundos', J('donde') == 'saltos'); ve('y no sale', J("!HH.includes('sal')"))
    for i in range(6):     # los seis mundos, sin tocar nada, llegan a la meta; lo anda deprisa
        J(f'empiezaSalto({i})'); g.wait_for_function('SA&&SA.i==%d&&SA.t>.1' % i); ve(f'mundo {i} se termina', J("(()=>{const n=SA;for(let k=0;k<60*240&&!n.fin;k++)mueveSalto(1/60);return !!n.fin})()")); g.wait_for_function('premio()', timeout=9000); g.wait_for_timeout(200)
        if not i: foto('ju3_regalo')
        ve('foco en el regalo', J('foco.id') == 'prRegalo'); toca('ok'); g.wait_for_function("foco&&foco.id==='prOtra'||!$('#prRegalo').disabled", timeout=6000)
        if J("foco.id") == 'prRegalo': toca('ok')
        g.wait_for_function("foco&&foco.id==='prOtra'", timeout=6000); ve('nada del árbol', 'árbol' not in J("$('#premio').innerText"), J("$('#premio').innerText"))
        if not i: foto('ju4_premio'); toca('ok'); g.wait_for_timeout(300); ve('otra vez: el mundo siguiente', J('SA.i') == 1); continue
        toca('der'); ve('a la casa', J('foco.id') == 'prCasa'); toca('ok') if i % 2 else toca('atras'); ve('vuelve a los mundos', J('donde') == 'saltos' and not J('premio()'))
    ve('están todos hechos', J("document.querySelectorAll('.mundo.hecha').length") == 6); toca('atras'); ve('atrás sale', J('HH.at(-1)') == 'sal'); ve('sin errores', not g.er, g.er); ve('no pide nada a internet', not g.fuera, g.fuera); ve('todo con la voz grabada', not J('sinVoz.length'), J('sinVoz'))
    for f in ('2026-10-30', '2026-12-20', '2027-01-04', '2027-02-02', '2027-02-19', '2027-04-10', '2027-07-20', '2027-10-05'):
        g = abre('?fecha=' + f); ve('voz ' + f, not g.evaluate('sinVoz.length'), g.evaluate('sinVoz')); ve('errores ' + f, not g.er, g.er); g.context.close()
    b.close()
print('Saltos con el mando:', mal, 'fallos'); sys.exit(bool(mal))
