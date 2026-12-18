# Propuestas de mejora: instrucciones para Claude

## Quién lo usa y cómo hablarle

- Álvaro Bonilla Peñarrubia, operario de un almacén logístico (ILUNION Facility Services, embalajes Ford). Turno A, encargado Jose Arnau.
- Escribe en español, a menudo en mayúsculas, rápido y con alguna falta. **Responde siempre en español de España**, claro, sin tecnicismos, con pasos cortos. No es programador.
- La app rellena la ficha oficial **"Propuesta de mejora" (IQ-MLV-064)** y la deja lista para imprimir.

### Preferencias que ya ha pedido (respétalas)
- Casillas de la ficha **en blanco por defecto**; solo se marcan las que él pida o las que proponga la IA y él revise.
- **Sin nombre fijo**: la primera vez que se abre, la hoja `#bienvenida` pide nombre (obligatorio), turno y encargado. El nombre se guarda en `localStorage pm_nombre` (`nombreDef()`) y se cambia en Ajustes → "Cambiar mi nombre". Cada propuesta empieza con ese nombre y se puede cambiar solo en esa. No pongas nombres de personas en el código.
- Usar sus palabras: "embalajes" (no "contenedores"), "flejar".
- Los textos de la ficha empiezan por `ANTES:` y `DESPUÉS:`; sin inventar cifras ni distancias que él no haya dado (excepto la estimación económica, explicada como suposición).
- Cualquier foto del después que no sea real va rotulada: "Boceto orientativo", "Fotomontaje orientativo" o "Imagen generada con IA · orientativa".
- Le gusta ver el resultado: después de un cambio visual, haz capturas en tamaño móvil y revísalas.

## Estructura del repositorio

