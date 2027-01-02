"""python3 nombres.py  -> las imágenes, en la carpeta actual"""
import os
from playwright.sync_api import sync_playwright
U = 'file://' + os.path.dirname(os.path.abspath(__file__)) + '/nombres.html#'
with sync_playwright() as p:
    b = p.chromium.launch(**({'executable_path': '/opt/pw-browsers/chromium'} if os.path.exists('/opt/pw-browsers/chromium') else {}))
    for n in ('valencia', 'valenciaoscura', 'abp', 'juntos', 'iconov', 'iconoa'):
        w, h = (512, 512) if n.startswith('icono') else (1200, 675); g = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2); g.goto(U + n); g.evaluate('document.fonts.ready'); g.screenshot(path=n + '.png'); g.close()
    b.close()
