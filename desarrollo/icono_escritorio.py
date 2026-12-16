#!/usr/bin/env python3
"""Dibuja el icono de «Mis apps» (el escritorio con todas las apps): cuadrícula de 2×2 iconos.
Uso, desde la raíz del repositorio:  python3 desarrollo/icono_escritorio.py"""
from PIL import Image, ImageDraw
import os
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F1, F2 = (31, 59, 99), (20, 33, 61)
COLORES = [(42, 71, 160), (245, 196, 0), (44, 81, 151), (31, 157, 115)]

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
    lado, hueco = 26 * u, 8 * u
    x0 = c - lado - hueco / 2
    for n, col in enumerate(COLORES):
        x = x0 + (n % 2) * (lado + hueco); y = x0 + (n // 2) * (lado + hueco)
        d.rounded_rectangle((x, y, x + lado, y + lado), radius=int(7 * u), fill=col)
        d.rounded_rectangle((x + 7 * u, y + 7 * u, x + lado - 7 * u, y + lado - 7 * u), radius=int(3 * u), fill=(255, 255, 255, 230))
    return im.resize((S, S), Image.LANCZOS)

dst = os.path.join(RAIZ, 'escritorio')
icono(192).save(os.path.join(dst, 'icon-192.png'))
icono(512).save(os.path.join(dst, 'icon-512.png'))
icono(512, False, .8).save(os.path.join(dst, 'icon-maskable.png'))
icono(180, False).convert('RGB').save(os.path.join(dst, 'apple-touch-icon.png'))
print('Iconos guardados en', dst)
