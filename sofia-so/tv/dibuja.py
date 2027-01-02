"""Icono y cartel (320×180, el que sale en el inicio de la tele). python3 dibuja.py <carpeta res>"""
import os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
def esfera(n, r):
    k = 4; im = Image.new('RGBA', (n * k,) * 2, (0, 0, 0, 0)); c = n * k / 2; R = r * n * k; h = Image.new('RGBA', im.size, (139, 92, 246, 0))
    ImageDraw.Draw(h).ellipse([c - R * 1.15] * 2 + [c + R * 1.15] * 2, fill=(139, 92, 246, 130)); im.alpha_composite(h.filter(ImageFilter.GaussianBlur(R * .22))); d = ImageDraw.Draw(im)
    for i in range(60, 0, -1):
        q = i / 60; o = R * (1 - q) * .33; f = (1 - q) ** 1.6; d.ellipse([c - o - R * q, c - o - R * q, c - o + R * q, c - o + R * q], fill=tuple(int(a + (255 - a) * f) for a in (124, 58, 237)) + (255,))
    return im.resize((n, n), Image.LANCZOS)
S = sys.argv[1]
for d, k in [('mdpi', 1), ('hdpi', 1.5), ('xhdpi', 2), ('xxhdpi', 3), ('xxxhdpi', 4)]:
    o = f'{S}/mipmap-{d}'; os.makedirs(o, exist_ok=True); n = int(48 * k); f = Image.new('RGBA', (n, n), (0, 0, 0, 0)); ImageDraw.Draw(f).rounded_rectangle([0, 0, n - 1, n - 1], n * .22, fill='#0b0720'); f.alpha_composite(esfera(n, .3)); f.save(o + '/icono.png'); esfera(int(108 * k), .2).save(o + '/icono_frente.png')
o = S + '/drawable-xhdpi'; os.makedirs(o, exist_ok=True); b = Image.new('RGBA', (640, 360), '#0b0720'); b.alpha_composite(esfera(300, .27), (-5, 30))
ImageDraw.Draw(b).text((262, 180), 'SOFIA', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 98), fill='#fff', anchor='lm'); b.convert('RGB').save(o + '/cartel.png')
