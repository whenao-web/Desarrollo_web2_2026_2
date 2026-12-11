# Paso a paso: un módulo completo con snippets y base de datos

Este es el módulo que se escribe en vivo en clase. Es un CRUD de **eventos** de la UTAP, asíncrono, con errores manejados con `ErrorHttp` y guardado en la base de datos. Los pasos 1 a 5 lo arman en memoria; los pasos 6 a 8 lo pasan a la base de datos. Repítalo en su equipo antes de empezar el taller: es el modelo que cada grupo sigue con su propio módulo.

**No lo suba a `main` ni a la rama de su grupo.** Es una práctica. Hágalo en una rama aparte:

```bash
git checkout -b practica/eventos
```

## Paso 0 · Cómo se usa un snippet

Los snippets están en `.vscode/utap.code-snippets` y aparecen solos al abrir **la carpeta del repositorio** en VS Code.

1. En un archivo `.js`, escriba el prefijo, por ejemplo `utap-modulo`.
2. Elija el snippet con `Enter` o `Tab`. VS Code pega el código completo.
3. Escriba el nombre que se le pide. Lo que escribe se copia en todos los sitios donde se usa.
4. `Tab` salta al siguiente campo. `Esc` termina.

Si la lista no aparece, presione `Ctrl + Espacio`. Si se equivoca, `Ctrl + Z` deshace el snippet completo.

## Paso 1 · El router

Cree `src/modulos/eventos/index.js`. Escriba `utap-modulo`, `Enter`, y escriba `eventos`.

```js
const express = require('express');
const controlador = require('./eventos.controlador');

const router = express.Router();

router.get('/', controlador.listar);
router.get('/:id', controlador.obtener);
router.post('/', controlador.crear);
router.put('/:id', controlador.actualizar);
router.delete('/:id', controlador.eliminar);

module.exports = router;
```

El router solo dice qué función atiende cada petición. El verbo dice la acción y la URL dice el recurso. Lo que viene en `:id` llega en `req.params.id`.

## Paso 2 · El controlador

Cree `src/modulos/eventos/eventos.controlador.js`. Escriba `utap-controlador`, `Enter`, y llene los tres campos: `eventos`, `Tab`, `evento`, `Tab`, `Evento`.

Fíjese en tres cosas:

- **Todo es `async`.** Cada función espera al repositorio con `await`, como esperará a una base de datos.
- **No hay `try/catch`.** Express 5 lleva solo el error de una función `async` al manejador central (`src/compartido/errores.js`).
- **El 404 se escribe una vez.** `buscarOFallar` lanza `ErrorHttp(404, ...)`; `obtener`, `actualizar` y `eliminar` la reutilizan.

```js
async function buscarOFallar(id) {
  const evento = await repositorio.buscarPorId(Number(id));
  if (!evento) {
    throw new ErrorHttp(404, 'Evento no encontrado');
  }
  return evento;
}

async function eliminar(req, res) {
  await buscarOFallar(req.params.id);
  await repositorio.eliminar(Number(req.params.id));
  res.status(204).end();
}
```

## Paso 3 · El repositorio

Cree `src/modulos/eventos/eventos.repositorio.js`. Escriba `utap-repo-memoria`, `Enter`, y escriba `eventos`.

El repositorio es el único archivo que sabe dónde están los datos. Hoy están en un arreglo en memoria, y `await esperar(DEMORA_MS)` simula lo que tarda una base de datos. Para pasar a la base de datos se reescribe solo este archivo, con `utap-repo-sql`; el router y el controlador no cambian.

Si reinicia el servidor, los eventos se pierden: están en memoria.

## Paso 4 · Montar el módulo

En `src/app.js`, en una línea nueva **antes** de `// ---- Cierre: siempre al final`, escriba `utap-montar`, `Enter`, y escriba `eventos`:

```js
app.use('/api/eventos', require('./modulos/eventos'));
```

Si la línea queda después de `rutaNoEncontrada`, todas las rutas de eventos responden 404. Con `npm run dev`, el servidor se reinicia solo al guardar.

## Paso 5 · Probar en Postman

En `POST` y `PUT` use **Body → raw → JSON**.

