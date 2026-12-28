#!/usr/bin/env python3
"""Dibuja los iconos de «Pinta con Santa» con el mismo Santa de la app.
Uso, desde la raíz del repositorio:  python3 desarrollo/icono_pintar.py"""
import os
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/pintar/'
with sync_playwright() as pw:
    n = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or ('/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None)); pg = n.new_page()
    pg.set_content('<style>*{margin:0}body{overflow:hidden}</style><div id="d"></div>'); pg.add_script_tag(path=RAIZ + 'dibujos.js')
    for nombre, t, redondo, k in [('icon-192', 192, 1, 1), ('icon-512', 512, 1, 1), ('icon-maskable', 512, 0, .82), ('apple-touch-icon', 180, 0, 1)]:
        pg.set_viewport_size({'width': t, 'height': t})
        pg.evaluate('''([t, r, k]) => { const s = t * k * 1.52;
          d.style.cssText = `position:relative;width:${t}px;height:${t}px;overflow:hidden;background:#14b3c4;border-radius:${r ? t * .22 : 0}px`;
          d.innerHTML = `<img src="${aUrl(svgColor(DIBUJOS[0]))}" style="position:absolute;height:${s * 1.05}px;left:${t / 2 - s * 1.05 * 900 / 1100 * .53}px;top:${t * (1 - k) / 2 - t * k * .05}px">`; }''', [t, redondo, k])
        pg.wait_for_timeout(200); pg.screenshot(path=RAIZ + nombre + '.png', omit_background=True)
    n.close()
