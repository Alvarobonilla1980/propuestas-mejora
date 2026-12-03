# Conectar la app con ChatGPT

Con esto, la app instalada en el móvil (la de GitHub) puede:

- **Redactar** el Antes y el Después, marcar las casillas y estimar la inversión y el ahorro.
- **Crear la foto del después**: ChatGPT edita tu foto del antes según el texto del Después.

Hacen falta dos cosas: una **clave de OpenAI** y un **servidor intermedio gratuito en Cloudflare**. El servidor guarda tu clave, así no está en el móvil ni en la página. Es más cómodo hacerlo desde el ordenador. Se tarda unos 15 minutos.

> La API de OpenAI se paga aparte de ChatGPT Plus: se cobra por uso en tu cuenta de OpenAI.

---

## 1. Crear la clave de OpenAI

1. Entra en **https://platform.openai.com** con tu cuenta (o crea una).
2. Ve a **Settings → Billing** y añade saldo (por ejemplo, 5–10 €).
3. Ve a **API keys → Create new secret key**. Ponle de nombre `propuestas-mejora` y **copia la clave** (empieza por `sk-`). Solo se ve una vez.
4. Para crear fotos, OpenAI puede pedir que **verifiques la organización** (Settings → Organization → Verify). Si al crear la foto sale un error de verificación, haz este paso.

## 2. Crear el servidor en Cloudflare (gratis)

1. Crea una cuenta en **https://dash.cloudflare.com/sign-up**.
2. En el menú, entra en **Workers & Pages → Create → Create Worker** (empieza con "Hello World").
3. Ponle de nombre `propuestas-chatgpt` y pulsa **Deploy**.
4. Pulsa **Edit code**, borra todo lo que hay y pega el contenido de [`worker/openai-proxy.js`](worker/openai-proxy.js). Pulsa **Deploy**.
5. Vuelve al worker y entra en **Settings → Variables and Secrets → Add**. Añade estas tres:

   | Nombre | Tipo | Valor |
   |---|---|---|
   | `OPENAI_API_KEY` | Secret | tu clave `sk-…` del paso 1 |
   | `APP_TOKEN` | Secret | una contraseña que inventes, por ejemplo `flejado-turnoA-2026` |
   | `ALLOWED_ORIGIN` | Text | `https://alvarobonilla1980.github.io` |

   Pulsa **Deploy** o **Save** para que se apliquen.
6. Copia la **dirección del worker**, que aparece arriba y es del estilo `https://propuestas-chatgpt.tu-usuario.workers.dev`.

## 3. Conectar la app

1. Abre la app: **https://alvarobonilla1980.github.io/propuestas-mejora/**
2. Pulsa la **rueda de Ajustes** (arriba).
3. Pega la **dirección del worker** y la **contraseña** de `APP_TOKEN`.
4. Pulsa **Guardar y probar**. Debe salir "Conectado".

A partir de ahí:

- En el paso 2, el botón pasa a ser **"Redactar con ChatGPT"**.
- Al redactar, la app **crea sola la foto del después** y la enseña en grande en el paso 3, en "Imagen del Después". Sale rotulada como *Imagen generada con IA · orientativa*. Si no te convence, pulsa "Crear foto del después con ChatGPT" para hacer otra. Si pides cambios y cambia el texto del Después, la foto se vuelve a crear. Esto se puede desactivar en Ajustes.

## Si algo falla

| Mensaje | Qué hacer |
|---|---|
| "La clave de la app no coincide" | La contraseña de Ajustes tiene que ser igual que `APP_TOKEN` en Cloudflare. |
| "Esta app no tiene permiso" | Revisa `ALLOWED_ORIGIN`: `https://alvarobonilla1980.github.io`, sin barra al final. |
| "No se puede conectar con el servidor" | Revisa la dirección del worker en Ajustes (empieza por `https://`). |
| Error de saldo, cuota o verificación | Revisa Billing y la verificación de la organización en platform.openai.com. |
| Error de modelo | En Cloudflare, añade `TEXT_MODEL` o `IMAGE_MODEL` con otro modelo de tu cuenta. |

## Opcional

Variables extra en Cloudflare:

- `TEXT_MODEL`: modelo de texto (por defecto `gpt-5.6-luna`).
- `IMAGE_MODEL`: modelo de imagen (por defecto `gpt-image-2.6-sunburst`).
- `IMAGE_QUALITY`: `low`, `medium` o `high` (por defecto `medium`; `high` da más calidad y cuesta más).

Para que **tus compañeros** también lo usen, dales la dirección del worker y la contraseña: no verán tu clave de OpenAI, pero lo que usen se cobrará en tu cuenta. Puedes cambiar `APP_TOKEN` cuando quieras para cortar el acceso.
