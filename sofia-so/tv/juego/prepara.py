#!/usr/bin/env python3
"""Saca de pintar/ («Juego Sofía») lo justo para jugar a Saltos y a Parejas en la tele, sin tocar el juego de la web.
Uso: python3 juego/prepara.py <carpeta de salida>. Lo llama construye.sh."""
import json, os, re, shutil, sys
Q = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(Q, '..', '..', '..', 'pintar'); S = sys.argv[1]; os.makedirs(S, exist_ok=True)
lee = lambda n: open(os.path.join(P, n), encoding='utf-8').read()
JS = ['dibujos.js', 'temporadas.js', 'juegos.js', 'saltos.js']
h = lee('index.html')
def quita(t, patron, n=None):
    r, k = re.subn(patron, '', t, flags=re.S)
    if not k or (n and k != n): sys.exit(f'pintar/index.html ha cambiado: no encuentro {patron}')
    return r
h = quita(h, r"if \('serviceWorker' in navigator[^\n]*\n", 1)
for n in re.findall(r'<script src="([\w-]+\.js)\?v=\d+"></script>', h):
    h = h.replace(re.search(r'<script src="' + n + r'\?v=\d+"></script>', h)[0], f'<script src="{n}"></script>' if n in JS + ['voces.js'] else '')
h = quita(h, r'<link rel="(?:manifest|apple-touch-icon|icon)"[^>]*>')
i = h.rindex('</body>'); h = h[:i] + '<script src="tele.js"></script>\n' + h[i:]
open(os.path.join(S, 'index.html'), 'w', encoding='utf-8').write(h)
for n in JS: shutil.copy(os.path.join(P, n), S)
shutil.copy(os.path.join(P, 'baloo.woff2'), S); shutil.copytree(os.path.join(P, 'cloe'), os.path.join(S, 'cloe'), ignore=lambda d, l: [x for x in l if x != 'm-cloe.webp'])   # la foto que sale en la portada
shutil.copy(os.path.join(Q, 'tele.js'), S)
# La voz: de los 10 MB de frases grabadas, solo las que puede decir esto
clave = lambda q: re.sub(r'\s+', ' ', re.sub(r'[¡!¿?.,:;]', '', q.lower())).strip()
v = lee('voces.js'); m = re.search(r'\{.*\}', v, re.S); V = json.loads(m[0]) if m[0].startswith('{"') else None
if V is None:
    import subprocess; V = json.loads(subprocess.run(['node', '-e', "const v=require('fs').readFileSync(0,'utf8');console.log(JSON.stringify(new Function(v+';return VOCES')()))"], input=v, capture_output=True, text=True, check=True).stdout)
t = '\n'.join([lee('saltos.js'), lee('dibujos.js'), lee('temporadas.js'), lee('juegos.js'), lee('index.html'), open(os.path.join(Q, 'tele.js'), encoding='utf-8').read()])
nombre = re.search(r"NOMBRE\s*=\s*['\"]([^'\"]+)", t)[1]; t = t.replace('${NOMBRE}', nombre)
t = '\n'.join(re.sub(r'\$\{nomP\([^}]*\)\}', x, t) for x in ('Mel', 'Lana')); t = clave(t)
mp3 = open(os.path.join(P, V['archivo'].split('?')[0]), 'rb').read(); f, b = {}, b''
for k, (i, l) in V['f'].items():
    if re.search(r'(?<!\w)' + re.escape(k) + r'(?!\w)', t): f[k] = [len(b), l]; b += mp3[i:i + l]
open(os.path.join(S, 'voces.mp3'), 'wb').write(b); open(os.path.join(S, 'voces.js'), 'w', encoding='utf-8').write('const VOCES = ' + json.dumps({'archivo': 'voces.mp3', 'f': f}, ensure_ascii=False) + ';\n')
print('Juegos para la tele:', len(f), 'frases,', sum(os.path.getsize(os.path.join(S, x)) for x in os.listdir(S) if x != 'cloe') // 1024, 'KB')
