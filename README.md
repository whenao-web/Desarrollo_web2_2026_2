# Red social UTAP · Desarrollo Web II (2026-2)

Proyecto integrador de **Desarrollo Web II** en la UTAP. Docente: **William Henao**.

Es una red social universitaria. Cada grupo construye un módulo y todos los módulos corren en un solo servidor Express:

| Grupo | Módulo | Dirección | Rama | Estado |
| --- | --- | --- | --- | --- |
| 1 | Carreras y grupos | `/api/carreras` | `grupo1-carreras` | Funciona (API JSON) |
| 2 | Chat y mensajes | `/chat/` | `grupo2-chat` | Funciona (tiempo real, base de datos) |
| 3 | Empleos y prácticas | `/empleos/` y `/api/empleos` | `grupo3-empleos` | Funciona, con un error pendiente |
| 4 | Noticias y agenda | `/publicaciones` | `grupo4-noticias` | Funciona (vistas EJS), falta API JSON |
| 5 | Autenticación y login | `/login/` | `grupo5-auth` | Solo la página: falta `/api/auth` |

Los integrantes de cada grupo están en [docs/grupos.md](docs/grupos.md). La organización por grupos viene del repositorio del profesor anterior, `jdnunezfranco/RED_SOCIAL_UTAP`. El código de cada módulo es el que entregó cada grupo.

## Cómo correrlo

Requisitos: Node.js 20.11 o superior, Git y VS Code.

```bash
git clone https://github.com/whenao-web/Desarrollo_web2_2026_2.git
cd Desarrollo_web2_2026_2
npm install
cp .env.example .env      # en PowerShell: Copy-Item .env.example .env
npm run dev
```

Abrir <http://localhost:3000>. La página de inicio tiene un enlace a cada módulo.

- La base de datos es un archivo local (`datos/utap.db`) que se crea solo: no hace falta crear cuentas.
- La primera vez, el chat carga un directorio de estudiantes **ficticios**. Para entrar al chat se usa `ana.gomez@utap.test`, y en otra pestaña `carlos.perez@utap.test`.
- `npm test` corre las pruebas.
- `npm run sql -- "SELECT * FROM tabla"` muestra lo que hay en una tabla de la base de datos.
- Para importar ofertas reales en empleos hay que poner una clave propia de Jooble en `JOOBLE_API_KEY`, dentro de `.env`.

## Estructura

```
src/
  server.js            arranque: servidor HTTP + socket.io
  app.js               la app Express: aquí se monta cada módulo (una línea por módulo)
  config.js            lee el .env (única fuente de configuración)
  db.js                la conexión a la base de datos (libSQL / Turso)
  compartido/
    ErrorHttp.js       error con código HTTP: throw new ErrorHttp(404, 'No existe')
    errores.js         404 y manejador de errores central
    esperar.js         simula la demora de una base de datos
  modulos/
    carreras/          grupo de Carreras
    chat/              grupo de Chat (módulos ES: import/export)
    empleos/           grupo de Empleos
    login/             grupo de Login
    publicaciones/     grupo de Publicaciones
public/                el front "Campus UTAP"
  index.html           inicio: estado de cada módulo, agenda y ofertas
  carreras.html        página del grupo 1      (js/carreras.js)
  empleos.html         página del grupo 3      (js/empleos.js)
  noticias.html        página del grupo 4      (js/noticias.js)
  css/campus.css       estilos de todas las páginas
  js/campus.js         barra, pie y pedir(): el fetch a la API
scripts/seed-chat.mjs  importa un directorio de estudiantes al chat
talleres/              talleres del curso
.vscode/               snippets para codificar más rápido
```

## El front: Campus UTAP

Al abrir <http://localhost:3000> aparece el Campus UTAP, el front de la red social. Cada página pide sus datos a la API del módulo con `fetch` (función `pedir()` de `public/js/campus.js`). Si una ruta todavía no existe, la página muestra "Pendiente" y dice qué grupo la construye; cuando el grupo la termina, la sección se llena sola.

