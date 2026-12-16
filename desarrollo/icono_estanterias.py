#!/usr/bin/env python3
"""Dibuja el icono de «Reparación de estanterías» (estantería con un visto bueno).
Uso, desde la raíz del repositorio:  python3 desarrollo/icono_estanterias.py"""
from PIL import Image, ImageDraw
import os
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F1, F2 = (44, 81, 151), (31, 56, 100)

def icono(S, redondo=True, k=1.0):
    s = S * 4; u = s / 100 * k; c = s / 2
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    fondo = Image.new('RGBA', (s, s)); d = ImageDraw.Draw(fondo)
    for y in range(s):
        t = y / s; d.line([(0, y), (s, y)], fill=tuple(int(F1[i] * (1 - t) + F2[i] * t) for i in range(3)))
    m = Image.new('L', (s, s), 0); md = ImageDraw.Draw(m)
    if redondo: md.rounded_rectangle((0, 0, s - 1, s - 1), radius=int(s * .225), fill=255)
    else: md.rectangle((0, 0, s, s), fill=255)
    im.paste(fondo, (0, 0), m); d = ImageDraw.Draw(im)
    x0, x1, y0, y1 = c - 30 * u, c + 30 * u, c - 32 * u, c + 32 * u
    azul, nar = (120, 170, 235), (245, 140, 40)
    for x in (x0, x1 - 6 * u):  # puntales
        d.rectangle((x, y0, x + 6 * u, y1), fill=azul)
    for y in (c - 14 * u, c + 8 * u):  # largueros
        d.rectangle((x0, y, x1, y + 5 * u), fill=nar)
    d.line((x0 + 6 * u, y1 - 2 * u, x1 - 6 * u, c + 13 * u), fill=azul, width=int(3 * u))  # diagonal
    # visto bueno verde
    r = 17 * u; cx, cy = c + 20 * u, c + 20 * u
    d.ellipse((cx - r - 2 * u, cy - r - 2 * u, cx + r + 2 * u, cy + r + 2 * u), fill=(255, 255, 255))
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(29, 138, 74))
    d.line([(cx - 8 * u, cy), (cx - 2 * u, cy + 7 * u), (cx + 9 * u, cy - 7 * u)], fill=(255, 255, 255), width=int(4.5 * u), joint='curve')
    return im.resize((S, S), Image.LANCZOS)

dst = os.path.join(RAIZ, 'estanterias')
icono(192).save(os.path.join(dst, 'icon-192.png'))
icono(512).save(os.path.join(dst, 'icon-512.png'))
icono(512, False, .8).save(os.path.join(dst, 'icon-maskable.png'))
icono(180, False).convert('RGB').save(os.path.join(dst, 'apple-touch-icon.png'))
print('Iconos guardados en', dst)
