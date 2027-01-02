# SOFIA para la tele (Android TV / Google TV)

App que se maneja con el micrófono del mando. No es un sistema operativo: va encima de Android TV. Sin IA todavía. Lo que se dice lo entiende el
servicio de voz de la tele, normalmente el de Google.

- `app/`: la cara y lo que entiende. `logica.js` es la versión de `../sofia/ordenes.py`: cuentas, duraciones y horas tienen que dar lo mismo.
- `app/internet.js`: el tiempo (Open-Meteo) y Wikipedia, gratis y sin clave; lo que se pregunta se envía a esos dos servicios y a nadie más (lista cerrada en `index.html`).
  La ciudad se guarda solo en la tele. Lo que no reconoce pero es una pregunta («¿cuál es…?») lo busca en Wikipedia avisando de que no está segura.
- `src/`: lo que solo puede hacer Android (escuchar, hablar, abrir apps, volumen, teclas del mando).
- `construye.sh` → `descargas/sofia-tv.apk`. La llave de firma la tiene Álvaro (`llave-sofia-tv.zip`), **nunca en el repositorio**. Sube `versionCode` en cada versión.
- Pruebas: `python3 pruebas/prueba.py [capturas]` y `pruebas/android/prueba.sh` (Android 14 simulado).

**Micrófono**, lo más dudoso: hay tres formas (`Principal.escucha(1|2|3)`) y la app pasa sola de una a otra y recuerda la que funciona.
El botón «Prueba» enseña el modelo, los servicios de voz y el resultado de cada forma, para verlo en una foto. Códigos: 1-9 los de Android,
50 no existe, 51 sin permiso, 52 no arranca, 53 ventana cerrada sin hablar.

La tele de Álvaro es una Inves con Android TV 14. 1,4 GB de memoria (no cabe una IA dentro), 32 bits, sin micrófono propio.
La versión 0.1 funciona en ella con OK y hablándole al mando (confirmado por Álvaro el 2/1/2027). Antes, en la pantalla de prueba,
las tres formas fallaron (códigos 7, 7 y 53) y no se sabe por qué; tampoco cuál de las tres es la que usa ahora.
