# Propuestas de mejora

Herramientas para rellenar la ficha **"Propuesta de mejora" (IQ-MLV-064)** sin pelearse con el Excel: cuentas la mejora, añades fotos y sale la ficha lista para imprimir.

## Qué hay

| Carpeta | Qué es |
|---|---|
| `app/` | App web de una sola página: tus datos, la mejora (escrita o dictada), fotos, vista previa de la ficha y descarga del PDF A4. |
| `skills/propuesta-de-mejora/` | Skill para Claude: cómo redactar la propuesta, marcar las fotos, hacer el fotomontaje del después, estimar inversión y ahorro, y rellenar la ficha Excel original con LibreOffice. |
| `skills/propuesta-de-mejora.zip` | La misma skill empaquetada, lista para subir a Claude. |
| `ejemplos/` | Dos propuestas ya hechas (página 1 en PDF): carro LH a mitad de línea y plataforma de flejado. |

## La app

Abre `app/index.html` en el navegador, o publícala con GitHub Pages (Settings → Pages → Branch `main`, carpeta `/` → la app queda en `https://<usuario>.github.io/<repositorio>/app/`).

Qué hace según dónde la abras:

| Función | Como artifact en claude.ai | Abierta desde GitHub o el ordenador |
|---|---|---|
| Rellenar datos, textos y casillas a mano | Sí | Sí |
| Fotos (cámara o galería) y vista previa de la ficha | Sí | Sí |
| Descargar PDF e imagen para imprimir | Sí | Sí |
| Propuesta preparada "Plataforma de flejado" | Sí | Sí |
| Redactar Antes/Después, marcar fotos, boceto del después y estimar inversión/ahorro con Claude | Sí | No (necesita Claude) |
| Dictar por voz con el botón de la app | Sí, en Chrome y en la app de escritorio | No; usa el micrófono del teclado del móvil |

Las funciones de Claude usan la cuenta de Claude de quien abre la app, así que solo funcionan dentro de claude.ai. Fuera de claude.ai la app funciona en modo manual.

Para imprimir: descarga el PDF, ábrelo e imprime a **tamaño real (100 %)**. La ficha cabe en una hoja A4.

## La skill

Para que Claude haga estas propuestas siguiendo siempre los mismos pasos:

- **claude.ai**: descarga [propuesta-de-mejora.zip](https://github.com/Alvarobonilla1980/propuestas-mejora/raw/main/skills/propuesta-de-mejora.zip) y súbelo en Personalizar → Skills → "+" → "Crear skill" → "Subir una skill". Necesita tener activada la ejecución de código.
- **Claude Code**: copia la carpeta `skills/propuesta-de-mejora` a `.claude/skills/` de tu proyecto (o a `~/.claude/skills/`).

Los scripts necesitan Python 3, Pillow, LibreOffice y `pdfseparate` (poppler-utils). El fotomontaje de ejemplo usa también OpenCV y NumPy.

```bash
cd skills/propuesta-de-mejora/scripts
python3 anotar_foto.py foto.jpg marcas.json antes_marcada.jpg
python3 rellenar_ficha.py datos.json      # ver el ejemplo de datos.json dentro del script
```

## Aviso

La plantilla y el logotipo son de la empresa. Si este repositorio es público, valora hacerlo privado o quitar `skills/propuesta-de-mejora/plantilla/` y el logotipo de la app antes de compartirlo.