| Ruta | Qué es |
|---|---|
| `app/index.html` | **La app entera** (HTML + CSS + JS en un solo archivo, logo en base64). Es el único archivo de código que hay que editar. |
| `app/sw.js` | Service worker para funcionar sin conexión. **Sube `VERSION`** (`mejoras-vN`) cada vez que cambies la app. |
| `app/manifest.webmanifest`, `app/icon-*.png` | Instalación como app en el móvil. |
| `app/pre_antes.jpg`, `app/pre_despues.jpg` | Fotos de la propuesta preparada "Plataforma de flejado". |
| `iphone/index.html` | Página aparte "Prueba tu iPhone": pruebas para revisar un iPhone de segunda mano (pantalla, táctil, altavoces, micrófono, cámaras, sensores, GPS) y lista guiada de lo que hay que mirar en Ajustes. En Batería lee el archivo de análisis del iPhone (`Analytics-….ips.ca.synced`, Ajustes → Privacidad → Análisis y mejoras) dentro del navegador, sin subirlo: capacidad, ciclos, mAh y primer uso de la batería (`leerBateria()`; no usar `TotalOperatingTime`, no cuadra con la edad). Del mismo archivo saca también batería cambiada (`BatterySerialChanged`), fallo de la comprobación de batería (`BatteryAuthFailureReasons_ASBM`), apagados inesperados (`LifetimeUPOCount`), temperatura media, móvil de empresa (`MDM_EnrollmentType`), reinicios por fallo (`SystemMemoryResetStats`), iOS y almacenamiento; van al certificado en `d.x` (`extraCert()`, `filasExtra()`; si el servidor no está actualizado y rechaza `x`, `registrar()` lo quita y registra sin él). **Certificado en PDF con QR** (desde el Resumen, `certificado()`): `dibujaCert()` lo dibuja en un canvas A4 (827×1169) y `hazPdf()` monta el PDF a mano con enlace sobre el QR. El QR lleva `#c=` + los datos en JSON base64url (`datosCert()`, pruebas en el orden fijo `IDS_V1`; si cambian las pruebas, crear `IDS_V2` y subir `v`); al abrirlo, `verCert()` muestra los datos originales. Sin servidor (`SERVIDOR_CERT` vacío) el QR lleva los datos (`#c=`): no impide falsificar un QR, solo que se retoque el PDF sin que se note. **Con servidor** (`worker/certificados.js`, Cloudflare Worker + KV `CERTS`, guía `GUIA_CERTIFICADOS.md`): `registrar()` guarda el certificado (código de 8 letras, fecha del servidor, clave de borrado en `R._reg`), el QR lleva `#v=CÓDIGO` y `verServidor()` muestra «Certificado auténtico» o «no encontrado»; en la portada se puede escribir el código. `SERVIDOR_CERT` va fijo en el código (no en el QR, para que nadie apunte a un servidor falso); mientras esté vacío, `?servidor=URL` guarda uno de pruebas solo en ese móvil. El servidor real está en `https://certificados-iphone.alvarobonilla1980.workers.dev` (cuenta de Cloudflare de Álvaro, KV `certificados` enlazado como `CERTS`); ya va en `SERVIDOR_CERT`. Si cambias `worker/certificados.js`, Álvaro tiene que pegarlo en el editor de Cloudflare (desde el iPhone: pegar con el «Pegar» del sistema, no con el menú del editor). Prueba del servidor: `node desarrollo/prueba_servidor_certificados.mjs`. Generador QR de Kazuhiko Arase (MIT) incrustado. Un solo archivo, sin IA. Pruebas: `python3 desarrollo/pruebas_iphone.py` (archivo inventado `desarrollo/analytics_ejemplo.ips.ca.synced`; nunca subas archivos reales de análisis: tienen datos privados). Dirección: https://alvarobonilla1980.github.io/propuestas-mejora/iphone/ |
| `iphone/info/` | Página de presentación de «Prueba tu iPhone» (para compartir en anuncios y grupos): qué revisa, batería, cómo funciona, compradores/vendedores, comprobar un certificado por código (`../#v=`), preguntas. `certificado-ejemplo.jpg` (rotulado EJEMPLO, datos inventados) y `compartir.jpg` (1200×630, vista previa en WhatsApp; se dibuja con `desarrollo/imagen_compartir_iphone.py`). Es también la **pantalla de inicio** de la app añadida al móvil (`start_url` del manifest = `./info/`; la página enlaza el mismo manifest). Dirección: https://alvarobonilla1980.github.io/propuestas-mejora/iphone/info/ |
| `android/` | «Prueba tu Android»: copia adaptada de `iphone/index.html` (un solo archivo; los cambios comunes hay que hacerlos en las dos). 20 pruebas propias (`IDS_V1` de Android: cable, cuenta de Google/FRP, IMEI, batería, menú de pruebas de la marca, actualizaciones…). **Revisión con cable** (`#cable`, `pantallaCable()`): desde otro aparato con Chrome (ordenador u otro Android con OTG) habla ADB por WebUSB (`adbConectar()`: CNXN, AUTH con firma RSA hecha a mano con BigInt `firmaAdb()` y clave pública en formato de Android `clavePublicaAdb()`, clave guardada en `localStorage and_adbclave`; `shell:` con `ADB_ORDEN`, solo lectura) y `leerAdb()` saca modelo, Android, parche, salud/ciclos/mAh de la batería (según marca: `fg_asoc`, `mSavedBatteryAsoc`, `charge_full/charge_full_design`…), root, bootloader, Knox, empresa (device owner), si hay cuenta de Google (solo cuenta, sin leer correos), almacenamiento y RAM. Los datos pasan al móvil revisado con un QR `#adb=` (`recibirAdb()`). Certificado con `s:'a'`, `b` = [salud, ciclos, mAh, null, fecha] y `x` (r, l, w, e, k, o, p, g). Cada página manda los certificados de la otra a su sitio. Pruebas: `python3 desarrollo/pruebas_android.py` (móvil simulado por cable en `desarrollo/adb_simulado.js`, que verifica la firma de verdad). No se ha probado con un Android real desde aquí. Dirección: https://alvarobonilla1980.github.io/propuestas-mejora/android/ |
| `carbonara/` | Receta interactiva de espaguetis a la carbonara auténtica (app instalable, un solo archivo, sin IA): raciones que recalculan cantidades, lista de ingredientes para marcar, pasos uno a uno (se pasan deslizando), temporizadores que siguen aunque se bloquee el móvil (`relojes` con hora de fin), pantalla encendida (Wake Lock) y termómetro del punto del huevo. `sw.js` propio (`carbonara-vN`, súbelo si cambias la página). Icono: `desarrollo/icono_carbonara.py`. Dirección: https://alvarobonilla1980.github.io/propuestas-mejora/carbonara/ |
| `estanterias/` | «Reparación de estanterías»: los 88 daños de la revisión anual de estanterías (Edif. 66 y 4W) en `DATOS` (no cambiar el orden: la posición es la clave `eN`); los repetidos exactos del papel (misma ubicación, riesgo y observación: KK 6-2) salen una sola vez, así que se ven 87. Sin botón «Deshacer» (Álvaro lo quitó): el aviso de abajo es solo texto; para deshacer una reparada, «Volver a pendientes» con su código personal. **Añadir un daño nuevo** (`#bNuevo`, hoja `#veloN`, pide el código personal): pasillo, ubicación, color, descripción y foto opcional del daño; sin tocar el servidor: se guarda como reparada e500–e749 con `nota` = JSON `{u, r, o, z}` y la foto del daño, y su reparación va en el número + 250 (`d.rk`; `rehacerDanos()` junta `BASE` y los nuevos). «Eliminar este daño» (solo en los nuevos) también pide el código personal. **Código personal**: cada uno elige el suyo (4–8 números) junto al nombre (hoja `#veloNom`); se guarda solo en su móvil, cifrado (`localStorage est_pin` = SHA-256 de `est:`+código, `hashPin()`). A quien ya tenía nombre y no código se le pide crearlo al abrir. `pedirCodigo()` abre la hoja `#veloPin` (sin `prompt`). El `1214` (`PIN_MAESTRO`) ya solo sirve en «¿Has olvidado tu código?» para poner uno nuevo; en Ajustes, «Cambiar mi código». Sin zoom (`maximum-scale=1`, `touch-action:manipulation`) para que no se descuadre en el iPhone. Pendientes agrupados por pasillo en el orden que pidió Álvaro (`ORDEN`: KK, JJ… AA, luego Z, Y… A, al final Edif. 4W). «✓ Reparada» abre una hoja con **hasta 2 fotos**; en una ya reparada, «📤 Enviar esta reparada» (`#hEnviar`) comparte su texto y sus fotos (y la del daño si es nuevo) (cámara o galería, se reducen a 1600 px; la 2.ª se guarda aparte en `clave2(rk)`: e1–e88 → e101–e188, e750–e999 → e200–e449, sin tocar el servidor), fecha y nota; pasa a «Reparadas» (con deshacer y «Volver a pendientes»). Se guarda en IndexedDB `estanterias` (almacenes `rep` y `cola`) y la lista es **la misma para todos** los que usan la app (Álvaro no quiere códigos ni límites): el código del equipo va fijo en la app (`K`, creado en el servidor con `/est/alta`) y la app habla con el servidor de certificados (`worker/certificados.js`, rutas `/est`, claves `est:clave`, `est:indice` con todas las reparadas y `est:r:<id>` con la foto; cabecera `x-equipo`). La primera vez pide el nombre (obligatorio, `localStorage est_quien`), que sale en cada reparada («quién hace qué»). Funciona sin cobertura: los cambios esperan en `cola` y se envían al volver (`sincronizar()`, cada 30 s). Lo cambiado en el móvil hace menos de 2 min (`RECIENTE`) manda sobre el servidor. «Ajustes» (⚙︎): nombre, enviar la app y **«Borrar todo»** con el código personal (borra todas las reparadas para todos). Prueba del servidor: `node desarrollo/prueba_servidor_estanterias.mjs`. «Compartir lista de reparadas» abre la hoja `#veloC`: **informe completo en PDF** (`hacerInforme()`: resumen, reparadas con foto, quién y fecha, y pendientes por pasillo; hojas A4 en canvas y PDF a mano con `pdfDeHojas()`; 1.er toque lo prepara y el 2.º lo comparte) y, por separado, enviar la lista, enviar las fotos o copiar la lista: en el iPhone compartir o copiar solo funciona justo al tocar, así que cada cosa va en su propio toque y sin esperas antes. Ubicaciones dudosas al leer el papel marcadas con `(?)`. `sw.js` propio (`estanterias-vN`). Icono: `desarrollo/icono_estanterias.py`. Pruebas: `python3 desarrollo/pruebas_estanterias.py`. Dirección: https://alvarobonilla1980.github.io/propuestas-mejora/estanterias/ |
| `escritorio/` | «Mis apps»: escritorio tipo móvil (hora, fecha, saludo, iconos) que abre las apps de Álvaro a pantalla completa en `iframe` dentro de la misma página (`APPS`: Control de operarios `../operarios/`, Propuesta de mejora `../app/`, Estanterías `../estanterias/`, Convenio `/mi-convenio/` del repositorio mi-convenio, y «Mejoras Ilunion» = la versión de claude.ai, que **no se puede meter en un iframe** y se abre aparte con `fuera:true`). Varias abiertas a la vez; botón flotante que se arrastra (Inicio, Apps abiertas, Recargar, Cerrar); el «atrás» del móvil vuelve al inicio. Ajustes: nombre del saludo (`esc_nombre`, si no usa `pm_nombre`/`est_quien`), fondo, orden. `?abrir=<id>` abre una directa. `sw.js` propio (`escritorio-vN`). Icono: `desarrollo/icono_escritorio.py`. Dirección: https://alvarobonilla1980.github.io/propuestas-mejora/escritorio/ |
| `operarios/` | Copia de «Planning de Equipo» del repositorio privado `control-operarios` (Álvaro aceptó hacerla pública para meterla en el escritorio; no lleva nombres, los datos van en cada móvil). Si cambia allí, vuelve a copiar su `index.html`. |
| `claude/` | Página de acceso con el icono de la bombilla que abre la versión de claude.ai (para la pantalla de inicio del móvil). |
| `worker/openai-proxy.js` | Servidor intermedio (Cloudflare Worker) para usar ChatGPT desde la app de GitHub. Guía: `GUIA_CHATGPT.md`. |
| `skills/propuesta-de-mejora/` | Skill para Claude: rellenar la ficha Excel original con LibreOffice (`scripts/rellenar_ficha.py`), marcar fotos (`scripts/anotar_foto.py`), plantilla `.xls` y ejemplo de fotomontaje. `skills/propuesta-de-mejora.zip` es la misma skill empaquetada; **regenérala** si cambias la carpeta. |
| `ejemplos/` | PDFs de las dos propuestas reales ya hechas. |
| `desarrollo/pruebas.py` | Pruebas automáticas con Playwright. |
| `desarrollo/iconos.py` | Dibuja los iconos. |
| `desarrollo/icono_iphone.py` | Dibuja el icono de la página `iphone/` (y su `manifest.webmanifest`). |

