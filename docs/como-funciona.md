# Cómo está conectada la red social UTAP

Este documento explica cómo se conectan las piezas del proyecto: el front, el servidor, los módulos de los grupos y la base de datos. También explica cómo se trabaja con las ramas y cómo se publica.

## La idea en una frase

**Un solo programa de Node.js, en un solo puerto (3000), entrega las páginas del front y responde la API de los cinco módulos. Los datos se guardan en un archivo de base de datos, `datos/utap.db`.**

```mermaid
flowchart LR
  N["Navegador<br>Campus UTAP"] -- "1. pide la página" --> S
  N -- "2. fetch /api/..." --> S
  subgraph S["Servidor Node.js · puerto 3000"]
    A["app.js"] --> M1["carreras"]
    A --> M2["chat"]
    A --> M3["empleos"]
    A --> M4["publicaciones"]
    A --> M5["login / auth"]
  end
  M1 & M2 & M3 & M4 & M5 -- "db.execute(SQL)" --> D[("datos/utap.db<br>SQLite")]
```

Como el front y la API salen del mismo servidor, el navegador pide los datos con rutas cortas (`/api/empleos`) y no hace falta configurar nada más.

## Las piezas, una por una

| Archivo | Qué hace |
| --- | --- |
| `src/server.js` | Arranca todo: crea el servidor HTTP, le conecta socket.io (el tiempo real del chat) y le entrega la aplicación Express. |
| `src/config.js` | Lee el `.env`: el puerto y la dirección de la base de datos. Sin `.env` usa los valores por defecto. |
| `src/db.js` | Abre **una sola conexión** a la base de datos para todo el proyecto. |
| `src/app.js` | Arma la aplicación Express: los middlewares comunes, el front y una línea por módulo. Al final, el 404 y el manejador de errores. |
| `src/modulos/*` | El código de cada grupo: su router, su lógica y sus datos. |
| `src/compartido/` | Lo que usan todos: `ErrorHttp` y el manejador de errores. |
| `public/` | El front "Campus UTAP": páginas HTML, un CSS y un JavaScript por página. |

## Recorrido de una petición

Así se ve la página de empleos, paso a paso:

1. La persona abre `http://localhost:3000/empleos.html`.
2. En `app.js`, `express.static('public')` encuentra el archivo `public/empleos.html` y lo envía.
3. El navegador lee el HTML y pide lo que este enlaza: `css/campus.css`, `js/campus.js` y `js/empleos.js`. También los entrega `express.static`.
4. `campus.js` dibuja la barra de navegación. `empleos.js` llama a `pedir('/api/empleos')`, que por dentro es un `fetch`.
5. La petición llega al servidor y pasa por los middlewares de `app.js` en orden:
   - `morgan` la escribe en la terminal;
   - `cors` y `express.json` la preparan;
   - `express.static` no encuentra un archivo con ese nombre y la deja seguir;
   - `app.use('/api/empleos', ...)` la manda al router del grupo 3.
6. El router del grupo 3 busca las ofertas (hoy en memoria; con el taller, en la base de datos) y responde con `res.json(...)`.
7. En el navegador, `pedir()` devuelve `{ ok, status, datos }`. `empleos.js` arma una tarjeta por oferta y la pone en la página. Antes pasa cada texto por `escapar()`, para que nadie pueda meter HTML.

Si la ruta no existe, ningún módulo responde y llega hasta `rutaNoEncontrada`, que responde **404**. El front lo interpreta así: "esa parte todavía no está hecha", y muestra **Pendiente** con el nombre del grupo que la construye. Cuando el grupo termina su ruta, la sección se llena sola, sin cambiar el front.

## La base de datos

- **Qué es:** SQLite. Toda la base es un archivo, `datos/utap.db`. No hay que instalar un servidor de base de datos ni crear usuarios.
- **Cómo se conecta:** `config.js` lee `DB_URL` (por defecto `file:datos/utap.db`). `db.js` crea el cliente con `createClient(config.db)` de la librería `@libsql/client`.
- **Cómo la usa un módulo:**
  - los módulos con `require` la importan: `const db = require('../../db')`;
  - el chat la recibe por parámetro desde `app.js`: `createChat({ io, db })`.
