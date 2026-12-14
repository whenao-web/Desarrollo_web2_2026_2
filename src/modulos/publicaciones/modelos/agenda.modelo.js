// Modelo de la agenda de eventos (la otra mitad del módulo de noticias).
const db = require('../../../db');

// La tabla se crea una sola vez. La columna autor se agregó después:
// en una base que ya tenía la tabla, ALTER TABLE la agrega; la segunda vez
// falla porque ya existe, y ese error se ignora.
const tablaLista = (async () => {
  await db.execute(`CREATE TABLE IF NOT EXISTS agenda (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fecha TEXT NOT NULL,
    titulo TEXT NOT NULL,
    lugar TEXT,
    autor TEXT
  )`);
  try {
    await db.execute('ALTER TABLE agenda ADD COLUMN autor TEXT');
  } catch (error) {
    if (!/duplicate column name/i.test(error.message)) throw error;
  }
})();

// Ordenada por fecha (formato AAAA-MM-DD: el orden de texto es el orden de fechas)
async function listar() {
  await tablaLista;
  const { rows } = await db.execute('SELECT * FROM agenda ORDER BY fecha, id');
  return rows.map((fila) => ({ ...fila }));
}

async function buscarPorId(id) {
  await tablaLista;
  const { rows } = await db.execute({ sql: 'SELECT * FROM agenda WHERE id = ?', args: [id] });
  return rows[0] ? { ...rows[0] } : undefined;
}

async function crear({ fecha, titulo, lugar = null, autor }) {
  await tablaLista;
  const { rows } = await db.execute({
    sql: 'INSERT INTO agenda (fecha, titulo, lugar, autor) VALUES (?, ?, ?, ?) RETURNING *',
    args: [fecha, titulo, lugar, autor],
  });
  return { ...rows[0] };
}

async function eliminar(id) {
  await tablaLista;
  await db.execute({ sql: 'DELETE FROM agenda WHERE id = ?', args: [id] });
}

module.exports = { listar, buscarPorId, crear, eliminar };