## Dónde vive la app (dos sitios, el mismo `app/index.html`)

1. **GitHub Pages**: https://alvarobonilla1980.github.io/propuestas-mejora/ (rama `main`, carpeta raíz; la raíz redirige a `app/`). Se actualiza sola al hacer push a `main`.
2. **Artifact de claude.ai** (con Claude dentro): https://claude.ai/artifact/WkbKTgFN8AhtxvGcMmRFKY (slug `f0ef2713-4917-4f71-957f-fd261a64fe6b`). Archivos publicados: `index.html`, `pre_antes.jpg`, `pre_despues.jpg`. Capacidades declaradas: `sample` (con imágenes), `downloads`, `dictation`, `db`, `user`, `assets`.
   **Claude Code no puede publicar el artifact.** Después de cambiar la app, dile a Álvaro que, en un chat de claude.ai, pida: *"Actualiza mi artefacto Propuestas de mejora con app/index.html del repositorio propuestas-mejora"*.

## Cómo funciona `app/index.html`

- **Pantallas** (`section.screen[data-s]`): 0 inicio · 1 tus datos · 2 la mejora (3 preguntas guiadas `#q1 #q2 #q3` → se componen en `#idea`, oculto) · 3 revisar · 4 imprimir. Navegación con `go(n)`; barra inferior `#dock`.
- **Estado**: objeto `S` (fotos `S.photos` con `{img, role: antes|despues|anexo, ia, ref}`, casillas `S.obj/S.col/S.para`, `S.marcas`, `S.boceto`, `S.id`, `S.estado` abierta|cerrada).
- **Ficha**: `drawForm(ctx)` dibuja la IQ-MLV-064 en un canvas con coordenadas de referencia **827×1169** (A4 a 100 ppp); `photoBlock()` pone las fotos con sus marcas. El PDF se monta a mano (`buildPdf`) con la ficha como JPEG a 2,4×.
- **IA**:
  - Dentro de claude.ai: `claude.use('sample')` (Claude). `ask()` pide un JSON con antes, después, casillas, valoración, `marcasAntes` y `boceto` (coordenadas 0–1 sobre la foto). `apply()` lo aplica. `calc()` estima inversión y ahorro.
  - Fuera de claude.ai: si hay servidor configurado en Ajustes (`localStorage pm_openai`), `oaCall('/texto' | '/imagen')` va al Worker → OpenAI. `crearFotoIA()` crea la foto del después; `autoFoto()` la lanza sola al redactar.
  - **IA en el móvil (local, sin internet)**, solo fuera de claude.ai y con WebGPU (`hasGpu()`): se activa en Ajustes (`localStorage pm_local` = `{modelo: ligera|buena}`). Texto con WebLLM (`getLLM()`, modelos Qwen2.5 1.5B/3B, `q4f16_1` si hay `shader-f16`, si no `q4f32_1`), cargado desde jsDelivr; `locJson()` y `FORMATO_LOCAL` (sin fotos, ni marcas ni boceto, porque no ve las fotos). Si está activada, tiene prioridad sobre ChatGPT para el texto. Imagen experimental con Transformers.js + Janus-Pro-1B (`getJanus()`, botón `#btnImgLocal`): la inventa a partir del Después (no edita la foto). Nunca hay los dos modelos a la vez en memoria (`freeLLM()`/`freeJanus()`). Los modelos los guarda el navegador; el service worker no los toca ni los borra.
  - `refreshAI()` muestra u oculta botones según haya IA (el boceto solo con Claude o ChatGPT, que ven las fotos).
