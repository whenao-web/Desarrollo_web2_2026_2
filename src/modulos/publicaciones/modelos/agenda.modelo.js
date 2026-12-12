// Modelo de la agenda de eventos (la otra mitad del módulo de noticias).
const db = require('../../../db');

const tablaLista = db.execute(`CREATE TABLE IF NOT EXISTS agenda (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha TEXT NOT NULL,
  titulo TEXT NOT NULL,
  lugar TEXT
)`);

// Ordenada por fecha (formato AAAA-MM-DD: el orden de texto es el orden de fechas)
async function listar() {
  await tablaLista;
  const { rows } = await db.execute('SELECT * FROM agenda ORDER BY fecha, id');
  return rows.map((fila) => ({ ...fila }));
}

async function crear({ fecha, titulo, lugar = null }) {
  await tablaLista;
  const { rows } = await db.execute({
    sql: 'INSERT INTO agenda (fecha, titulo, lugar) VALUES (?, ?, ?) RETURNING *',
    args: [fecha, titulo, lugar],
  });
  return { ...rows[0] };
}

module.exports = { listar, crear };
