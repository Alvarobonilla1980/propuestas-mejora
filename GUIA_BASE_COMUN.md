# Base de datos común de «Evaluación de competencia»

Con esto, las evaluaciones cerradas de todos los jefes de equipo se juntan en un solo sitio, y cada uno entra con su usuario y su contraseña. Se tarda unos 10 minutos y es más cómodo desde el ordenador. El plan gratis de Cloudflare basta para empezar.

> **Antes de meter datos de compañeros de verdad**, pide el visto bueno de la empresa (tu encargado, Recursos Humanos o quien lleve la protección de datos). Son nombres, firmas y notas de trabajadores. Lo ideal es que la cuenta de Cloudflare sea de la empresa. Mientras tanto, pruébalo con nombres inventados. Al final tienes lo que te van a preguntar.

## 1. Crear la base de datos

1. Entra en **https://dash.cloudflare.com** con la cuenta `alvarobonilla1980` (la de los certificados).
2. Menú: **Storage & Databases → D1 SQL Database → Create Database**.
3. Nombre: `competencias`.
4. En **Data location** elige **Specify jurisdiction** y luego **EU** (Unión Europea). **Hazlo ahora: después no se puede cambiar.**
5. Pulsa **Create**. No hay que crear nada dentro.

## 2. Crear el servidor

1. Menú: **Workers & Pages → Create → Create Worker** (empieza con «Hello World»).
2. Nombre: `competencias` (tal cual, que la app lo busca con ese nombre). Pulsa **Deploy**.
3. Pulsa **Edit code**, borra todo y pega lo que hay en [este archivo](https://raw.githubusercontent.com/Alvarobonilla1980/propuestas-mejora/main/worker/competencias.js). Pulsa **Deploy**.

## 3. Unirlos y poner el código de alta

En el worker `competencias`:

1. **Bindings → Add → D1 database**. Nombre (*Variable name*): `DB`. Base de datos: `competencias`. Guarda.
2. **Settings → Variables and Secrets → Add**. Tipo: **Secret**. Nombre: `CLAVE_ALTA`. Valor: un código inventado por ti, de 12 letras o más. Apúntalo: se usa una sola vez. Pulsa **Deploy**.

**Comprobación:** abre https://competencias.alvarobonilla1980.workers.dev . Tiene que salir:

```
{"app":"competencias","baseDeDatos":true,"claveAlta":true}
```

Si `baseDeDatos` sale `false`, repasa el punto 1. Si `claveAlta` sale `false`, el punto 2.

## 4. Crear tu usuario de administrador

1. En la app: **Ajustes (⚙︎) → Entrar con mi usuario**.
2. Escribe el usuario y la contraseña que quieras.
3. Abre **«Soy el administrador y es la primera vez»**, rellena lo que falta y pulsa **Crear administrador**.

## 5. Dar de alta a los demás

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
- **¿Dónde?** En Cloudflare, en una base de datos limitada a la Unión Europea (si la creaste con «EU»).
- **¿Quién los ve?** Solo quien tiene usuario, y solo los de su centro. También quien tenga acceso a la cuenta de Cloudflare.
- **¿Queda constancia?** Sí, en **Ajustes → Actividad**: quién entra, guarda, cambia o elimina. No apunta quién mira cada evaluación.
- **¿Se pueden borrar?** Sí. Cloudflare conserva además unos días de copias automáticas (7 en el plan gratis).
- **¿Y las contraseñas?** No se guardan ni salen del móvil; el servidor solo tiene una huella. Tras varios fallos seguidos hay que esperar 15 minutos.
- **Lo que tiene que decidir la empresa:** quién es el responsable de los datos, cuánto tiempo se guardan, cómo se informa a los trabajadores y el contrato de tratamiento de datos con Cloudflare.
