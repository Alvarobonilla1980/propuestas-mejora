#!/usr/bin/env python3
"""Dibuja el icono de «Mi nómina fácil» (hoja y visto bueno).
Uso, desde la raíz del repositorio:  python3 desarrollo/icono_nominas.py"""
from PIL import Image, ImageDraw
import os
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F1, F2 = (18, 133, 116), (11, 93, 82)

def icono(S, redondo=True, k=1.0):
    s = S * 4; u = s / 100 * k; c = s / 2
    fondo = Image.new('RGBA', (s, s)); d = ImageDraw.Draw(fondo)
    for y in range(s):
        t = y / s; d.line([(0, y), (s, y)], fill=tuple(int(F1[i] * (1 - t) + F2[i] * t) for i in range(3)) + (255,))
    m = Image.new('L', (s, s), 0); md = ImageDraw.Draw(m)
    if redondo: md.rounded_rectangle((0, 0, s - 1, s - 1), radius=int(s * .225), fill=255)
    else: md.rectangle((0, 0, s, s), fill=255)
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0)); im.paste(fondo, (0, 0), m); d = ImageDraw.Draw(im)
    B = (255, 255, 255)
    d.rounded_rectangle((c - 25 * u, c - 33 * u, c + 17 * u, c + 29 * u), radius=5 * u, fill=B)        # hoja
    for i, w in enumerate((26, 30, 20)):                                                              # líneas
        y = c - 21 * u + i * 11 * u
        d.rounded_rectangle((c - 17 * u, y, c - 17 * u + w * u, y + 4.5 * u), radius=2 * u, fill=(150, 200, 188))
    d.ellipse((c - 3 * u, c + 1 * u, c + 33 * u, c + 37 * u), fill=(255, 201, 77))                      # visto bueno
    d.line([(c + 6 * u, c + 19 * u), (c + 13 * u, c + 26 * u), (c + 24 * u, c + 12 * u)], fill=(11, 93, 82), width=int(5 * u), joint='curve')
    return im.resize((S, S), Image.LANCZOS)

dst = os.path.join(RAIZ, 'nominas')
icono(192).save(os.path.join(dst, 'icon-192.png'))
icono(512).save(os.path.join(dst, 'icon-512.png'))
icono(512, False, .8).save(os.path.join(dst, 'icon-maskable.png'))
icono(180, False).convert('RGB').save(os.path.join(dst, 'apple-touch-icon.png'))
print('Iconos guardados en', dst)
