# Servidor de certificados (Prueba tu iPhone)

Con esto, cada certificado en PDF que hagas en la página **Prueba tu iPhone** se guarda en un servidor, con un **código** (por ejemplo `K7P2-QX9M`) y la **fecha y hora reales**. Quien escanee el QR o escriba el código en la página verá:

- **✅ Certificado auténtico**, con los datos que se guardaron ese día. Si alguien ha cambiado el PDF, no coincidirán.
- **❌ Certificado no encontrado**, si el código es inventado: el certificado es falso.

Es **gratis** (Cloudflare, el mismo sitio que el servidor de ChatGPT). Se tarda unos 10 minutos y es más cómodo desde el ordenador.

---

## 1. Crear el almacén de datos

1. Entra en **https://dash.cloudflare.com** (si no tienes cuenta, créala en https://dash.cloudflare.com/sign-up).
2. En el menú de la izquierda: **Storage & Databases → Workers KV** (a veces solo pone **KV**).
3. Pulsa **Create** (o *Create namespace*), ponle de nombre `certificados` y pulsa **Add** / **Create**.

## 2. Crear el servidor

1. En el menú: **Workers & Pages → Create → Create Worker** (empieza con "Hello World").
2. Ponle de nombre `certificados-iphone` y pulsa **Deploy**.
3. Pulsa **Edit code**, borra todo y pega el contenido de [`worker/certificados.js`](worker/certificados.js). Pulsa **Deploy**.
4. Vuelve al worker y entra en **Settings → Bindings → Add → KV namespace**:

   | Variable name | KV namespace |
   |---|---|
   | `CERTS` | `certificados` |

   Pulsa **Deploy** o **Save**.
5. Copia la **dirección del worker**. Aparece arriba y es del estilo `https://certificados-iphone.tu-usuario.workers.dev`.
6. Ábrela en el navegador. Debe salir `{"ok":true,"servicio":"certificados"}`. Si sale *Falta el enlace KV "CERTS"*, repasa el paso 4.

## 3. Probarlo en tu móvil

Abre en Safari esta dirección, poniendo al final **la dirección de tu worker**:

```
https://alvarobonilla1980.github.io/propuestas-mejora/iphone/?servidor=https://certificados-iphone.tu-usuario.workers.dev
```

Esto activa el servidor **solo en tu móvil** (saldrá el aviso "Servidor de pruebas"). Haz un certificado: debe poner **"✅ Registrado en el servidor"**. Escanea el QR con otro móvil, o escribe el código en la portada, y comprueba que sale "Certificado auténtico".

Para quitarlo: abre la página con `?servidor=` al final, sin nada detrás.

## 4. Activarlo para todo el mundo

Cuando funcione, **pásale a Claude la dirección del worker** y dile: *"Pon este servidor de certificados en la página del iPhone"*. Claude la escribe en `SERVIDOR_CERT`, dentro de `iphone/index.html`. A partir de ahí todos los certificados se registran, y cualquiera puede comprobarlos desde cualquier móvil.

## Cuánto aguanta gratis

- El plan gratis de Cloudflare permite **1000 escrituras al día**. Cada certificado gasta 2, así que salen unos **500 certificados al día**, y **100 000 comprobaciones al día**.
- Para que nadie lo llene, cada conexión puede hacer **20 certificados por hora** (se cambia con la variable de texto `MAX_POR_HORA` en *Settings → Variables and Secrets*).
- Si algún día se queda corto, el plan de pago de Workers cuesta unos 5 $ al mes.

## Lo que garantiza y lo que no

- ✅ Que el certificado **existe**, **cuándo se hizo** y que sus datos **no se han cambiado** desde entonces.
- ❌ Que las pruebas se hicieran bien: las marca la persona que revisa. Por eso el certificado dice que no es una garantía.

## Datos que se guardan

Modelo, últimas 4 cifras del IMEI, nombre de quien revisa (si se pone), resultado de cada prueba, notas de lo que falla y datos de la batería. **No** se guarda el archivo de análisis del iPhone ni ningún otro dato del móvil. Quien hace el certificado puede borrarlo con el botón **"🗑️ Borrar del servidor"** (solo desde el móvil en el que lo hizo).

## Si algo falla

| Mensaje | Qué hacer |
|---|---|
| "Falta el enlace KV CERTS" | Paso 2.4: el nombre tiene que ser exactamente `CERTS`. |
| "Origen no permitido" | La página no está en `https://alvarobonilla1980.github.io`. Si la mueves a otro sitio, añade la variable de texto `ALLOWED_ORIGIN` con la nueva dirección. |
| "No contesta" | Revisa la dirección del worker: tiene que empezar por `https://` y no llevar `/` al final. |
| "Demasiados certificados seguidos" | Espera una hora, o sube `MAX_POR_HORA`. |
