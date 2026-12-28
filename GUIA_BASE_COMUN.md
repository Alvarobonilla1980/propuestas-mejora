# Base de datos común de «Evaluación de competencia»

Con esto, las evaluaciones cerradas de todos los jefes de equipo se juntan en un solo sitio, y cada uno entra con su usuario y su contraseña. El plan gratis de Cloudflare basta para empezar.

> **Antes de meter datos de compañeros de verdad**, pide el visto bueno de la empresa (tu encargado, Recursos Humanos o quien lleve la protección de datos). Son nombres, firmas y notas de trabajadores. Lo ideal es que la cuenta de Cloudflare sea de la empresa. Mientras tanto, pruébalo con nombres inventados. Al final tienes lo que te van a preguntar.

## 1. El servidor

Ya está publicado en la cuenta de Cloudflare de Álvaro (`cumple-sofia.workers.dev`, la que está conectada a Claude), con los datos limitados a la Unión Europea. Para cambiarlo, pídeselo a Claude: usa `desarrollo/publicar_servidor_competencias.py`.

**Comprobación:** https://competencias.cumple-sofia.workers.dev tiene que responder `{"app":"competencias","baseDeDatos":true,"claveAlta":true}`.

## 2. Crear tu usuario de administrador

1. En la app: **Ajustes (⚙︎) → Entrar con mi usuario**.
2. Escribe el usuario y la contraseña que quieras.
3. Abre **«Soy el administrador y es la primera vez»**, rellena lo que falta y pulsa **Crear administrador**.

## 3. Dar de alta a los demás

1. **Ajustes → Usuarios → Usuario nuevo**.
2. Pon nombre, usuario, tipo y centro, y pulsa **Crear usuario**.
3. Sale una contraseña provisional: envíasela a esa persona. Al entrar tendrá que cambiarla.

| Tipo | Qué puede hacer |
|---|---|
| Jefe de equipo | Ve las evaluaciones de su centro. Solo cambia o elimina las suyas. |
| Responsable | Ve, firma, cambia y elimina las de su centro. |
| Administrador | Ve y cambia todas, y lleva los usuarios. |

Escribe el centro igual para todos los de un mismo sitio (da igual mayúsculas y tildes).

## Cómo funciona

- Las evaluaciones **sin terminar** se quedan en el móvil. Al **cerrarlas**, suben solas.
- Sin cobertura se puede seguir: se envían al volver.
- Si dos personas cambian la misma a la vez, queda la última.
- Al eliminar una, se elimina para todos.
- Si alguien deja el puesto: **Usuarios → su nombre → Desactivar usuario**. Deja de entrar, y la próxima vez que su móvil se conecte se quitan de él las evaluaciones ya enviadas.
- Si alguien olvida la contraseña: **Usuarios → su nombre → Dar contraseña nueva**.
- Ten **dos administradores**: si solo hay uno y olvida la contraseña, no hay forma de recuperarla desde la app.

## Lo que te preguntará la empresa

- **¿Qué datos se guardan?** Nombre, número de empleado, puesto, turno, resultado, observaciones y firmas dibujadas.
- **¿Dónde?** En Cloudflare, con los datos guardados solo en la Unión Europea.
- **¿Quién los ve?** Solo quien tiene usuario, y solo los de su centro. También quien tenga acceso a la cuenta de Cloudflare.
- **¿Queda constancia?** Sí, en **Ajustes → Actividad**: quién entra, guarda, cambia o elimina. No apunta quién mira cada evaluación.
- **¿Se pueden borrar?** Sí. Cloudflare conserva además unas copias automáticas durante un máximo de 30 días.
- **¿Y las contraseñas?** No se guardan ni salen del móvil; el servidor solo tiene una huella. Tras varios fallos seguidos hay que esperar 15 minutos.
- **Lo que tiene que decidir la empresa:** quién es el responsable de los datos, cuánto tiempo se guardan, cómo se informa a los trabajadores y el contrato de tratamiento de datos con Cloudflare.

## Si la empresa quiere tenerlo en su propia cuenta de Cloudflare

1. **Storage & Databases → D1 SQL Database → Create Database**, nombre `competencias`. En **Data location**: **Specify jurisdiction → EU** (después no se puede cambiar).
2. **Workers & Pages → Create Worker**, nombre `competencias`. **Edit code**, borra todo, pega [este archivo](https://raw.githubusercontent.com/Alvarobonilla1980/propuestas-mejora/main/worker/competencias.js) y **Deploy**.
3. En el worker, **Bindings → Add → D1 database**: nombre `DB`, base de datos `competencias`.
4. **Settings → Variables and Secrets → Add**: tipo **Secret**, nombre `CLAVE_ALTA`, un código de 12 letras o más.
5. Dile a Claude la dirección nueva para ponerla en la app (`SERVIDOR`).
