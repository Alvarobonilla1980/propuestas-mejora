#!/usr/bin/env python3
"""Dibuja los iconos de «Juego Sofía»: el Santa de la app, un arcoíris y el nombre.
Uso, desde la raíz del repositorio:  python3 desarrollo/icono_pintar.py"""
import base64, os
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/pintar/'
LETRA = base64.b64encode(open(RAIZ + 'baloo.woff2', 'rb').read()).decode()
CHROME = os.environ.get('CHROMIUM') or ('/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None)
with sync_playwright() as pw:
    n = pw.chromium.launch(executable_path=CHROME); pg = n.new_page()
    pg.set_content(f'<style>@font-face{{font-family:B;src:url(data:font/woff2;base64,{LETRA})}}*{{margin:0}}body{{overflow:hidden}}svg{{display:block}}</style><div id="d"></div>')
    pg.add_script_tag(path=RAIZ + 'dibujos.js'); pg.evaluate("document.fonts.load('800 50px B', 'Sofía')")
    # redondo: esquinas redondeadas; k: tamaño del dibujo (el «maskable» deja margen porque Android recorta los bordes)
    for nombre, t, redondo, k in [('icon-192', 192, 1, 1), ('icon-512', 512, 1, 1), ('icon-maskable', 512, 0, .8), ('apple-touch-icon', 180, 0, 1)]:
        pg.set_viewport_size({'width': t, 'height': t})
        pg.evaluate('''([t, r, k]) => {
          const arco = ['#ff3b4e', '#ff9a2b', '#ffd21f', '#3fce5a', '#8a5bff'].map((c, i) => `<circle cx="256" cy="300" r="${262 - i * 27}" fill="none" stroke="${c}" stroke-width="28"/>`).join('');
          const santa = DIBUJOS[0].svg.slice(DIBUJOS[0].svg.indexOf('<path d="M320 610'));   // sin saco ni brazo
          const txt = a => `<text x="256" y="482" text-anchor="middle" font-family="B" font-weight="800" font-size="178" stroke-linejoin="round" ${a}>Sofía</text>`;
          d.innerHTML = `<svg width="${t}" height="${t}" viewBox="0 0 512 512"><defs><clipPath id="c"><rect width="512" height="512" rx="${r ? 114 : 0}"/></clipPath></defs><g clip-path="url(#c)"><rect width="512" height="512" fill="#14b3c4"/>
            <g transform="translate(256 256) scale(${k}) translate(-256 -256)">${arco}
            <svg x="62" y="6" width="400" height="${400 * 700 / 540}" viewBox="185 50 540 700" overflow="visible"><g stroke="${TINTA}" stroke-width="14" stroke-linejoin="round" stroke-linecap="round" fill="none">${santa}</g></svg></g>
            <path d="M0 ${k < 1 ? 392 : 400} Q130 ${k < 1 ? 350 : 352} 256 ${k < 1 ? 366 : 372} T512 ${k < 1 ? 372 : 372} V512 H0 Z" fill="#fff"/>
            <g transform="translate(256 256) scale(${k}) translate(-256 -256)">${txt(`fill="${TINTA}" stroke="${TINTA}" stroke-width="34"`)}${txt('fill="#ffcb2e"')}</g></g></svg>`; }''', [t, redondo, k])
        pg.wait_for_timeout(150); pg.screenshot(path=RAIZ + nombre + '.png', omit_background=True)
    n.close()
