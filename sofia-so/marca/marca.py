"""Saca las imágenes y el vídeo de la marca.  python3 marca.py [fotos|video voz.wav]   -> carpeta actual"""
import sys, subprocess, struct, wave, os
from playwright.sync_api import sync_playwright
A = os.path.dirname(os.path.abspath(__file__)); U = 'file://' + A + '/marca.html#'
with sync_playwright() as p:
    b = p.chromium.launch(**({'executable_path': '/opt/pw-browsers/chromium'} if os.path.exists('/opt/pw-browsers/chromium') else {}))
    if sys.argv[1:2] != ['video']:
        for n, w, h, e, t in (('logo', 828, 292, 2, 1), ('logoclaro', 828, 292, 2, 1), ('icono', 512, 512, 2, 0), ('frente', 512, 512, 1, 1), ('cartel', 640, 360, 1, 0), ('tarjeta', 1200, 675, 2, 0), ('tarjetaoscura', 1200, 675, 2, 0)):
            g = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=e); g.goto(U + n); g.evaluate('document.fonts.ready'); g.screenshot(path=n + '.png', omit_background=bool(t))
            if n in ('logo', 'logoclaro', 'icono'): open(n + '.svg', 'w').write(g.evaluate("document.querySelector('svg').outerHTML.replace('width=\"100%\" ','')"))
            g.close()
    else:
        F, D, EN = 30, 7.4, 2.2   # fotogramas, segundos y cuándo empieza a hablar
        w = wave.open(sys.argv[2]); r = w.getframerate(); x = struct.unpack('<%dh' % w.getnframes(), w.readframes(w.getnframes())); k = r // F
        v = [(sum(y * y for y in x[i:i + k]) / k) ** .5 for i in range(0, len(x) - k, k)]; m = max(v); v = [min(1, y / m * 1.3) for y in v]
        g = b.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=1.5); g.goto(U + 'tarjetaoscura'); g.evaluate('document.fonts.ready')
        f = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(F), '-c:v', 'mjpeg', '-i', '-', '-i', sys.argv[2], '-filter_complex', f'[1:a]adelay={int(EN*1000)}:all=1,apad[a]', '-map', '0:v', '-map', '[a]', '-t', str(D), '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', 'presentacion.mp4'], stdin=subprocess.PIPE)
        s = 0
        for i in range(int(F * D)):
            j = i - int(EN * F); z = v[j] if 0 <= j < len(v) else 0; s += (z - s) * .6; g.evaluate('([t,v])=>HAZ.cine(t,v)', [i / F, s]); f.stdin.write(g.screenshot(type='jpeg', quality=95))
        f.stdin.close(); f.wait()
    b.close()
