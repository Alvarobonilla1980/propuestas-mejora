#!/usr/bin/env python3
"""Marca una foto con recuadros, círculos, flechas y rótulos (estilo de las propuestas de mejora).

Uso:
    python3 anotar_foto.py foto.jpg marcas.json salida.jpg

marcas.json es una lista. Las coordenadas van de 0 a 1 respecto a la foto
(x, y = esquina superior izquierda), así valen para cualquier tamaño:
[
  {"tipo": "caja",    "x": 0.04, "y": 0.21, "w": 0.55, "h": 0.66, "color": "rojo",
   "texto": "EMBALAJE EN EL SUELO"},
  {"tipo": "circulo", "x": 0.6, "y": 0.25, "w": 0.22, "h": 0.28, "color": "naranja", "texto": "FLEJADORA"},
  {"tipo": "flecha",  "x": 0.9, "y": 0.8, "x2": 0.6, "y2": 0.65, "color": "verde"},
  {"tipo": "texto",   "x": 0.5, "y": 0.88, "color": "rojo", "texto": "RIESGO: MALA POSTURA Y ATROPELLO",
   "alinear": "centro"}
]
Colores: rojo (problema), verde (propuesta), naranja, azul, gris.
El texto de una caja o círculo va encima; si no cabe, debajo. Nunca se sale de la foto.
"""
import json, math, sys
from PIL import Image, ImageDraw, ImageFont

COLORES = {"rojo": (210, 30, 30), "verde": (20, 140, 60), "naranja": (240, 120, 0),
           "azul": (25, 80, 190), "gris": (90, 90, 90)}
FUENTES = ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
           "/System/Library/Fonts/Supplemental/Arial Bold.ttf", "C:/Windows/Fonts/arialbd.ttf"]


def fuente(tam):
    for f in FUENTES:
        try:
            return ImageFont.truetype(f, tam)
        except OSError:
            pass
    return ImageFont.load_default()


def rotulo(d, W, H, x, y, texto, col, tam, ancla="ld"):
    f = fuente(tam)
    bb = d.textbbox((x, y), texto, font=f, anchor=ancla)
    pad = tam // 4
    dx = max(0, pad - bb[0]) - max(0, bb[2] + pad - W)
    dy = max(0, pad - bb[1]) - max(0, bb[3] + pad - H)
    x, y = x + dx, y + dy
    bb = d.textbbox((x, y), texto, font=f, anchor=ancla)
    d.rectangle((bb[0] - pad, bb[1] - pad, bb[2] + pad, bb[3] + pad), fill=col)
    d.text((x, y), texto, font=f, fill="white", anchor=ancla)


def main(foto, marcas, salida):
    im = Image.open(foto).convert("RGB"); W, H = im.size
    d = ImageDraw.Draw(im)
    tam = max(14, W // 40); grosor = max(3, W // 180)
    for m in json.load(open(marcas, encoding="utf-8")):
        col = COLORES.get(m.get("color", "rojo"), COLORES["rojo"])
        x, y = m.get("x", 0) * W, m.get("y", 0) * H
        w, h = m.get("w", 0) * W, m.get("h", 0) * H
        t, tipo = m.get("texto", ""), m.get("tipo", "caja")
        if tipo == "caja":
            d.rectangle((x, y, x + w, y + h), outline=col, width=grosor)
        elif tipo == "circulo":
            d.ellipse((x, y, x + w, y + h), outline=col, width=grosor)
        elif tipo == "flecha":
            x2, y2 = m["x2"] * W, m["y2"] * H
            d.line((x, y, x2, y2), fill=col, width=grosor * 2)
            a = math.atan2(y2 - y, x2 - x); L = grosor * 7
            d.polygon([(x2, y2), (x2 - L * math.cos(a - .45), y2 - L * math.sin(a - .45)),
                       (x2 - L * math.cos(a + .45), y2 - L * math.sin(a + .45))], fill=col)
        if t:
            if tipo == "texto":
                al = {"centro": "md", "derecha": "rd"}.get(m.get("alinear"), "ld")
                rotulo(d, W, H, x, y, t, col, tam, al)
            elif tipo == "flecha":
                rotulo(d, W, H, x, y, t, col, tam)
            else:
                arriba = y - tam * 1.6 > 0
                rotulo(d, W, H, x, y - grosor if arriba else y + h + tam * 1.4, t, col, tam)
    im.save(salida, quality=90)
    print("Hecho:", salida)


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(*sys.argv[1:])
