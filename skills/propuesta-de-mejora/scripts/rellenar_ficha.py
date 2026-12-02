#!/usr/bin/env python3
"""Rellena la ficha ILUNION "Propuesta de mejora" (IQ-MLV-064) a partir de un JSON.

Uso:
    python3 rellenar_ficha.py datos.json

Necesita LibreOffice (soffice) con su módulo de Python (uno) y, para sacar la
página 1 sola, `pdfseparate` (poppler-utils) o `pypdf`.

Ejemplo de datos.json (todas las claves son opcionales salvo "salida"):
{
  "plantilla": "../plantilla/PROPUESTA_DE_MEJORA.xls",
  "salida": "salida/PROPUESTA_plataforma_flejado",
  "nombre": "Álvaro Bonilla Peñarrubia", "turno": "A", "encargado": "Jose Arnau",
  "numero": "", "fecha": "02/12/2026",
  "clase": "colectiva",                       # individual | colectiva | ""
  "objetivos": ["seguridad", "ergonomia", "ambiente", "orden"],
  "colaboracion": ["mantenimiento"],
  "para": [],
  "antes": "ANTES: ...", "despues": "DESPUÉS: ...",
  "foto_antes": "fotos/antes_marcada.jpg", "foto_despues": "fotos/despues.jpg",
  "valorable": "si",                          # si | no | ""
  "inversion": "1.200", "ahorro": "3.300",
  "calculo": "Cómo se han calculado las cifras (va al anexo)",
  "motivo": "Si no es valorable, por qué",
  "comentarios": "Anclar la plataforma al suelo. Ver anexo.",
  "anexo": true
}
Genera <salida>.xls, <salida>.pdf (todas las páginas) y <salida>_pagina1.pdf.
"""
import json, os, shutil, subprocess, sys, time

# Casillas de la plantilla (nombre del control de formulario en la hoja 1)
CASILLAS = {
    "clase": {"individual": "Check Box 36", "colectiva": "Check Box 70"},
    "objetivos": {
        "calidad": "Check Box 38", "seguridad": "Check Box 40", "ergonomia": "Check Box 42",
        "indirecto": "Check Box 44", "cliente": "Check Box 39", "productivo": "Check Box 41",
        "ambiente": "Check Box 43", "orden": "Check Box 45", "otros": "Check Box 46",
    },
    "colaboracion": {
        "produccion": "Check Box 56", "logistica": "Check Box 57", "mantenimiento": "Check Box 47",
        "calidad": "Check Box 61", "administracion": "Check Box 62", "nopreciso": "Check Box 66",
    },
    "para": {"documentacion": "Check Box 63", "accion": "Check Box 64", "inversion": "Check Box 65"},
}
# Celdas de texto de la plantilla
CELDAS = {"nombre": "D8", "turno": "C10", "encargado": "E10",
          "inversion": "H39", "ahorro": "H41"}
# Número y fecha se escriben detrás de su etiqueta, en la misma celda
ETIQUETAS = {"numero": ("H3", "Numero: "), "fecha": ("H5", "Fecha emisión: ")}
CUADRO_ANTES, CUADRO_DESPUES = "B19:E34", "F19:I34"
CUADRO_MOTIVO, CELDA_COMENTARIOS = "F43:I47", "E51:I51"
PUERTO = 2002


