#!/usr/bin/env python3
"""Dibuja el icono de la página «Prueba tu iPhone» (móvil blanco con visto verde sobre fondo oscuro).
Uso, desde la raíz del repositorio:  python3 desarrollo/icono_iphone.py
Escribe apple-touch-icon.png, icon-192.png, icon-512.png e icon-maskable.png en iphone/."""
from PIL import Image, ImageDraw
import os
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARR, ABA = (36, 44, 62), (12, 14, 20)
W, G, G2, BG = (238, 241, 246), (46, 204, 113), (18, 120, 62), (15, 17, 21)

def icono(S, redondo=True, k=1.0):
    s = S * 4; u = s / 100 * k; c = s / 2
    fondo = Image.new('RGBA', (s, s))
    d = ImageDraw.Draw(fondo)
    for y in range(s):
        t = y / s; d.line([(0, y), (s, y)], fill=tuple(int(ARR[i] * (1 - t) + ABA[i] * t) for i in range(3)))
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    m = Image.new('L', (s, s), 0); md = ImageDraw.Draw(m)
    if redondo: md.rounded_rectangle((0, 0, s - 1, s - 1), radius=int(s * .225), fill=255)
    else: md.rectangle((0, 0, s, s), fill=255)
    im.paste(fondo, (0, 0), m)
    d = ImageDraw.Draw(im)
    # móvil
    x0, y0, x1, y1 = c - 22 * u, c - 38 * u, c + 22 * u, c + 38 * u
    d.rounded_rectangle((x0, y0, x1, y1), radius=int(10 * u), fill=W)
    d.rounded_rectangle((x0 + 3.2 * u, y0 + 3.2 * u, x1 - 3.2 * u, y1 - 3.2 * u), radius=int(7.5 * u), fill=BG)
    d.rounded_rectangle((c - 7 * u, y0 + 6.5 * u, c + 7 * u, y0 + 10.5 * u), radius=int(2 * u), fill=W)
    # visto verde en un círculo, abajo a la derecha
    bx, by, r = c + 17 * u, c + 22 * u, 17 * u
    d.ellipse((bx - r - 3 * u, by - r - 3 * u, bx + r + 3 * u, by + r + 3 * u), fill=(0, 0, 0, 0))
    d.ellipse((bx - r - 3 * u, by - r - 3 * u, bx + r + 3 * u, by + r + 3 * u), fill=ABA)
    d.ellipse((bx - r, by - r, bx + r, by + r), fill=G)
    pts = [(bx - 8 * u, by + .5 * u), (bx - 2.5 * u, by + 6 * u), (bx + 9 * u, by - 6 * u)]
    d.line(pts, fill=(255, 255, 255), width=int(4.6 * u), joint='curve')
    for p in (pts[0], pts[-1]):
        q = 2.3 * u; d.ellipse((p[0] - q, p[1] - q, p[0] + q, p[1] + q), fill=(255, 255, 255))
    # líneas de "lista de pruebas" dentro de la pantalla
    for i, yy in enumerate((-22, -12, -2)):
        d.rounded_rectangle((x0 + 9 * u, c + yy * u, x0 + 13 * u, c + (yy + 4) * u), radius=int(1 * u), fill=G)
        d.rounded_rectangle((x0 + 16 * u, c + (yy + .8) * u, x1 - 9 * u, c + (yy + 3.2) * u), radius=int(1.2 * u), fill=(120, 130, 148))
    return im.resize((S, S), Image.LANCZOS)

out = os.path.join(RAIZ, 'iphone')
# iOS redondea él solo las esquinas: el apple-touch-icon va cuadrado y sin transparencia
icono(180, redondo=False).convert('RGB').save(os.path.join(out, 'apple-touch-icon.png'))
icono(192).save(os.path.join(out, 'icon-192.png'))
icono(512).save(os.path.join(out, 'icon-512.png'))
icono(512, redondo=False, k=.8).save(os.path.join(out, 'icon-maskable.png'))
print('Iconos escritos en', out)
