# Taller: integración y asincronía por módulo

**Asignatura:** Desarrollo Web II · **Docente:** William Henao
**Fecha de la sesión:** 10 de diciembre de 2026
**Entrega:** pull request al repositorio principal antes de la próxima sesión, [fecha de entrega]

## Objetivo

Los módulos de cada grupo ya están juntos en un solo proyecto: la red social UTAP. En este taller cada grupo:

1. Pone a correr el proyecto completo en su equipo.
2. Aplica a **su módulo** lo visto hoy: `async/await` y errores con `ErrorHttp`.
3. Corrige lo que le falta para integrarse con los demás.
4. Entrega con un pull request.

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

3. Abra <http://localhost:3000> y entre a **todos** los módulos. Verifique que el suyo funciona igual que antes.
4. Cámbiese a la rama de su grupo (está en `docs/grupos.md`), por ejemplo `git checkout grupo3-empleos`. Antes de empezar a trabajar cada día, traiga lo último con `git pull`.
5. Abra la carpeta en VS Code. En cualquier archivo `.js`, escriba `utap-` y verá los snippets del proyecto. La lista está en el README, y el paso a paso del módulo que se hizo en vivo está en `docs/live-coding.md`.

**Reglas:**
- Trabaje solo dentro de la carpeta de su grupo (`src/modulos/...`).
- Haga commit y `git push` en **su rama**, nunca en `main`.
- Cada integrante hace sus propios commits.
- No suba `.env` ni `node_modules`.

## Parte común (todos los grupos)

1. Revise la fila de su grupo en `docs/grupos.md` y corrija lo que no esté bien.
2. Cree `src/modulos/<su-modulo>/README.md` con:
   - Qué hace el módulo.
   - Sus rutas, cada una con verbo, URL y códigos de respuesta.
   - Cómo probarlo.

## Grupo 1 · Carreras y grupos · `src/modulos/carreras`

1. **Repositorio asíncrono.** En `controller/career-memory-repository.js`, convierta los métodos en `async` y simule la demora con `await esperar(50)`. Importe `esperar` con `require('../../../compartido/esperar')`.
2. **Capa de controlador.** Hoy la lógica está dentro de `routes/careers.js`. Cree `carreras.controlador.js` (snippet `utap-controlador`). Las rutas solo deben llamar al controlador, y cada función del controlador usa `await`.
3. **ErrorHttp.** Reemplace `error.status = 404` por `throw new ErrorHttp(404, ...)` (snippets `utap-error-import` y `utap-error`). Haga lo mismo con el 400 de `validate-career.js`.
4. `DELETE /api/carreras/:id` debe responder **204** sin cuerpo.
5. Ordene los nombres: la carpeta `controller/` en realidad guarda el repositorio. Muévala a `repositories/` o `carreras.repositorio.js`.
6. **Reto, del plan original del curso:** grupos estudiantiles por carrera, con `GET /api/carreras/grupos`, `POST /api/carreras/grupos` y `POST /api/carreras/grupos/:id/unirse`.

**Cómo comprobar:** `GET /api/carreras` → 200, `GET /api/carreras/99` → 404, `POST` con `{}` → 400, `DELETE` → 204.

## Grupo 3 · Empleos y prácticas · `src/modulos/empleos`

1. **Corregir el error.** `GET /api/empleos/1/postulaciones` se queda cargando y nunca responde. Busque por qué en `routes/empleos.js` y corríjalo: debe responder 200 con la lista de postulaciones, o 404 si la oferta no existe.
2. **Servicio asíncrono.** Convierta los métodos de `services/EmpleoService.js` en `async`, con `await esperar(50)`, y agregue `await` en cada ruta que los usa.
3. **ErrorHttp.** Elimine la función `noExiste` y los `res.status(400 | 404 | 409)` escritos a mano. Lance `ErrorHttp` y deje que el manejador central responda. El 502 de Jooble también puede ser un `ErrorHttp(502, ...)`.
4. **Reto:** los programas de ejemplo ("Ingeniería de Software") no existen en la UTAP. Use los nombres de `src/modulos/carreras/data/careers.json` y valide que el `programa` de una oferta sea uno de ellos.

**Cómo comprobar:** `GET /api/empleos/1/postulaciones` responde, `GET /api/empleos/99` → 404, `POST /api/empleos` con `{}` → 400 con la lista de errores, postularse dos veces → 409.

## Grupo 4 · Noticias y agenda · `src/modulos/publicaciones`

