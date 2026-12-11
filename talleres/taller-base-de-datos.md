# Taller: la red social UTAP con base de datos

**Asignatura:** Desarrollo Web II · **Docente:** William Henao
**Fecha de la sesión:** 11 de diciembre de 2026
**Entrega:** pull request de la rama del grupo a `main`, antes de la última sesión

## Objetivo

Los módulos de los cinco grupos ya están juntos en un solo proyecto: la red social UTAP. En este taller cada grupo deja **su módulo**:

1. **En capas**: router → controlador → repositorio, con `async/await` y errores con `ErrorHttp`.
2. **Guardando en la base de datos** del proyecto, no en memoria ni en archivos.
3. **Listo para el front**: una API JSON que la página de su módulo pueda consumir con `fetch` (eso se hace en la próxima sesión).

El modelo a seguir es el módulo de eventos que se hizo en vivo: [docs/live-coding.md](../docs/live-coding.md), pasos 1 a 8.

## Antes de empezar (todos)

Todos trabajamos en **un solo repositorio**: `https://github.com/whenao-web/Desarrollo_web2_2026_2`. Cada grupo tiene **su rama** y nadie sube directo a `main`.

1. Envíe su usuario de GitHub al docente para que lo agregue como colaborador. Acepte la invitación que le llega al correo.
2. Clone el repositorio, instale y arranque:

   ```bash
   git clone https://github.com/whenao-web/Desarrollo_web2_2026_2.git
   cd Desarrollo_web2_2026_2
   npm install
   cp .env.example .env        # PowerShell: Copy-Item .env.example .env
   npm run dev
   ```

3. Abra <http://localhost:3000> y entre a todos los módulos.
4. Cámbiese a la rama de su grupo (está en `docs/grupos.md`), por ejemplo `git checkout grupo3-empleos`. Antes de trabajar cada día, traiga lo último con `git pull`.
5. Abra la carpeta en VS Code. En un archivo `.js`, escriba `utap-` y verá los snippets del proyecto.

**Reglas:**
- Trabaje solo dentro de la carpeta de su grupo (`src/modulos/...`).
- Haga commit y `git push` en **su rama**, nunca en `main`.
- Cada integrante hace sus propios commits.
- No suba `.env` ni `node_modules`. La base de datos (`datos/utap.db`) tampoco se sube: cada uno tiene la suya.

## Cómo se pasa un módulo a la base de datos

Son los mismos pasos del módulo de eventos:

1. **Repositorio SQL.** Un archivo con todo el SQL de su tabla y las mismas funciones que su repositorio actual. Snippet `utap-repo-sql`; la tabla se crea con `CREATE TABLE IF NOT EXISTS` (snippet `utap-tabla`).
2. **Datos en `args`, nunca pegados al SQL.** Cada valor que viene del usuario va como `?` y en `args` (snippet `utap-sql`).
3. **Controlador `async`.** Cada llamada al repositorio lleva `await`. Los errores se lanzan con `throw new ErrorHttp(...)` (snippets `utap-controlador`, `utap-buscar`, `utap-error`).
4. **Validar antes de guardar.** Un middleware que responde 400 con la lista de errores (snippet `utap-validar`). Sin él, una columna `NOT NULL` vacía termina en 500.
5. **Comprobar.** Pruebe en Postman, reinicie el servidor y verifique que los datos siguen ahí. Vea la tabla con:

   ```bash
   npm run sql -- "SELECT * FROM nombre_de_su_tabla"
   ```

**Sobre las tablas:**
- Cada grupo crea solo sus tablas, con nombres en español y en plural (`empleos`, `publicaciones`).
- Las tablas `users` y `careers` ya existen: las creó el chat. No las borre ni les cambie columnas, salvo el grupo 5, que agrega una.
- Si su módulo tenía datos de ejemplo, cárguelos solo cuando la tabla esté vacía (`SELECT COUNT(*)` y luego `INSERT`).

## Grupo 1 · Carreras y grupos · `src/modulos/carreras`

Su router ya recibe el repositorio por parámetro (`createCareerRouter({ careerRepository })`). Por eso cambiar a la base de datos es cambiar el repositorio en `index.js`.

