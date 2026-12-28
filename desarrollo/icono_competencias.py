#!/usr/bin/env python3
"""Dibuja el icono de «Evaluación de competencia» (persona, niveles y visto bueno).
Uso, desde la raíz del repositorio:  python3 desarrollo/icono_competencias.py"""
from PIL import Image, ImageDraw
import os
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F1, F2 = (27, 112, 131), (15, 76, 92)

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
    d.ellipse((c - 11 * u, c - 33 * u, c + 11 * u, c - 11 * u), fill=B)               # cabeza
    d.pieslice((c - 21 * u, c - 7 * u, c + 21 * u, c + 35 * u), 180, 360, fill=B)      # hombros
    for i in range(5):                                                                 # cinco niveles
        x = c - 30 * u + i * 12.4 * u
        d.rounded_rectangle((x, c + 21 * u, x + 10 * u, c + 29 * u), radius=2 * u, fill=(143, 224, 176))
    return im.resize((S, S), Image.LANCZOS)

dst = os.path.join(RAIZ, 'competencias')
icono(192).save(os.path.join(dst, 'icon-192.png'))
icono(512).save(os.path.join(dst, 'icon-512.png'))
icono(512, False, .8).save(os.path.join(dst, 'icon-maskable.png'))
icono(180, False).convert('RGB').save(os.path.join(dst, 'apple-touch-icon.png'))
print('Iconos guardados en', dst)
