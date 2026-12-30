#!/usr/bin/env python3
"""Dibuja los iconos del juego «Pulpín» con el mismo pulpo del juego.
Uso:  python3 desarrollo/icono_pulpin.py"""
import os
from playwright.sync_api import sync_playwright
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'pulpin')
JS = """([S, redondo, k]) => { const c = document.createElement('canvas'); c.width = c.height = S; const v = c.getContext('2d');
  if (redondo) { v.beginPath(); v.roundRect(0, 0, S, S, S * .225); v.clip(); }
  const f = v.createLinearGradient(0, 0, 0, S); f.addColorStop(0, '#3fcac6'); f.addColorStop(1, '#075271'); v.fillStyle = f; v.fillRect(0, 0, S, S);
  cancelAnimationFrame(0); modo = 'pausa'; reloj = .3; cv.width = cv.height = S; const e = S / 70 * k; g.setTransform(e, 0, 0, e, S / 2, S * .47); pulpo(0, 1, 300, 1, 0, true);
  v.drawImage(cv, 0, 0); return c.toDataURL('image/png'); }"""
import base64
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None); pg = b.new_page(); pg.goto('file://' + D + '/index.html')
    for n, a in {'icon-192.png': [192, True, 1], 'icon-512.png': [512, True, 1], 'icon-maskable.png': [512, False, .78], 'apple-touch-icon.png': [180, False, .95]}.items():
        open(os.path.join(D, n), 'wb').write(base64.b64decode(pg.evaluate(JS, a).split(',')[1]))
    b.close()