1. **Tabla `carreras`** con `id`, `nombre` (`NOT NULL UNIQUE`), `nivel`, `modalidad`, `snies`, `titulo`, `descripcion` y `url`. Si está vacía, llénela con `data/careers.json`.
2. **Repositorio SQL.** Cree `repositories/career-sql-repository.js` con los mismos métodos del de memoria (`getAll`, `getById`, `getByName`, `getByLevel`, `create`, `update`, `delete`), todos `async`. En `index.js`, úselo en lugar de `CareerMemoryRepository`.
3. **Controlador.** Saque la lógica de `routes/careers.js` a `carreras.controlador.js`, con `await` en cada llamada. Las rutas solo llaman al controlador.
4. **ErrorHttp.** Cambie `error.status = 404` y el 400 de `validate-career.js` por `throw new ErrorHttp(...)`. `DELETE /api/carreras/:id` responde **204** sin cuerpo.
5. **Grupos estudiantiles**, la otra mitad del módulo:
   - Tabla `grupos` (`id`, `nombre`, `descripcion`, `carrera_id` con `REFERENCES carreras(id)`).
   - Tabla `grupo_miembros` (`grupo_id`, `correo`, `UNIQUE (grupo_id, correo)`).
   - `GET /api/carreras/grupos`, `POST /api/carreras/grupos` (201 o 400) y `POST /api/carreras/grupos/:id/unirse` (201, 404 o 409 si ya es miembro).
   - Ponga las rutas `/grupos` **antes** de `/:id`, o Express creerá que "grupos" es un id.

**Cómo comprobar:** `GET /api/carreras` → 200 con las 8 carreras, también después de reiniciar. `GET /api/carreras/99` → 404. `POST` con `{}` → 400. `DELETE` → 204.

## Grupo 2 · Chat y mensajes · `src/modulos/chat`

Su módulo ya guarda en la base de datos. Su trabajo es dejarlo al día y conectarlo con el login.

1. **Express 5.** En `chat-api.js` quite el envoltorio `handle`: Express 5 lleva solo los errores de las funciones `async`. Responda el 401 del login con `ErrorHttp`, importado con `import ErrorHttp from '../../compartido/ErrorHttp.js'`.
2. **Pruebas.** Agregue a `tests/rooms.test.js` las pruebas de `parseRoom` con salas inválidas y de `deliveryRooms` para una sala de carrera (snippet `utap-test`).
3. **Carreras.** Revise que los nombres de su tabla `careers` coincidan con los del grupo 1.
4. **Login real.** Coordine con el grupo 5. Cuando exista `/api/auth/login`, cambie `client/session.js` para que, si no hay sesión, mande al usuario a `/login/`.
5. Cada integrante debe poder explicar una parte del código. Reparta el trabajo en commits por persona.

Ustedes ya saben trabajar con la base de datos: ayuden a los otros grupos.

**Cómo comprobar:** `npm test` pasa, y el chat funciona en dos pestañas con dos usuarios distintos.

## Grupo 3 · Empleos y prácticas · `src/modulos/empleos`

1. **Corregir el error.** `GET /api/empleos/1/postulaciones` se queda cargando y nunca responde. Busque por qué en `routes/empleos.js` y corríjalo: 200 con la lista, o 404 si la oferta no existe.
2. **Tabla `empleos`** con las columnas de `models/Empleo.js` (`titulo`, `empresa`, `descripcion`, `tipo`, `programa`, `ciudad`, `modalidad`, `salario`, `contacto`, `fuente`, `url`, `fecha_publicacion`). Si está vacía, cargue las ofertas de ejemplo.
3. **Tabla `postulaciones`** con el snippet `utap-tabla`: `empleo_id` con `REFERENCES empleos(id)`, `nombre`, `correo` y `UNIQUE (empleo_id, correo)`. Así la base de datos misma impide postularse dos veces: responda 409.
4. **Servicio asíncrono.** Reescriba `services/EmpleoService.js` con SQL y `async`, y agregue `await` en cada ruta. Los filtros (`tipo`, `programa`, `modalidad`, `q`) van en el `WHERE`, con `?`. El total de postulaciones sale de un `COUNT`:

   ```sql
   SELECT e.*, COUNT(p.id) AS totalPostulaciones
   FROM empleos e LEFT JOIN postulaciones p ON p.empleo_id = e.id
   GROUP BY e.id
   ```

5. **ErrorHttp.** Elimine la función `noExiste` y los `res.status(400 | 404 | 409)` escritos a mano.
6. **Reto:** los programas de ejemplo ("Ingeniería de Software") no existen en la UTAP. Use los nombres de la tabla `carreras` del grupo 1, o de `careers.json` mientras tanto.

**Cómo comprobar:** las ofertas siguen después de reiniciar. Postularse dos veces → 409. `GET /api/empleos/1/postulaciones` responde. `GET /api/empleos/99` → 404.

## Grupo 4 · Noticias y agenda · `src/modulos/publicaciones`

