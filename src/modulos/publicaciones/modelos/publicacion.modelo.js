// Modelo de publicaciones con la base de datos

const db = require('../../../db');

// La tabla se crea una sola vez, al cargar el archivo. Cada función espera a que exista.
const tablaLista = db.execute(`CREATE TABLE IF NOT EXISTS publicaciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  contenido TEXT NOT NULL,
  imagen TEXT,
  autor TEXT NOT NULL,
  rol TEXT NOT NULL DEFAULT 'Estudiante',
  creado_en TEXT NOT NULL DEFAULT (datetime('now'))
)`);

function aObjeto(fila) {
  if (!fila) return undefined;
  return {
    id: fila.id,
    titulo: fila.titulo,
    contenido: fila.contenido,
    imagen: fila.imagen,
    autor: fila.autor,
    rol: fila.rol,
    creado_en: String(fila.creado_en).replace(' ', 'T') + 'Z',
  };
}

// La publicacion mas nueva primero
async function listarPublicaciones() {
  await tablaLista;
  const { rows } = await db.execute(
    'SELECT * FROM publicaciones ORDER BY creado_en DESC, id DESC'
  );
  return rows.map(aObjeto);
}

async function buscarPublicacion(id) {
  await tablaLista;
  const { rows } = await db.execute({
    sql: 'SELECT * FROM publicaciones WHERE id = ?',
    args: [id],
  });
  return aObjeto(rows[0]);
}

async function crearPublicacion({ titulo, contenido, imagen = null, autor, rol }) {
  await tablaLista;
  const { rows } = await db.execute({
    sql: `INSERT INTO publicaciones (titulo, contenido, imagen, autor, rol)
          VALUES (?, ?, ?, ?, ?) RETURNING *`,
    args: [titulo, contenido, imagen, autor, rol],
  });
  return aObjeto(rows[0]);
}

async function actualizarPublicacion(id, { titulo, contenido }) {
  await tablaLista;
  const { rows } = await db.execute({
    sql: 'UPDATE publicaciones SET titulo = ?, contenido = ? WHERE id = ? RETURNING *',
    args: [titulo, contenido, id],
  });
  return aObjeto(rows[0]);
}

async function eliminarPublicacion(id) {
  await tablaLista;
  await db.execute({ sql: 'DELETE FROM publicaciones WHERE id = ?', args: [id] });
}

module.exports = {
  listarPublicaciones,
  buscarPublicacion,
  crearPublicacion,
  actualizarPublicacion,
  eliminarPublicacion,
};