| Página | API que usa | Grupo |
| --- | --- | --- |
| `/carreras.html` | `GET /api/carreras`, `GET /api/carreras/grupos` | 1 |
| `/chat/` | la página propia del chat | 2 |
| `/empleos.html` | `GET /api/empleos`, `POST /api/empleos/:id/postulaciones` | 3 |
| `/noticias.html` | `GET /api/publicaciones`, `GET /api/noticias/agenda` | 4 |
| `/login/` | `POST /api/auth/login` | 5 |

Cada grupo edita solo su página (`public/<módulo>.html` y `public/js/<módulo>.js`). Cómo se conecta todo, de la página a la base de datos, y cómo publicarlo con GitHub Codespaces: [docs/como-funciona.md](docs/como-funciona.md). El diseño se basa en el Campus UTAP del profesor Julián David Núñez Franco.

## Reglas para trabajar en el repositorio

1. Cada grupo trabaja **solo dentro de su carpeta** `src/modulos/<su-modulo>`. Fuera de ella solo se toca una línea de `src/app.js` para montar el módulo.
2. Todos trabajan en **este repositorio**, cada grupo en **su rama** (ver la tabla). `main` está protegida: nadie sube directo, ni siquiera el docente. Cada grupo abre un **pull request** de su rama a `main` y el docente lo integra al final de cada sesión. El docente trabaja en la rama `docente`.
3. Cada integrante hace sus propios commits, con mensajes claros (`feat:`, `fix:`, `docs:`, `refactor:`).
4. Nunca se suben `.env`, `node_modules`, claves ni datos reales de personas. Los ejemplos usan datos ficticios.
5. Para errores se usa `ErrorHttp` y se deja que Express 5 los lleve al manejador central: no se escribe `res.status(404)` a mano en cada ruta.

### Cómo se agrega un módulo nuevo

```js
// src/modulos/eventos/index.js  (snippet: utap-modulo)
const express = require('express');
const controlador = require('./eventos.controlador');

const router = express.Router();
router.get('/', controlador.listar);
module.exports = router;

// src/app.js  (snippet: utap-montar)
app.use('/api/eventos', require('./modulos/eventos'));
```

## Snippets de VS Code

El archivo `.vscode/utap.code-snippets` se activa solo al abrir la carpeta en VS Code. En un archivo `.js` se escribe el prefijo y se presiona `Tab`:

| Prefijo | Qué escribe |
| --- | --- |
| `utap-modulo` | `index.js` de un módulo con sus cinco rutas |
| `utap-montar` | la línea para montar el módulo en `app.js` |
| `utap-controlador` | controlador completo con `async/await` y `ErrorHttp` |
| `utap-async` | una función de controlador `async` |
| `utap-error` / `utap-error-import` | `throw new ErrorHttp(...)` y su `require` |
| `utap-buscar` | buscar por id o lanzar 404 |
| `utap-repo-memoria` | repositorio `async` en memoria |
| `utap-repo-sql` | repositorio con la base de datos (`src/db.js`): las mismas funciones que el de memoria |
| `utap-tabla` | `CREATE TABLE` con llave primaria, obligatorio, único y llave foránea |
| `utap-sql` | una consulta con parámetros `?` |
| `utap-validar` | middleware de validación que responde 400 con detalles |
| `utap-json` | leer y guardar un archivo JSON con `fs/promises` |
| `utap-fetch` | petición `fetch` con `async/await` desde el navegador |
| `utap-clave` | cifrar y comparar contraseñas con `scrypt` |
| `utap-test` | prueba con `node:test` y el patrón AAA |
| `utap-socket` | evento de socket.io que responde al cliente |

El [paso a paso del módulo en vivo](docs/live-coding.md) muestra cómo armar un módulo completo con estos snippets y pasarlo a la base de datos.

## Talleres

- [Taller: la red social UTAP con base de datos](talleres/taller-base-de-datos.md) · [en PDF](docs/taller/taller-base-de-datos.pdf)
