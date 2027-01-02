# SOFÍA para la tele (Android TV / Google TV)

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
- **SOFIA es la protagonista**: en el centro y en grande, con cara (`#cara`). Abre más los ojos al escuchar, mira hacia arriba con bolitas dando vueltas al pensar y mueve la boca al hablar; todo es CSS según la clase de `#bola`. Lo que dice sale debajo a trozos y se enciende palabra a palabra (`subtitula()`, `ilumina()`): Android avisa de por qué letra va la voz (`va`) y, si la voz no avisa, se calcula. Si hay una tarjeta grande, SOFIA se desliza a la izquierda (`verPanel()`).
- **Presentación al abrir** (`app/intro.js`, 5 segundos): aparece dormida, abre los ojos, salen las letras del logo y saluda. Cualquier botón la quita. El icono y el cartel salen de `../marca` (`marca.py fotos` y `dibuja.py`).
- **Siri** (Opciones, Siri; de fábrica, quitado): un atajo del iPhone manda el texto por el wifi, sin internet, a `Recados.java` (puerto 8127, con clave en la dirección, solo red local), que vive en el proceso de `Vigia.java`. El QR abre `iphone/pagina.html`, con los pasos y una prueba. Con otra app delante, volumen y pausa se hacen sin quitarla (`alVuelo()`); lo demás pone a SOFÍA delante, y para eso hace falta «Mostrar sobre otras apps». Llega a la página como `{recado}`.
- **Salvapantallas** (lo pidió Álvaro): con SOFÍA delante no sale (`despierta()`, `FLAG_KEEP_SCREEN_ON`, también en los juegos). «Pon el salvapantallas» lo devuelve (`salva`).
- **Panel de inicio** (`app/panel.js`): a los lados de SOFIA. Un cielo dibujado según la hora, la salida y puesta del sol, la fase de la luna y el tiempo de verdad (nubes, lluvia, nieve, tormenta), con un pueblo que enciende las luces de noche; y tarjetas de horas, días, sol, viento y una que va cambiando (fiestas, luna, notas, efemérides).
  Se quita cuando sale una tarjeta y vuelve solo a los 30 segundos (`aPanel()`, `E.vuelta`). «¿Qué tal el día?» lo resume en voz alta. La previsión se pide cada media hora a Open-Meteo y las efemérides una vez al día a Wikipedia, filtradas con `BONITO` y `FEO` porque puede haber niños. El cielo se repinta cada cinco minutos; el movimiento es CSS.
- **Voz de Marta** (`Nina.java`, `worker/sofia-ia.js` ruta `/voz`): la que eligió Álvaro. Va por internet con Speko (Azure, es-ES), de pago con saldo; se pide más despacio y la app le sube el tono (`AGUDA`). Lo que se va a decir en voz alta sale de la tele hacia Cloudflare, Speko y Azure. Cada frase se guarda en la tele y no se vuelve a pagar. Tope: 8.000 letras al día en total. La clave de Speko es el secreto `SPEKO` del Worker, nunca en el repositorio. Sin internet, saldo o clave, habla la de reserva:
- **Voz de niña de reserva** (`Nina.java`): habla dentro de la tele, sin internet, con una voz hecha para ella (`desarrollo/voz_sofia_tv/`) y el motor sherpa-onnx (`src/com/k2fsa/…` son las piezas mínimas en Java: la biblioteca busca los campos por su nombre). La voz (34 MB) no va en el APK: se baja una vez de `descargas/voz-sofia-N.zip` y se comprueba con `HUELLA`. Para cambiarla, sube `NUM` y el nombre del archivo.
  Fabrica frase a frase, avisa de por qué letra va y guarda lo corto ya dicho. Habla la voz de la tele mientras se baja, si la tele va lenta (`lento`: segundos que tarda en hacer uno de voz; sale en «Probar micro»), si el motor se cae dos veces al cargar o si se pide «pon la voz de la tele».
- **Disfraces** (`app/disfraz.js`): `trajeDe()` elige por el día, la hora y el tiempo; «disfrázate de pirata» vale hasta el día siguiente.
- **Abrirse al encender la tele** (`Vigia.java`, Opciones o «ábrete al encender la tele»; de fábrica, quitado): un servicio pequeño en su propio proceso ve encenderse la pantalla (`SCREEN_ON`) o arrancar la tele (`BOOT_COMPLETED`) y abre SOFIA.
  Necesita el permiso «Mostrar sobre otras apps», que se da en los ajustes de la tele. No sustituye a la pantalla de inicio de Google: el botón Inicio sigue yendo a la suya. **Sin probar en la tele real.**
- **Entender mejor**: el micrófono manda hasta 5 versiones de la frase y `mejor()` (`logica.js`) elige otra solo si la primera no cuadra; `imperativo()` junta «me abres», «abrir», «ábreme»; `suena()` compara apps por cómo suenan; `soloApp()` abre con solo decir el nombre.
  Lo que aun así no entiende va a la IA, que puede contestar o devolver una orden (`ORDEN: …` en el worker, campo `o`); la app solo acepta las de `DE_IA`, y ninguna borra nada. Una frase nueva que falle, a `F` en `pruebas/prueba.py`.
- **Fluidez**: la bola son capas quietas que mueve el CSS; `dibuja()` solo se llama al cambiar de color (lo vigila una prueba). Los botones no se rehacen al mover el foco. El micrófono se guarda entre frases y los nombres de las apps se leen una vez, aparte. Las apps se abren antes de hablar.
- `src/`: lo que solo puede hacer Android (escuchar, hablar, abrir apps, volumen, teclas del mando).
- `construye.sh` → `descargas/sofia-tv.apk`. La llave de firma la tiene Álvaro (`llave-sofia-tv.zip`), **nunca en el repositorio**. Sube `versionCode` en cada versión.
- Pruebas: `python3 pruebas/prueba.py [capturas]`, `python3 pruebas/prueba_juego.py [capturas]` y `pruebas/android/prueba.sh` (Android 14 simulado).

**Micrófono**, lo más dudoso: hay tres formas (`Principal.escucha(1|2|3)`) y la app pasa sola de una a otra y recuerda la que funciona.
«Opciones → Probar micro» enseña el modelo, los servicios de voz y el resultado de cada forma, para verlo en una foto. Códigos: 1-9 los de Android,
50 no existe, 51 sin permiso, 52 no arranca, 53 ventana cerrada sin hablar.

La tele de Álvaro es una Inves con Android TV 14. 1,4 GB de memoria (no cabe una IA dentro), 32 bits, sin micrófono propio.
La versión 0.1 funciona en ella con OK y hablándole al mando (confirmado por Álvaro el 2/1/2027). Antes, en la pantalla de prueba,
las tres formas fallaron (códigos 7, 7 y 53) y no se sabe por qué; tampoco cuál de las tres es la que usa ahora.
