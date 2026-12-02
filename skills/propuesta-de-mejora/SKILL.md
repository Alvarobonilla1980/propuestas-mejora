---
name: propuesta-de-mejora
description: Rellena la ficha ILUNION "Propuesta de mejora" (IQ-MLV-064) de un almacén logístico a partir de lo que cuenta el operario y sus fotos, con Antes y Después bien redactados, fotos marcadas, fotomontaje del después, estimación económica y página 1 lista para imprimir.
---

# Propuesta de mejora (ficha IQ-MLV-064)

Sirve para convertir una idea de mejora contada por un operario (a veces en mayúsculas, con faltas o por voz) y unas fotos de cómo está ahora en la ficha oficial rellena, en el mismo formato Excel, más un PDF de la página 1 para imprimir.

## Qué hay en esta carpeta

- `plantilla/PROPUESTA_DE_MEJORA.xls`: la ficha en blanco. No la edites; los scripts trabajan sobre una copia.
- `scripts/rellenar_ficha.py`: rellena la ficha a partir de un JSON. Genera `.xls`, `.pdf` y `_pagina1.pdf`. Necesita LibreOffice (`soffice` con `uno`) y `pdfseparate` o `pypdf`.
- `scripts/anotar_foto.py`: marca una foto con recuadros, círculos, flechas y rótulos (rojo = problema, verde = propuesta).
- `referencias/ejemplo_fotomontaje_plataforma.py`: ejemplo completo de fotomontaje realista del después (recortar la carga, borrar el original con inpaint de OpenCV, dibujar una plataforma metálica en perspectiva con sombras y volver a pegar la carga encima).

## Cómo trabajar

1. **Pregunta solo lo que falte** y en un solo mensaje: nombre y apellidos, turno, encargado, individual o colectiva, qué hay ahora, qué problema da, qué quiere cambiar, y fotos del antes. Si el operario dice que algo vaya "en blanco", déjalo en blanco.
2. **Mira las fotos** y localiza en ellas lo que describe (carros, embalajes, puestos, flejadora…). Usa sus palabras: si dice "embalajes", no escribas "contenedores"; si dice "forjar" y es flejar, escribe "flejar" y díselo.
3. **Redacta** el Antes y el Después en español de España, frases claras, sin exagerar y **sin inventar cifras, distancias ni datos** que no haya dado. Empieza con `ANTES:` y `DESPUÉS:`. Unas 50–80 palabras cada uno. Estilo:
   - "ANTES: No hay ningún medio para flejar los embalajes. La elevadora tiene que levantar el embalaje mientras se fleja, o el operario se tumba en el suelo para pasar el fleje por debajo del palé, con mala postura y riesgo de que las elevadoras no le vean y le atropellen."
   - "DESPUÉS: Instalar una plataforma anclada al suelo para colocar el embalaje a una altura cómoda, con ranuras para pasar el fleje por debajo del palé y una chapa de seguridad en la parte trasera. (…) y se evita levantar el embalaje con la elevadora mientras se fleja, con el riesgo que eso conlleva."
4. **Casillas**: por defecto, ninguna marcada. Marca solo las que pida el operario o, si te pide que lo decidas tú, las que encajen claramente. Claves del JSON:
   - `clase`: `individual` | `colectiva`
   - `objetivos`: `calidad`, `seguridad`, `ergonomia`, `indirecto`, `cliente`, `productivo`, `ambiente`, `orden`, `otros`
   - `colaboracion`: `produccion`, `logistica`, `mantenimiento`, `calidad`, `administracion`, `nopreciso`
   - `para`: `documentacion`, `accion`, `inversion`
   - La plantilla trae "Otros" marcada de serie: el script la desmarca salvo que la pidas.
5. **Fotos**:
   - Antes: marca el problema con `anotar_foto.py` (recuadro rojo + rótulo corto en mayúsculas; un rótulo de riesgo abajo si aplica).
   - Después: si hay foto real, úsala. Si no, haz un **fotomontaje** sobre la foto del antes y rotúlalo "Fotomontaje orientativo". Si el operario pide más realismo, sigue el ejemplo de `referencias/` (estructura con patas y barras, tablero con grosor, cinta amarilla y negra, sombra de contacto, ruido para integrar). Nunca digas que es una foto real.
   - Para cambiar algo de sitio (por ejemplo, un carro a mitad de línea), recorta el objeto con una máscara de color o un polígono y pégalo en el hueco nuevo, con un recuadro verde y el rótulo de la nueva posición.
6. **Valoración económica** (solo si se puede valorar o el operario la pide):
   - Inversión: material a precios actuales de España (busca precios si puedes) + mano de obra de taller a 30–45 €/h. Da también el coste si lo hace Mantenimiento (solo material).
   - Ahorro anual: tiempo ahorrado × 30 €/h × 220 días. Si faltan datos (veces al día, minutos), supón cifras razonables y dilas como suposiciones.
   - En la ficha solo van los importes (`inversion`, `ahorro`, formato `1.200`). La explicación va en `calculo`, que sale en el anexo.
   - Si no se puede valorar, `valorable: "no"` y un `motivo` corto.
7. **Rellena** con `python3 scripts/rellenar_ficha.py datos.json` (ver ejemplo dentro del script). Revisa la página 1 renderizándola (`pdftoppm -r 90 -png …_pagina1.pdf`) y comprueba que el texto no tapa la foto y que las casillas son las pedidas.
8. **Entrega** el `_pagina1.pdf` para imprimir y el `.xls`. Si te piden cambios ("quita lo de la distancia", "aspa en colectiva"), cambia solo eso y vuelve a generar.

## Avisos

- La ficha es un documento interno de la empresa: no la publiques en sitios públicos sin permiso.
- Las estimaciones económicas son orientativas; dilo siempre y pide que Mantenimiento las confirme.