def arrancar_office():
    import uno
    from com.sun.star.connection import NoConnectException
    ctx = uno.getComponentContext()
    res = ctx.ServiceManager.createInstanceWithContext("com.sun.star.bridge.UnoUrlResolver", ctx)
    url = f"uno:socket,host=localhost,port={PUERTO};urp;StarOffice.ComponentContext"
    try:
        return res.resolve(url)
    except NoConnectException:
        subprocess.Popen(["soffice", "--headless", "--invisible", "--norestore",
                          f"--accept=socket,host=localhost,port={PUERTO};urp;"],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(40):
            time.sleep(0.5)
            try:
                return res.resolve(url)
            except NoConnectException:
                pass
    sys.exit("No se ha podido arrancar LibreOffice (soffice).")


def main(ruta_json):
    import uno
    from com.sun.star.beans import PropertyValue
    from com.sun.star.awt import Point, Size

    def P(n, v):
        p = PropertyValue(); p.Name = n; p.Value = v; return p

    base = os.path.dirname(os.path.abspath(ruta_json))
    d = json.load(open(ruta_json, encoding="utf-8"))
    ruta = lambda p: os.path.abspath(os.path.join(base, p))
    plantilla = ruta(d.get("plantilla", os.path.join(os.path.dirname(__file__), "..", "plantilla", "PROPUESTA_DE_MEJORA.xls")))
    salida = ruta(d["salida"]); os.makedirs(os.path.dirname(salida), exist_ok=True)

    c = arrancar_office()
    desk = c.ServiceManager.createInstanceWithContext("com.sun.star.frame.Desktop", c)
    doc = desk.loadComponentFromURL(uno.systemPathToFileUrl(plantilla), "_blank", 0, (P("Hidden", True),))
    sh = doc.Sheets.getByIndex(0); dp = sh.DrawPage

    # Casillas: todas en blanco y luego las pedidas
    marcadas = set()
    if d.get("clase") in CASILLAS["clase"]:
        marcadas.add(CASILLAS["clase"][d["clase"]])
    for grupo in ("objetivos", "colaboracion", "para"):
        for k in d.get(grupo, []):
            if k in CASILLAS[grupo]:
                marcadas.add(CASILLAS[grupo][k])
            else:
                print(f"Aviso: casilla desconocida en {grupo}: {k}")
    for i in range(dp.Count):
        s = dp.getByIndex(i)
        if s.ShapeType.endswith("ControlShape"):
            s.Control.State = 1 if s.Name in marcadas else 0

    for k, celda in CELDAS.items():
        if k in ("inversion", "ahorro") and d.get("valorable") != "si":
            continue
        if d.get(k):
            cr = sh.getCellRangeByName(celda); cr.String = str(d[k])
            if k in ("inversion", "ahorro"):
                cr.HoriJustify = 2; cr.CharWeight = 150

    for k, (celda, etiqueta) in ETIQUETAS.items():
        if d.get(k):
            sh.getCellRangeByName(celda).String = etiqueta + str(d[k])

    def texto(rng, t, tam=9):
        cr = sh.getCellRangeByName(rng); cr.getCellByPosition(0, 0).String = t
        cr.IsTextWrapped = True; cr.CharHeight = tam; cr.VertJustify = 1; cr.HoriJustify = 1

    # Tamaño de letra según la longitud del texto, para que quepa encima de la foto
    tam = lambda t: 9 if len(t) <= 320 else 8.5 if len(t) <= 420 else 8
    alto_texto = lambda t: 2000 if len(t) <= 320 else 2650 if len(t) <= 420 else 3100
    antes, despues = d.get("antes", ""), d.get("despues", "")
    texto(CUADRO_ANTES, antes, tam(antes)); texto(CUADRO_DESPUES, despues, tam(despues))
    if d.get("valorable") == "no" and d.get("motivo"):
        texto(CUADRO_MOTIVO, d["motivo"], 8)
    if d.get("comentarios"):
        sh.getCellRangeByName(CELDA_COMENTARIOS).merge(True)
        texto(CELDA_COMENTARIOS, d["comentarios"], 8)

    gp = c.ServiceManager.createInstanceWithContext("com.sun.star.graphic.GraphicProvider", c)

    def imagen(pagina, path, x, y, w, h):
        g = doc.createInstance("com.sun.star.drawing.GraphicObjectShape")
        g.Graphic = gp.queryGraphic((P("URL", uno.systemPathToFileUrl(path)),))
        pagina.add(g); g.Position = Point(x, y); g.Size = Size(w, h)

    def proporcion(path):
        try:
            from PIL import Image
            w, h = Image.open(path).size; return h / w
        except Exception:
            return 0.75

    margen = max(alto_texto(antes), alto_texto(despues))
    for rng, clave in ((CUADRO_ANTES, "foto_antes"), (CUADRO_DESPUES, "foto_despues")):
        if not d.get(clave):
            continue
        path = ruta(d[clave]); r = proporcion(path)
        cr = sh.getCellRangeByName(rng)
        top = cr.Position.Y + margen
        h = cr.Position.Y + cr.Size.Height - top - 150; w = int(h / r)
        if w > cr.Size.Width - 300:
            w = cr.Size.Width - 300; h = int(w * r)
        imagen(dp, path, cr.Position.X + (cr.Size.Width - w) // 2, top, w, h)

    # Anexo con las fotos en grande y el cálculo
    if d.get("anexo"):
        doc.Sheets.insertNewByName("Anexo fotografías", 1)
        an = doc.Sheets.getByName("Anexo fotografías")
        for col in range(9): an.Columns.getByIndex(col).Width = 2100
        for row in range(160): an.Rows.getByIndex(row).Height = 450

        def titulo(rng, t):
            cr = an.getCellRangeByName(rng); cr.merge(True)
            cr.getCellByPosition(0, 0).String = t; cr.CharHeight = 12; cr.CharWeight = 150

        W = 18600; fila = 0; y = 0
        for clave, t in (("foto_antes", "ANEXO – SITUACIÓN ACTUAL (ANTES)"), ("foto_despues", "ANEXO – PROPUESTA (DESPUÉS)")):
            if not d.get(clave):
                continue
            if fila:
                an.Rows.getByIndex(fila).IsStartOfNewPage = True
            titulo(f"A{fila + 1}:I{fila + 1}", t)
            y = an.getCellByPosition(0, fila).Position.Y + 1000
            path = ruta(d[clave]); H = int(W * proporcion(path))
            imagen(an.DrawPage, path, 0, y, W, H)
            y += H; fila = int((y + 800) / 450) + 1
        if d.get("valorable") == "si" and d.get("calculo"):
            cr = an.getCellRangeByName(f"A{fila + 1}:I{fila + 12}"); cr.merge(True)
            cr.getCellByPosition(0, 0).String = ("CÁLCULO ESTIMADO (orientativo) – Inversión: "
                f"{d.get('inversion', '')} € · Ahorro anual: {d.get('ahorro', '')} €\n" + d["calculo"])
            cr.IsTextWrapped = True; cr.VertJustify = 1; cr.CharHeight = 10
            fila += 13
        an.setPrintAreas((an.getCellRangeByPosition(0, 0, 8, max(fila, 1)).RangeAddress,))
        ps = doc.StyleFamilies.getByName("PageStyles").getByName(an.PageStyle)
        ps.LeftMargin = 1200; ps.RightMargin = 1000; ps.TopMargin = 1000; ps.BottomMargin = 1000
        if an.PageStyle != sh.PageStyle:
            ps.HeaderIsOn = False; ps.FooterIsOn = False
        ps.ScaleToPagesX = 1; ps.ScaleToPagesY = 0

    doc.storeToURL(uno.systemPathToFileUrl(salida + ".xls"), (P("FilterName", "MS Excel 97"),))
    doc.storeToURL(uno.systemPathToFileUrl(salida + ".pdf"), (P("FilterName", "calc_pdf_Export"),))
    doc.close(True)

    pag1 = salida + "_pagina1.pdf"
    if shutil.which("pdfseparate"):
        subprocess.run(["pdfseparate", "-f", "1", "-l", "1", salida + ".pdf", pag1], check=True)
    else:
        from pypdf import PdfReader, PdfWriter
        w = PdfWriter(); w.add_page(PdfReader(salida + ".pdf").pages[0]); w.write(pag1)
    print("Hecho:", salida + ".xls", salida + ".pdf", pag1)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