- **Foto del después**: en la tarjeta del paso 3, Hacer foto / Galería (`setDespues()`) y **fotomontaje** (hoja `#montaje`, objeto `M`): fotos o rótulos encima de la foto del antes, se mueven con el dedo y con dos dedos se escalan y giran. Se guarda como foto con `ia:'montaje'` (rótulo "Fotomontaje orientativo"); `ia:true` es "Imagen generada con IA · orientativa".
- **Guardar**: `store` = `makeClaudeStore()` (db privada `data/users/<id>` + fotos en `assets`) dentro de claude.ai, o `makeIdbStore()` (IndexedDB) fuera. Autoguardado con `saveSoon()`/`doSave()` (firma `snapshot()` para no guardar si no cambia). Lista en `renderList()`; abrir con `openRecord()`.
- **Dictado**: `claude.use('dictation')` (solo Chrome y escritorio dentro de claude.ai); botones `.mic[data-for=<id>]`.

### Reglas del entorno de claude.ai (si tocas algo que se use allí)
- No hay `fetch` a otros dominios, ni `window.print`, ni descargas directas: se usa `claude.use('downloads')`. Fuera de claude.ai, `window.claude` no existe y se usa `<a download>`.
- Lo que devuelva Claude o el almacenamiento se trata como texto (`textContent`), nunca como HTML.
- Si añades una capacidad nueva, hay que declararla desde claude.ai antes de publicar.