1. **Modelo asíncrono.** `modelos/publicacion.modelo.js` usa `readFileSync` y `writeFileSync`, que bloquean el servidor. Cámbielos por `fs/promises` (snippet `utap-json`), vuelva `async` las funciones del modelo y agregue `await` en el controlador.
2. **API JSON.** Hoy solo hay vistas con formularios, así que otro módulo o una app no puede usar las publicaciones. Cree un router `api.js` dentro de su módulo con estas rutas:
   - `GET /` → 200 con la lista.
   - `GET /:id` → 200, o 404 con `ErrorHttp`.
   - `POST /` con imagen (use el mismo `subirImagen`) → 201, o 400 si faltan datos.
   - `DELETE /:id` → 204, o 403 si quien borra no es el autor.

   Móntelo en `src/app.js` con `app.use('/api/publicaciones', require('./modulos/publicaciones/api'))`.
3. Responda los errores con `ErrorHttp` en la API. Las vistas pueden seguir mostrando el mensaje en la página.
4. **Reto, del plan original del curso:** una agenda de fechas importantes con `GET /api/noticias/agenda` y `POST /api/noticias/agenda` (`{ fecha, titulo }`, 400 si falta un dato).

**Cómo comprobar:** las vistas en `/publicaciones` siguen funcionando, y `GET /api/publicaciones` devuelve JSON.

## Grupo 5 · Autenticación y login · `src/modulos/login` y `src/modulos/auth`

El login es el módulo del que dependen todos: el chat, publicaciones y empleos están simulando al usuario.

1. **Módulo de autenticación.** Cree `src/modulos/auth/` (snippet `utap-modulo`) y móntelo en `src/app.js` en `/api/auth`. Use la tabla `users` que ya existe en la base de datos (la creó el chat; vea `src/modulos/chat/repositories/user-repository.js`) con la conexión `require('../../db')`.
2. **Contraseñas cifradas.** Agregue la columna con `ALTER TABLE users ADD COLUMN password_hash TEXT`. Ejecútela al iniciar, dentro de un `try/catch`, porque la segunda vez falla: la columna ya existe. Cifre con el snippet `utap-clave` y **nunca** guarde la contraseña en texto plano.
3. **Rutas:**
   - `POST /api/auth/activar` con `{ correo, clave }`. El correo debe existir en el directorio (si no, 404) y no tener clave todavía (si ya tiene, 409). Guarda la clave cifrada y responde 201.
   - `POST /api/auth/login` con `{ correo, clave }`. Si faltan datos, 400; si la clave no coincide, 401; si coincide, 200 con el usuario (`id`, `name`, `careerId`, `careerName`), igual que responde hoy el chat.
4. **Conectar la página.** En `src/modulos/login/publico/index.html`, envíe el formulario con `fetch` (snippet `utap-fetch`). Al entrar, guarde el usuario con `sessionStorage.setItem('utap-chat-user', JSON.stringify(usuario))` y redirija a `/chat/`. Así el chat ya lo reconoce.
5. Arregle el pie de la página (dice "Programación Orientada a Objetos") y el `README.md` (todavía es el de Rick and Morty).

**Cómo comprobar:** activar `ana.gomez@utap.test` con una clave da 201, y activarla otra vez da 409. Con la clave correcta el login da 200 y entra al chat; con una clave incorrecta da 401.

## Grupo 2 · Chat y mensajes · `src/modulos/chat`

1. **Express 5.** Ahora el proyecto usa Express 5, que lleva solo los errores de las funciones `async`. En `chat-api.js` quite el envoltorio `handle`. Responda el 401 del login con `ErrorHttp`, importado con `import ErrorHttp from '../../compartido/ErrorHttp.js'`.
2. **Login real.** Coordine con el grupo de Login. Cuando exista `/api/auth/login`, cambie `client/session.js` para que, si no hay sesión, mande al usuario a `/login/`. Se conservan `getUser`, `login` y `logout`.
3. **Pruebas.** Agregue a `tests/rooms.test.js` las pruebas de `parseRoom` con salas inválidas y de `deliveryRooms` para una sala de carrera.
4. Cada integrante debe poder explicar una parte del código. Reparta el trabajo en commits por persona.

**Cómo comprobar:** `npm test` pasa, y el chat funciona en dos pestañas con dos usuarios distintos.

## Si su grupo tiene otro módulo

1. Créelo en `src/modulos/<nombre>` con los snippets: `utap-modulo`, `utap-controlador`, `utap-repo-memoria` y `utap-validar`.
2. Móntelo con `utap-montar` en `src/app.js`.
3. Desde el inicio debe usar `async/await` y `ErrorHttp`.
4. Agréguelo a la página de inicio (`public/index.html`) y a `docs/grupos.md`.

## Entrega

1. `git push` en la rama de su grupo.
2. En GitHub, abra un **pull request** de su rama hacia `main`. El docente lo revisa y lo integra al final de cada sesión: así los módulos se van uniendo poco a poco y no todo el último día.
3. En la descripción del pull request escriba los integrantes, qué hizo cada uno y cómo probarlo.
4. Antes de enviarlo, compruebe que `npm run dev` arranca sin errores y que los demás módulos siguen funcionando.
