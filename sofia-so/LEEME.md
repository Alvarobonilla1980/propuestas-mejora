# SOFÍA · Sistema Operativo Flexible de Inteligencia Artificial

Un sistema operativo que va en un **pendrive**, arranca en cualquier PC y se maneja **hablando**. La inteligencia artificial, el oído y la voz van dentro: funciona **sin internet** y nada de lo que se dice sale del ordenador. No toca el disco del PC.

## Lo que hace falta

- Un pendrive de **8 GB o más** (se borra entero al grabarlo). Mejor USB 3.
- Un PC de 64 bits con Intel o AMD. Con **4 GB de memoria** arranca; con 8 GB la IA va mejor. No sirve para móviles, tabletas ni Mac con chip de Apple.
- Micrófono y altavoces (los del portátil valen).

## Grabarlo y usarlo

1. Graba `sofia.img` en el pendrive con **balenaEtcher** o **Rufus** (en Rufus, si pregunta, modo «DD»).
2. Apaga el PC, pon el pendrive y enciéndelo pulsando **F12** (según la marca, F11, F9, F8 o Esc). Elige el pendrive.
3. Cuando salude, di: **«Sofía, ¿qué puedes hacer?»**

## Qué le puedes decir

| | Ejemplos (siempre empezando por «Sofía…») |
|---|---|
| Preguntas | «¿por qué el cielo es azul?», «cuéntame un cuento» |
| Notas | «apunta comprar pan», «léeme mis notas», «borra la nota dos» |
| Avisos | «avísame en diez minutos de sacar la pizza», «pon una alarma a las ocho» |
| Cuentas | «¿cuánto es el 21 por ciento de 800?» |
| Escribir | «empieza el dictado» … «fin del dictado»; «mis documentos» |
| Internet | «busca recetas de paella», «pon música de Estopa», «números» → «pulsa el cinco», «baja», «lee la página», «cierra internet» |
| Ordenador | «sube el volumen», «baja el brillo», «¿cuánta batería queda?», «conéctate al wifi», «apaga el ordenador» |
| Ella | «para», «repite», «habla más despacio», «deja de escuchar», «me llamo…» |

Después de contestar sigue escuchando unos segundos: no hace falta repetir su nombre. La contraseña del wifi es lo único que hay que escribir, y solo la primera vez. Borrar y apagar siempre piden un «sí».

## Cómo está hecho

| Archivo | Qué es |
|---|---|
| `sofia/ordenes.py` | Entiende las órdenes habladas (sin IA, al momento). |
| `sofia/cerebro.py` | La IA: contesta lo demás, o elige una orden (`ORDEN: …`). Solo hacen cosas las órdenes. |
| `sofia/voz.py` | Oído y voz. |
| `sofia/sofia.py`, `cara.html` | Programa principal y pantalla. |
| `sistema/` | Archivos que se copian encima del Linux (arranque, datos, permisos). |
| `descarga.sh`, `instala.sh`, `construye.sh` | En ese orden y como root, hacen la imagen `/root/so/sofia.img` (unos 15 minutos). |
| `pruebas/` | `prueba_ordenes.py` (frases habladas), `prueba_cerebro.py` (la IA), `conversa.py` (hablar con ella de verdad) y `vm.sh` (ordenador simulado). |

El pendrive lleva tres partes: arranque para PC antiguos, `SOFIA` (sistema y cerebro, solo lectura) y `SOFIA-DATOS` (notas, documentos y wifis; la primera vez crece hasta llenar el pendrive). Los datos **no van cifrados**: quien tenga el pendrive puede leerlos, también la contraseña del wifi.

### Piezas (todas libres)

Ubuntu 24.04 · llama.cpp (MIT, sacado de `llama-cpp-python` 0.3.38) · Gemma 4 E2B Q4_K_M (Apache 2.0, `unsloth/gemma-4-E2B-it-GGUF`) · sherpa-onnx 1.13.8 (Apache 2.0; la 2.x ya no trae la pronunciación) · oído NVIDIA FastConformer español (CC BY 4.0, `csukuangfj/sherpa-onnx-nemo-fast-conformer-ctc-es-1424-int8`) · voz Piper «sharvard», mujer (CC BY 3.0, `csukuangfj/vits-piper-es_ES-sharvard-medium`) · Silero VAD (MIT, `csukuangfj/vad`).
