"""La página que abre el iPhone con el QR (../iphone/pagina.html), con un servidor de mentira.  python3 prueba_iphone.py [carpeta capturas]"""
import http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
A = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'iphone', 'pagina.html'), 'rb').read(); L = []; mal = 0
CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'"   # la misma que Recados.java
class M(http.server.BaseHTTPRequestHandler):
    def da(s, b, t): s.send_response(200); s.send_header('Content-Type', t + '; charset=utf-8'); s.send_header('Content-Security-Policy', CSP); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b)
    def do_GET(s): s.da(A, 'text/html')
    def do_POST(s): L.append((s.path, json.loads(s.rfile.read(int(s.headers['Content-Length']))))); s.da('Vale, se lo digo a SOFÍA.'.encode(), 'text/plain')
    def log_message(s, *a): pass
def ve(n, ok, x=''):
    global mal
    if not ok: mal += 1; print('MAL', n, x)
ve('la misma seguridad que en Recados.java', CSP in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src/io/github/alvarobonilla1980/sofiatv/Recados.java')).read())
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), M); threading.Thread(target=s.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{s.server_port}/abcdefghjk'
with sync_playwright() as p:
    b = p.chromium.launch(**({"executable_path": "/opt/pw-browsers/chromium"} if os.path.exists("/opt/pw-browsers/chromium") else {})); g = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.goto(U)
    ve('la dirección', g.input_value('#dir') == U); g.fill('#t', '¿Qué hora es?'); g.click('#f button'); g.wait_for_function("document.getElementById('r').textContent.includes('Vale')"); ve('llega', L == [('/abcdefghjk', {'texto': '¿Qué hora es?'})], L)
    g.click('#c'); ve('copia', 'Copiada' in g.inner_text('#c')); ve('no se sale de ancho', g.evaluate('document.documentElement.scrollWidth') <= 390)
    if len(sys.argv) > 1: g.screenshot(path=sys.argv[1] + '/iphone.png', full_page=True)
    s.shutdown(); s.server_close(); g.fill('#t', 'hola'); g.click('#f button'); g.wait_for_function("document.getElementById('r').textContent.includes('No llego')", timeout=5000); ve('sin errores', not er, er); b.close()
print('La página del iPhone:', mal, 'fallos'); sys.exit(mal > 0)
