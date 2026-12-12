// Repositorio de recursos con la base de datos: todo el SQL de la tabla está aquí.
// Tiene las mismas funciones que el repositorio en memoria: el controlador no cambia.
const db = require('../../db');

// La tabla se crea una sola vez, al cargar el archivo. Cada función espera a que exista.
const tablaLista = db.execute(`CREATE TABLE IF NOT EXISTS recursos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  descripcion TEXT
)`);

async function listar() {
  await tablaLista;
  const { rows } = await db.execute('SELECT * FROM recursos ORDER BY id');
  return rows;
}

async function buscarPorId(id) {
  await tablaLista;
  const { rows } = await db.execute({ sql: 'SELECT * FROM recursos WHERE id = ?', args: [id] });
  return rows[0];
}

async function crear({ nombre, descripcion = null }) {
  await tablaLista;
  const { rows } = await db.execute({
    sql: 'INSERT INTO recursos (nombre, descripcion) VALUES (?, ?) RETURNING *',
    args: [nombre, descripcion],
  });
  return rows[0];
}

async function actualizar(id, { nombre, descripcion = null }) {
  await tablaLista;
  const { rows } = await db.execute({
    sql: 'UPDATE recursos SET nombre = ?, descripcion = ? WHERE id = ? RETURNING *',
    args: [nombre, descripcion, id],
  });
  return rows[0];
}

async function eliminar(id) {
  await tablaLista;
  await db.execute({ sql: 'DELETE FROM recursos WHERE id = ?', args: [id] });
}

module.exports = { listar, buscarPorId, crear, actualizar, eliminar };