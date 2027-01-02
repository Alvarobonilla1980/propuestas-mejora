# SOFIA para la tele (Android TV / Google TV)

App que se maneja con el micrófono del mando. No es un sistema operativo: va encima de Android TV. Sin IA todavía y sin permiso de internet
(lo que se dice lo entiende el servicio de voz de la tele, normalmente el de Google).

- `app/`: la cara y lo que entiende. `logica.js` es la versión de `../sofia/ordenes.py`: cuentas, duraciones y horas tienen que dar lo mismo.
- `src/`: lo que solo puede hacer Android (escuchar, hablar, abrir apps, volumen, teclas del mando).
- `construye.sh` → `descargas/sofia-tv.apk`. La llave de firma la tiene Álvaro (`llave-sofia-tv.zip`), **nunca en el repositorio**. Sube `versionCode` en cada versión.
- Pruebas: `python3 pruebas/prueba.py [capturas]` y `pruebas/android/prueba.sh` (Android 14 simulado).

**Micrófono**, lo más dudoso: hay tres formas (`Principal.escucha(1|2|3)`) y la app pasa sola de una a otra y recuerda la que funciona.
El botón «Prueba» enseña el modelo, los servicios de voz y el resultado de cada forma, para verlo en una foto. Códigos: 1-9 los de Android,
50 no existe, 51 sin permiso, 52 no arranca, 53 ventana cerrada sin hablar.

La tele de Álvaro es una Inves con Android TV 14.
