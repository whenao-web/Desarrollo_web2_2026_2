// Repositorio de grupos estudiantiles: todo el SQL de las tablas grupos y grupo_miembros.
const db = require("../../../db");

// Las tablas se crean una sola vez, al cargar el archivo.
async function createTables() {
  await db.execute(`CREATE TABLE IF NOT EXISTS grupos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    carrera_id INTEGER REFERENCES carreras(id)
  )`);

  // UNIQUE (grupo_id, correo): la base de datos misma impide unirse dos veces al mismo grupo.
  await db.execute(`CREATE TABLE IF NOT EXISTS grupo_miembros (
    grupo_id INTEGER NOT NULL REFERENCES grupos(id),
    correo TEXT NOT NULL,
    UNIQUE (grupo_id, correo)
  )`);
}

const tablesReady = createTables();

class GroupSqlRepository {
  async getAll() {
    await tablesReady;
    const { rows } = await db.execute("SELECT * FROM grupos ORDER BY id");
    return rows;
  }

  // Devuelve el grupo, o undefined si no existe (el 404 lo responde el controlador).
  async getById(id) {
    await tablesReady;
    if (!Number.isInteger(id)) return undefined;

    const { rows } = await db.execute({ sql: "SELECT * FROM grupos WHERE id = ?", args: [id] });
    return rows[0];
  }

  // Cuántos grupos pertenecen a una carrera (una carrera con grupos no se puede borrar).
  async countByCareer(careerId) {
    await tablesReady;
    const { rows } = await db.execute({
      sql: "SELECT COUNT(*) AS total FROM grupos WHERE carrera_id = ?",
      args: [careerId],
    });
    return rows[0].total;
  }

  async create({ nombre, descripcion = null, carrera_id = null }) {
    await tablesReady;
    const { rows } = await db.execute({
      sql: "INSERT INTO grupos (nombre, descripcion, carrera_id) VALUES (?, ?, ?) RETURNING *",
      args: [nombre, descripcion, carrera_id],
    });
    return rows[0];
  }

  // Agrega un miembro al grupo. Devuelve false si ya era miembro:
  // INSERT OR IGNORE no guarda la fila repetida y rowsAffected queda en 0.
  async addMember(groupId, correo) {
    await tablesReady;
    const { rowsAffected } = await db.execute({
      sql: "INSERT OR IGNORE INTO grupo_miembros (grupo_id, correo) VALUES (?, ?)",
      args: [groupId, correo],
    });
    return rowsAffected === 1;
  }
}

module.exports = GroupSqlRepository;
