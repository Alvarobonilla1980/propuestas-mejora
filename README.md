# Propuestas de mejora

Herramientas para rellenar la ficha **"Propuesta de mejora" (IQ-MLV-064)** sin pelearse con el Excel: cuentas la mejora, añades fotos y sale la ficha lista para imprimir.

## Qué hay

| Carpeta | Qué es |
|---|---|
| `app/` | App web de una sola página: tus datos, la mejora (escrita o dictada), fotos, vista previa de la ficha y descarga del PDF A4. |
| `iphone/info/` | Presentación de Prueba tu iPhone, para compartir: https://alvarobonilla1980.github.io/propuestas-mejora/iphone/info/ |
| `android/` | **Prueba tu Android**: lo mismo para móviles Android, con revisión automática por cable (desde un ordenador u otro Android con Chrome): https://alvarobonilla1980.github.io/propuestas-mejora/android/ |
| `iphone/` | **Prueba tu iPhone**: página para revisar un iPhone de segunda mano antes de comprarlo. Ábrela en Safari en ese iPhone: https://alvarobonilla1980.github.io/propuestas-mejora/iphone/ |
| `skills/propuesta-de-mejora/` | Skill para Claude: cómo redactar la propuesta, marcar las fotos, hacer el fotomontaje del después, estimar inversión y ahorro, y rellenar la ficha Excel original con LibreOffice. |
| `skills/propuesta-de-mejora.zip` | La misma skill empaquetada, lista para subir a Claude. |
| `worker/` | Servidor intermedio para Cloudflare que conecta la app con ChatGPT. Ver [GUIA_CHATGPT.md](GUIA_CHATGPT.md). |
| `worker/certificados.js` | Servidor de certificados de «Prueba tu iPhone». Ver [GUIA_CERTIFICADOS.md](GUIA_CERTIFICADOS.md). |
| `desarrollo/` | Pruebas automáticas (`pruebas.py`) y script de los iconos. Las instrucciones para seguir trabajando con Claude Code están en `CLAUDE.md`. |
| `ejemplos/` | Dos propuestas ya hechas (página 1 en PDF): carro LH a mitad de línea y plataforma de flejado. |

## La app

**Ábrela aquí: https://alvarobonilla1980.github.io/propuestas-mejora/**

Funciona como una app del móvil, por pasos: tus datos → la mejora (escrita o dictada, con fotos) → revisar → imprimir. La ficha se ve en todo momento con el botón de arriba a la derecha.

### Ponerla en el móvil

- **iPhone (Safari):** abre el enlace, pulsa Compartir y “Añadir a pantalla de inicio”.
- **Android (Chrome):** abre el enlace y pulsa “Instalar” en la app, o menú ⋮ → “Instalar aplicación”.

Queda con su icono, se abre a pantalla completa y funciona también sin conexión. Las propuestas se guardan solas, con sus fotos, dentro del móvil.

### Qué hace según dónde la abras

| Función | Como artifact en claude.ai | Desde GitHub o instalada en el móvil |
|---|---|---|
| Datos, textos y casillas | Sí | Sí |
| Fotos (cámara o galería) y vista previa de la ficha | Sí | Sí |
| Descargar PDF e imagen para imprimir | Sí | Sí |
| Guardar las propuestas (con fotos) y abrirlas otra vez desde “Mis propuestas” | Sí, en tu cuenta de Claude | Sí, dentro del móvil |
| Propuesta preparada “Plataforma de flejado” | Sí | Sí |
| Redactar Antes/Después y estimar inversión y ahorro con IA | Sí, con Claude | Sí, con ChatGPT si lo conectas ([guía](GUIA_CHATGPT.md)) |
| Marcar el problema en la foto y boceto del después | Sí, con Claude | Solo con Claude |
| Foto realista del después creada por IA | No | Sí, con ChatGPT si lo conectas |
| Botón “Dictar por voz” | Sí, en Chrome y en la app de escritorio | No; usa el micrófono del teclado |

Para imprimir: descarga el PDF, ábrelo e imprime a **tamaño real (100 %)** en A4.

Al cambiar la app, sube también el número de `VERSION` en `app/sw.js` para que los móviles cojan la nueva versión.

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