- **Cómo se le pregunta:** `await db.execute({ sql: 'SELECT ... WHERE id = ?', args: [id] })` devuelve `{ rows }`: un arreglo de objetos, listo para `res.json`.
- **Cuándo se crean las tablas:** cada módulo ejecuta `CREATE TABLE IF NOT EXISTS ...` al arrancar. La primera vez crea la tabla y las siguientes no hace nada.
- **Cómo verla:** `npm run sql -- "SELECT * FROM careers"`.
- **En la nube:** la misma base existe en Turso. Se cambia `DB_URL` y `DB_TOKEN` en `.env` y el código queda igual.

El archivo `.db` no se sube a GitHub: cada persona tiene su propia base con sus datos de prueba.

## El chat y el tiempo real

socket.io usa el **mismo servidor HTTP** que Express. Por eso `server.js` crea primero el servidor y después la app. El chat usa su propio canal (`io.of('/chat')`) para no mezclarse con otros módulos.

El chat está escrito con `import`/`export` y el resto del proyecto con `require`. Para que convivan, la carpeta del chat tiene su propio `package.json` con `"type": "module"`, y `app.js` lo carga con `await import(...)`.

## La sesión del usuario

Cuando alguien entra al chat (y, cuando el grupo 5 termine, al iniciar sesión), su usuario se guarda en el navegador con `sessionStorage.setItem('utap-chat-user', ...)`. La barra del Campus lo lee con `usuarioActual()` y muestra el nombre. Si no hay sesión, muestra "Ingresar".

## Quién toca qué

| Parte | Quién |
| --- | --- |
| `src/modulos/<su-módulo>/` | Cada grupo, solo el suyo |
| `public/<su-módulo>.html` y `public/js/<su-módulo>.js` | Cada grupo, su página del front |
| `src/app.js`, `src/compartido/`, `public/css/`, `public/js/campus.js` | El docente (o un grupo, en su pull request, si necesita montar algo) |

## Ramas: nadie sube directo a `main`

`main` está protegida en GitHub: no acepta cambios directos, solo **pull requests**.

| Rama | Quién trabaja ahí |
| --- | --- |
| `grupo1-carreras` … `grupo5-auth` | Cada grupo |
| `docente` | El docente: material de clase y cambios compartidos |

El ciclo es el mismo para todos:

1. Trabajar en su rama y hacer `git push`.
2. En GitHub, abrir un pull request de su rama hacia `main`.
3. El docente lo revisa y lo integra.
4. Todos traen lo nuevo: `git checkout <su-rama>` y `git pull origin main`.

## ¿Se puede publicar en GitHub?

| Opción | ¿Sirve? | Por qué |
| --- | --- | --- |
| **GitHub Pages** | No | Solo publica archivos estáticos (HTML, CSS, JS). Este proyecto necesita un servidor Node.js corriendo: la API, el chat en tiempo real y la base de datos. Las páginas cargarían, pero todo diría "Pendiente". |
| **GitHub Codespaces** | Sí, para clase y para la demostración | Corre el proyecto completo en una máquina de GitHub en la nube y da una dirección web. |
| **Un servicio de hosting** (Render, Railway u otro) más **Turso** | Sí, para un enlace permanente | Corre el servidor todo el tiempo. La base va en Turso, porque en esos servicios el archivo `.db` se borra en cada despliegue. |

### Codespaces, paso a paso

1. En el repositorio de GitHub: **Code → Codespaces → Create codespace on main** (o sobre la rama que quiera mostrar).
2. Se abre VS Code en el navegador, con el proyecto ya instalado (lo hace `.devcontainer/devcontainer.json`).
3. En la terminal: `npm run dev`.
4. Aparece un aviso con el puerto 3000: **Open in Browser**. Esa es la red social funcionando.
5. Para que otros la vean: pestaña **Ports**, clic derecho en el 3000 → **Port Visibility → Public**, y comparta la dirección.

Tenga en cuenta:

- Cada cuenta personal de GitHub tiene una cuota gratuita de horas de Codespaces al mes, y cada estudiante puede crear el suyo.
- El codespace se detiene solo después de un rato sin uso. Al detenerse, la dirección deja de funcionar hasta que se vuelva a abrir y se corra `npm run dev`.
- La base de datos del codespace es nueva y está vacía. El chat carga sus estudiantes ficticios solo.