| Petición | Body | Respuesta esperada |
| --- | --- | --- |
| `POST /api/eventos` | `{ "nombre": "Feria de software" }` | **201** con el evento y su `id` |
| `GET /api/eventos` | | **200** con la lista |
| `GET /api/eventos/99` | | **404** `{ "error": "Evento no encontrado" }` |
| `PUT /api/eventos/1` | `{ "nombre": "Feria 2027" }` | **200** con el evento cambiado |
| `DELETE /api/eventos/1` | | **204** sin cuerpo |

Al final, pida otra vez `GET /api/eventos/1`: responde 404, porque ya no existe.

## Paso 6 · Guardar en la base de datos

Hasta aquí los eventos viven en un arreglo: si el servidor se reinicia, se pierden. Ahora se guardan en la base de datos del proyecto (`src/db.js`). Es un archivo, `datos/utap.db`, y se consulta con SQL.

Abra `src/modulos/eventos/eventos.repositorio.js`, borre todo, escriba `utap-repo-sql`, `Enter`, y llene los tres campos: `eventos`, `Tab`, `nombre`, `Tab`, `fecha`.

```js
const tablaLista = db.execute(`CREATE TABLE IF NOT EXISTS eventos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  fecha TEXT
)`);

async function crear({ nombre, fecha = null }) {
  await tablaLista;
  const { rows } = await db.execute({
    sql: 'INSERT INTO eventos (nombre, fecha) VALUES (?, ?) RETURNING *',
    args: [nombre, fecha],
  });
  return rows[0];
}
```

Fíjese en tres cosas:

- **Solo cambió el repositorio.** El router y el controlador quedan igual, porque el repositorio nuevo tiene las mismas funciones: `listar`, `buscarPorId`, `crear`, `actualizar` y `eliminar`.
- **Los datos van en `args`, nunca pegados al SQL.** Cada `?` se reemplaza por un valor de `args`, en orden. Si se pega el texto del usuario dentro del SQL, cualquiera puede escribir SQL en un formulario (inyección SQL).
- **`db.execute` devuelve una promesa.** Por eso cada función es `async` y usa `await`, como en el repositorio en memoria.

## Paso 7 · Comprobar que los datos no se pierden

1. Cree dos eventos con `POST /api/eventos`, uno con fecha: `{ "nombre": "Feria de software", "fecha": "2026-12-12" }`.
2. Detenga el servidor (`Ctrl + C`) y arránquelo otra vez con `npm run dev`.
3. `GET /api/eventos`: los eventos siguen ahí.
4. Vea la tabla directamente, en otra terminal:

   ```bash
   npm run sql -- "SELECT * FROM eventos"
   ```

Borre un evento y cree otro: el id nuevo no reutiliza el borrado, porque `AUTOINCREMENT` nunca repite un id.

## Paso 8 · Validar antes de guardar

Pruebe `POST /api/eventos` con `{}`: responde **500**. La columna `nombre` es `NOT NULL` y la base de datos rechaza la fila. Es un error de quien envía los datos, así que debe ser un **400** con una explicación.

1. Cree `src/modulos/eventos/eventos.validar.js`, escriba `utap-validar`, `Enter`, y llene `Evento`, `Tab`, `nombre`.
2. En `index.js`, impórtelo y póngalo antes del controlador en `POST` y `PUT`:

   ```js
   const validarEvento = require('./eventos.validar');

   router.post('/', validarEvento, controlador.crear);
   router.put('/:id', validarEvento, controlador.actualizar);
   ```

Ahora `POST /api/eventos` con `{}` responde **400** `{ "error": "Datos inválidos", "detalles": ["nombre es obligatorio"] }`.

## Para terminar

Guarde la práctica en su propia rama, vuelva a la rama de su grupo y borre la práctica:

```bash
git add .
git commit -m "practica: modulo de eventos"
git checkout grupo3-empleos     # use la rama de su grupo
git branch -D practica/eventos
```

Si se salta el commit, los archivos de `eventos` se pasan a la rama de su grupo.

## Ahora, con su módulo

Haga lo mismo con el módulo de su grupo: vuélvalo asíncrono, cambie los `res.status(404)` y `res.status(400)` escritos a mano por `throw new ErrorHttp(...)` y guarde sus datos en la base de datos. El detalle de cada grupo está en el [taller](../talleres/taller-base-de-datos.md).