1. **Tabla `publicaciones`** con `id` (`INTEGER PRIMARY KEY AUTOINCREMENT`), `titulo`, `contenido`, `imagen`, `autor`, `rol` y `creado_en` (`DEFAULT (datetime('now'))`).
2. **Modelo con SQL.** Reescriba `modelos/publicacion.modelo.js` con la base de datos y funciones `async`, y agregue `await` en el controlador. Las páginas de `/publicaciones` deben seguir funcionando.
3. **API JSON.** Hoy solo hay páginas con formularios, así que el front no puede leer las noticias. Cree un router `api.js` con:
   - `GET /` → 200 con la lista, la más nueva primero.
   - `GET /:id` → 200, o 404 con `ErrorHttp`.
   - `POST /` con imagen (use el mismo `subirImagen`) → 201, o 400 si faltan datos.
   - `DELETE /:id` → 204, o 403 si quien borra no es el autor.

   Pida al docente montarlo en `src/app.js` con `app.use('/api/publicaciones', require('./modulos/publicaciones/api'))`, o inclúyalo en su pull request.
4. **Agenda**, la otra mitad del módulo: tabla `agenda` (`id`, `fecha` y `titulo` obligatorios, `lugar`) y `GET /api/noticias/agenda` (ordenada por fecha) y `POST /api/noticias/agenda` (201, o 400 si falta un dato).

**Cómo comprobar:** las publicaciones siguen después de reiniciar, y `GET /api/publicaciones` devuelve JSON.

## Grupo 5 · Autenticación y login · `src/modulos/login` y `src/modulos/auth`

El login es el módulo del que dependen todos: el chat, las publicaciones y los empleos están simulando al usuario.

1. **Módulo de autenticación.** Cree `src/modulos/auth/` (snippet `utap-modulo`) y móntelo en `src/app.js` en `/api/auth`. Use la tabla `users` que ya existe (vea `src/modulos/chat/repositories/user-repository.js`) con la conexión `require('../../db')`.
2. **Contraseñas cifradas.** Agregue la columna con `ALTER TABLE users ADD COLUMN password_hash TEXT`. Ejecútela al iniciar, dentro de un `try/catch`, porque la segunda vez falla: la columna ya existe. Cifre con el snippet `utap-clave` y **nunca** guarde la contraseña en texto plano.
3. **Rutas:**
   - `POST /api/auth/activar` con `{ correo, clave }`. El correo debe existir en `users` (si no, 404) y no tener clave todavía (si ya tiene, 409). Guarda la clave cifrada y responde 201.
   - `POST /api/auth/login` con `{ correo, clave }`. Si faltan datos, 400; si la clave no coincide, 401; si coincide, 200 con el usuario (`id`, `name`, `careerId`, `careerName`), igual que responde hoy el chat.
4. **Conectar la página.** En `src/modulos/login/publico/index.html`, envíe el formulario con `fetch` (snippet `utap-fetch`). Al entrar, guarde el usuario con `sessionStorage.setItem('utap-chat-user', JSON.stringify(usuario))` y redirija a `/chat/`.
5. Arregle el pie de la página (dice "Programación Orientada a Objetos") y el `README.md` (todavía es el de Rick and Morty).
6. **Reto: rutas protegidas.** Una tabla `sesiones` (`token`, `user_id`, `creado_en`). El login crea un token con `crypto.randomUUID()` y lo devuelve. Un middleware `requiereSesion` lee el encabezado `Authorization: Bearer <token>`, busca el token y deja el usuario en `req.usuario`, o responde 401.

**Cómo comprobar:** activar `ana.gomez@utap.test` con una clave da 201, y activarla otra vez da 409. Con la clave correcta el login da 200 y entra al chat; con una clave incorrecta da 401. `npm run sql -- "SELECT email, password_hash FROM users"` muestra la clave cifrada, nunca la original.

## Próxima sesión: su página en el front

La red social ya tiene un front común, "Campus UTAP": ábralo en <http://localhost:3000>. Cada módulo tiene su página (`public/carreras.html`, `public/empleos.html`, `public/noticias.html`), que pide los datos a su API con `fetch`. Las secciones que dicen "Pendiente" se llenan solas cuando la ruta existe y responde JSON: es lo que deja listo este taller. La próxima sesión cada grupo mejora su página.

## Entrega

1. `git push` en la rama de su grupo.
2. En GitHub, abra un **pull request** de su rama hacia `main`. El docente lo revisa y lo integra al final de cada sesión.
3. En la descripción del pull request escriba los integrantes, qué hizo cada uno y cómo probarlo.
4. Antes de enviarlo, compruebe que `npm run dev` arranca sin errores y que los demás módulos siguen funcionando.
