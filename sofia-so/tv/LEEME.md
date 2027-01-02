# SOFIA para la tele (Android TV / Google TV)

App que se maneja con el micrófono del mando. No es un sistema operativo: va encima de Android TV. Lo que se dice lo entiende el
servicio de voz de la tele, normalmente el de Google.

- `app/`: la cara y lo que entiende. `logica.js` es la versión de `../sofia/ordenes.py`: cuentas, duraciones y horas tienen que dar lo mismo.
- `app/internet.js`: el tiempo (Open-Meteo) y Wikipedia, gratis y sin clave; lo que se pregunta se envía a esos dos servicios (lista cerrada en `index.html`).
  La ciudad se guarda solo en la tele. Lo que no reconoce pero es una pregunta («¿cuál es…?») lo busca en Wikipedia avisando de que no está segura.
- **IA** (`preguntaIA()` en `app/internet.js`, `ia()` en `app/sofia.js`): contesta lo que SOFIA no entiende y las dudas («¿por qué…?»); «¿quién es…?» sigue yendo a Wikipedia.
  Va por `worker/sofia-ia.js`, en el Cloudflare de Álvaro, con Gemma 4 26B y el cupo gratis (10.000 puntos al día; el servidor para en 8.000 y gasta unos 5 por pregunta; máximo 300 al día y 10 por minuto por casa).
  Solo se envían la pregunta y las tres anteriores; el servidor no las guarda. Sin clave en la app: la dirección es pública y quien la use puede gastar el cupo del día, pero no dinero mientras no se pase de lo gratis.
  Si falla, Wikipedia o YouTube. «Quita la IA» / «Pon la IA». Publicar: `python3 desarrollo/publicar_servidor_sofia.py`. Prueba: `node desarrollo/prueba_servidor_sofia.mjs`.
- **Saltos y Parejas, del Juego Sofía** (`juego/`, `Juego.java`; «abre el Juego Sofía» o botón Jugar, que dan a elegir; «abre Parejas» o «abre Saltos» entran directos; para añadir otro juego, `DE_TELE` en `tele.js`): `juego/prepara.py` copia de `pintar/` lo justo al hacer el APK (con solo las frases de voz que usa) y `juego/tele.js`, encima, pone el mando.
  `pintar/` no se toca. Si cambian allí, hay que volver a hacer el APK. Sin internet. El premio no lleva al árbol, que es de arrastrar con el dedo.
- `src/`: lo que solo puede hacer Android (escuchar, hablar, abrir apps, volumen, teclas del mando).
- `construye.sh` → `descargas/sofia-tv.apk`. La llave de firma la tiene Álvaro (`llave-sofia-tv.zip`), **nunca en el repositorio**. Sube `versionCode` en cada versión.
- Pruebas: `python3 pruebas/prueba.py [capturas]`, `python3 pruebas/prueba_juego.py [capturas]` y `pruebas/android/prueba.sh` (Android 14 simulado).

**Micrófono**, lo más dudoso: hay tres formas (`Principal.escucha(1|2|3)`) y la app pasa sola de una a otra y recuerda la que funciona.
El botón «Prueba» enseña el modelo, los servicios de voz y el resultado de cada forma, para verlo en una foto. Códigos: 1-9 los de Android,
50 no existe, 51 sin permiso, 52 no arranca, 53 ventana cerrada sin hablar.

La tele de Álvaro es una Inves con Android TV 14. 1,4 GB de memoria (no cabe una IA dentro), 32 bits, sin micrófono propio.
La versión 0.1 funciona en ella con OK y hablándole al mando (confirmado por Álvaro el 2/1/2027). Antes, en la pantalla de prueba,
las tres formas fallaron (códigos 7, 7 y 53) y no se sabe por qué; tampoco cuál de las tres es la que usa ahora.
