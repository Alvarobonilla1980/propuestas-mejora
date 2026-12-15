#!/usr/bin/env python3
"""Dibuja el icono de la página «Carbonara» (plato de espaguetis con yema y guanciale).
Uso, desde la raíz del repositorio:  python3 desarrollo/icono_carbonara.py"""
from PIL import Image, ImageDraw
import math, os
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONDO1, FONDO2 = (196, 64, 36), (122, 30, 18)

def icono(S, redondo=True, k=1.0):
    s = S * 4; u = s / 100 * k; c = s / 2
    fondo = Image.new('RGBA', (s, s)); d = ImageDraw.Draw(fondo)
    for y in range(s):
        t = y / s; d.line([(0, y), (s, y)], fill=tuple(int(FONDO1[i] * (1 - t) + FONDO2[i] * t) for i in range(3)))
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    m = Image.new('L', (s, s), 0); md = ImageDraw.Draw(m)
    if redondo: md.rounded_rectangle((0, 0, s - 1, s - 1), radius=int(s * .225), fill=255)
    else: md.rectangle((0, 0, s, s), fill=255)
    im.paste(fondo, (0, 0), m)
    d = ImageDraw.Draw(im)
    # plato
    r = 40 * u
    d.ellipse((c - r, c - r + 2 * u, c + r, c + r + 2 * u), fill=(90, 20, 10))
    d.ellipse((c - r, c - r, c + r, c + r), fill=(250, 246, 238))
    r2 = 30 * u
    d.ellipse((c - r2, c - r2, c + r2, c + r2), fill=(236, 230, 218))
    # nido de espaguetis: espirales
    for j in range(7):
        pts = []
        a0 = j * 0.9
        for i in range(140):
            t = i / 139
            rr = (6 + 19 * t) * u
            a = a0 + t * 9.5
            pts.append((c + rr * math.cos(a), c + rr * math.sin(a) * 0.92))
        d.line(pts, fill=(226, 178, 62) if j % 2 else (242, 198, 84), width=int(3.4 * u), joint='curve')
    # yema en el centro
    q = 7 * u; d.ellipse((c - q, c - q, c + q, c + q), fill=(246, 168, 30))
    q = 2.2 * u; d.ellipse((c - 3 * u - q, c - 3 * u - q, c - 3 * u + q, c - 3 * u + q), fill=(255, 214, 120))
    # guanciale
    for (x, y, a) in ((-13, -8, .4), (12, -12, -.5), (14, 9, .9), (-10, 13, -.2), (2, 17, .1)):
        w, h = 6 * u, 3 * u; ca, sa = math.cos(a), math.sin(a)
        p = [(c + x * u + dx * ca - dy * sa, c + y * u + dx * sa + dy * ca) for dx, dy in ((-w, -h), (w, -h), (w, h), (-w, h))]
        d.polygon(p, fill=(176, 72, 40)); 
        q = [(c + x * u + dx * ca - dy * sa, c + y * u + dx * sa + dy * ca) for dx, dy in ((-w, -h), (w, -h), (w, -h * .2), (-w, -h * .2))]
        d.polygon(q, fill=(248, 220, 196))
    # pimienta
    for (x, y) in ((-5, -16), (7, -3), (-16, 2), (4, 8), (-3, 4), (17, -2), (-8, -4), (10, 15)):
        q = 1.1 * u; d.ellipse((c + x * u - q, c + y * u - q, c + x * u + q, c + y * u + q), fill=(40, 30, 25))
    return im.resize((S, S), Image.LANCZOS)

dest = os.path.join(RAIZ, 'carbonara')
icono(180, False).save(os.path.join(dest, 'apple-touch-icon.png'))
icono(192).save(os.path.join(dest, 'icon-192.png'))
icono(512).save(os.path.join(dest, 'icon-512.png'))
icono(512, False, .78).save(os.path.join(dest, 'icon-maskable.png'))
print('Iconos escritos en', dest)