## Probar antes de subir

```bash
pip install playwright && python3 -m playwright install chromium   # una vez
python3 desarrollo/pruebas.py
```
Simula Claude y ChatGPT (no gasta nada). Si añades funciones, añade su comprobación en `pruebas.py`. Para cambios visuales, haz capturas a 390×844 (móvil) y 1280×900.

## Al terminar un cambio
1. `python3 desarrollo/pruebas.py` sin fallos.
2. Sube `VERSION` en `app/sw.js`.
3. Commit en español y push a `main`.
4. Recuérdale a Álvaro actualizar el artifact de claude.ai (ver arriba).

## Ideas pendientes que él ha visto (aún sin hacer)
1. Estados después de entregar: Entregada, Aprobada, Rechazada, Realizada.
2. Número (p. ej. PM-2026-001) y fecha de emisión automáticos al cerrar.
3. Duplicar una propuesta.
4. Firmar con el dedo en "Firma Emisor".
5. Compartir el PDF por WhatsApp o correo (solo fuera de claude.ai).
6. Buscar en "Mis propuestas".
8. Aviso de lo que falta antes de cerrar.
9. Aviso si el texto no cabe en la ficha.
10. Guía de bienvenida la primera vez.
11. PDF con texto real (más nítido) en vez de imagen.
13. Resumen en el inicio (n.º de propuestas, cerradas, aprobadas).
14. Icono en las propuestas sin foto.
15. Dos fotos del antes juntas en la ficha; girar y recortar fotos.
- App de Android (PWABuilder) o de tienda: lo está pensando. En una app de tienda no hay Claude de claude.ai; la IA iría por el Worker (ChatGPT, o añadir la API de Claude).
