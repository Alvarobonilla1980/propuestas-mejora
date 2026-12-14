#!/usr/bin/env python3
"""Dibuja iphone/info/compartir.jpg (1200×630), la imagen que sale al compartir la página de presentación
por WhatsApp, Telegram, etc. Uso, desde la raíz:  python3 desarrollo/imagen_compartir_iphone.py"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os, glob
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def fuente(tam, negrita=False):
    for patron in (['Inter-Bold.otf', 'DejaVuSans-Bold.ttf', 'LiberationSans-Bold.ttf'] if negrita else ['Inter-Regular.otf', 'DejaVuSans.ttf', 'LiberationSans-Regular.ttf']):
        f = glob.glob('/usr/share/fonts/**/' + patron, recursive=True)
        if f: return ImageFont.truetype(f[0], tam)
    return ImageFont.load_default()
W, H = 1200, 630
im = Image.new('RGB', (W, H), (15, 17, 21))
d = ImageDraw.Draw(im)
for y in range(H):
    t = y / H; d.line([(0, y), (W, y)], fill=(int(30 - 15 * t), int(36 - 19 * t), int(50 - 29 * t)))
icono = Image.open(os.path.join(RAIZ, 'iphone', 'icon-192.png')).convert('RGBA').resize((110, 110), Image.LANCZOS)
im.paste(icono, (70, 70), icono)
d.text((70, 215), 'Prueba tu iPhone', font=fuente(64, True), fill=(238, 241, 246))
y = 310
for linea in ['Revisa un iPhone de segunda mano', 'antes de comprarlo, en 10 minutos.']:
    d.text((70, y), linea, font=fuente(36), fill=(170, 178, 192)); y += 48
y += 30
for t in ['✓ Pantalla, sonido, cámaras y batería', '✓ Certificado en PDF con código QR', '✓ Gratis y sin instalar nada']:
    d.text((70, y), t, font=fuente(30, True), fill=(46, 204, 113)); y += 44
cert = Image.open(os.path.join(RAIZ, 'iphone', 'info', 'certificado-ejemplo.jpg')).convert('RGB')
cert = cert.resize((360, int(360 * cert.height / cert.width)), Image.LANCZOS)
sombra = Image.new('RGBA', (cert.width + 60, cert.height + 60), (0, 0, 0, 0))
ImageDraw.Draw(sombra).rectangle((30, 30, 30 + cert.width, 30 + cert.height), fill=(0, 0, 0, 170))
sombra = sombra.filter(ImageFilter.GaussianBlur(14))
capa = Image.new('RGBA', (W, H), (0, 0, 0, 0))
x0, y0 = 770, 70
capa.paste(sombra, (x0 - 30, y0 - 20), sombra)
im = Image.alpha_composite(im.convert('RGBA'), capa).convert('RGB')
im.paste(cert, (x0, y0))
im.save(os.path.join(RAIZ, 'iphone', 'info', 'compartir.jpg'), quality=86)
print('Escrita iphone/info/compartir.jpg')
