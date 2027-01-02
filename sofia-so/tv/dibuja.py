"""Icono y cartel (320×180, el que sale en el inicio de la tele), a partir de la marca (../marca). python3 dibuja.py <carpeta res>"""
import os, sys
from PIL import Image, ImageDraw
S = sys.argv[1]; M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'marca'); ico, fre, car = (Image.open(f'{M}/{n}.png').convert('RGBA') for n in ('icono', 'frente', 'cartel'))
for d, k in [('mdpi', 1), ('hdpi', 1.5), ('xhdpi', 2), ('xxhdpi', 3), ('xxxhdpi', 4)]:
    o = f'{S}/mipmap-{d}'; os.makedirs(o, exist_ok=True); n = int(48 * k); m = Image.new('L', (n * 4,) * 2, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, n * 4 - 1, n * 4 - 1], n * .88, fill=255)
    f = ico.resize((n, n), Image.LANCZOS); f.putalpha(m.resize((n, n), Image.LANCZOS)); f.save(o + '/icono.png'); fre.resize((int(108 * k),) * 2, Image.LANCZOS).save(o + '/icono_frente.png')
o = S + '/drawable-xhdpi'; os.makedirs(o, exist_ok=True); car.convert('RGB').save(o + '/cartel.png')
