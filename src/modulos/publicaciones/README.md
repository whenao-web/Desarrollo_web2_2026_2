# Grupo 4 · Noticias y agenda: módulo de publicaciones con base de datos y API JSON
# Integrantes
Andrés David Ceballos Borrero
Luis Jhair Lucumí Castillo
José David Bolaños Payares
Edwin Alejandro Urbano Suárez
Juan Camilo López Gómez
Angie Lorena García Riascos


# Qué se hizo
Tabla publicaciones (id AUTOINCREMENT, titulo, contenido, imagen, autor, rol, creado_en DEFAULT (datetime('now'))).
Modelo con SQL (modelos/publicacion.modelo.js): funciones async, valores siempre en args. El controlador de las páginas EJS ahora usa await; /publicaciones sigue funcionando.
API JSON (api.js → controladores/api.controlador.js, errores con ErrorHttp):
GET /api/publicaciones → 200, la más nueva primero
GET /api/publicaciones/:id → 200 o 404
POST /api/publicaciones (multipart con imagen, o JSON) → 201 o 400 con la lista de errores
DELETE /api/publicaciones/:id → 204, 403 si no es el autor, 404 si no existe
Extra: PUT /api/publicaciones/:id → 200, 400, 403 o 404
Agenda (agenda.js, tabla agenda): GET /api/noticias/agenda ordenada por fecha y POST /api/noticias/agenda → 201 o 400.

# Notas:
Mientras el grupo 5 termina el login, el autor para DELETE y PUT se envía en el cuerpo { "autor": "..." } o en la URL ?autor=....
La API devuelve imagen con su ruta pública (/publicaciones/subidas/<archivo>), que es lo que espera public/js/noticias.js.
creado_en se devuelve en ISO con Z para que el navegador muestre la hora local.
Se elimina datos/publicaciones.json (estaba vacío y ya no se usa).

# Cómo probarlo
GET http://localhost:3000/api/publicaciones → 200 con JSON
POST /api/publicaciones con {} → 400; con titulo, contenido y autor → 201
GET /api/publicaciones/99 → 404
DELETE /api/publicaciones/1?autor=OtraPersona → 403; con el autor correcto → 204
POST /api/noticias/agenda con { "fecha": "2026-12-20", "titulo": "Feria", "lugar": "Auditorio" } → 201
Reiniciar el servidor: los datos siguen ahí (npm run sql -- "SELECT * FROM publicaciones")
http://localhost:3000/noticias.html ya no dice "Pendiente"