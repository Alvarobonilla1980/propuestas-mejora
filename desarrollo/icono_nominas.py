#!/usr/bin/env python3
"""Dibuja el icono de «Mi nómina fácil» (hoja con el € y visto bueno, con los colores de la app).
Uso, desde la raíz del repositorio:  python3 desarrollo/icono_nominas.py"""
from PIL import Image, ImageDraw, ImageFilter
import math, os
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F1, F2 = (94, 176, 255), (0, 104, 220)

def icono(S, redondo=True, k=1.0):
    s = S * 4; u = s / 100 * k; c = s / 2
    fondo = Image.new('RGBA', (s, s)); d = ImageDraw.Draw(fondo)
    for y in range(s):
        t = y / s; d.line([(0, y), (s, y)], fill=tuple(int(F1[i] * (1 - t) + F2[i] * t) for i in range(3)) + (255,))
    m = Image.new('L', (s, s), 0); md = ImageDraw.Draw(m)
    if redondo: md.rounded_rectangle((0, 0, s - 1, s - 1), radius=int(s * .225), fill=255)
    else: md.rectangle((0, 0, s, s), fill=255)
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0)); im.paste(fondo, (0, 0), m); d = ImageDraw.Draw(im)
    B, AZUL, GRIS, VERDE = (255, 255, 255), (0, 113, 227), (205, 214, 226), (52, 199, 89)
    hoja = (c - 27 * u, c - 34 * u, c + 19 * u, c + 30 * u); cx, cy, r = c + 18 * u, c + 20 * u, 17 * u
    def sombra(f):                                                                                    # sombra suave
        nonlocal im, d
        z = Image.new('RGBA', (s, s), (0, 50, 120, 0)); f(ImageDraw.Draw(z)); z = z.filter(ImageFilter.GaussianBlur(2.6 * u))
        z.putalpha(Image.composite(z.getchannel('A'), Image.new('L', (s, s), 0), m)); im = Image.alpha_composite(im, z); d = ImageDraw.Draw(im)
    def raya(pts, w, col):                                                                            # trazo con puntas redondas
        d.line(pts, fill=col, width=int(w), joint='curve')
        for x, y in (pts[0], pts[-1]): d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=col)
    sombra(lambda q: q.rounded_rectangle((hoja[0], hoja[1] + 2.5 * u, hoja[2], hoja[3] + 2.5 * u), radius=8 * u, fill=(0, 50, 120, 90)))
    d.rounded_rectangle(hoja, radius=8 * u, fill=B)
    ex, ey, er = c - 4 * u, c - 17 * u, 9.5 * u                                                       # símbolo del euro
    w = 4 * u; d.arc((ex - er, ey - er, ex + er, ey + er), 48, 312, fill=AZUL, width=int(w))
    for t in (48, 312):
        k2 = er - w / 2; x, y = ex + k2 * math.cos(math.radians(t)), ey + k2 * math.sin(math.radians(t)); d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=AZUL)
    for y in (-2.6, 2.6): raya([(ex - 12 * u, ey + y * u), (ex + 2 * u, ey + y * u)], 2.8 * u, AZUL)
    for y, w2 in ((2, 28), (11, 16), (20, 14)): raya([(c - 18.5 * u, c + y * u), (c - 18.5 * u + w2 * u, c + y * u)], 4 * u, GRIS)
    sombra(lambda q: q.ellipse((cx - r, cy - r + 2 * u, cx + r, cy + r + 2 * u), fill=(0, 50, 120, 90)))
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=VERDE)                                           # visto bueno
    raya([(cx - 7.5 * u, cy + .5 * u), (cx - 2 * u, cy + 6 * u), (cx + 8 * u, cy - 5.5 * u)], 4.6 * u, B)
    return im.resize((S, S), Image.LANCZOS)

dst = os.path.join(RAIZ, 'nominas')
icono(192).save(os.path.join(dst, 'icon-192.png'))
icono(512).save(os.path.join(dst, 'icon-512.png'))
icono(512, False, .8).save(os.path.join(dst, 'icon-maskable.png'))
icono(180, False).convert('RGB').save(os.path.join(dst, 'apple-touch-icon.png'))
print('Iconos guardados en', dst)
