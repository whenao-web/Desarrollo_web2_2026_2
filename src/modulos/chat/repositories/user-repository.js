// Todo el SQL de estudiantes y carreras esta aqui.
// Por ahora se llena con datos de prueba, despues con la base que nos pase el profesor.

const SELECT_USERS = `
  SELECT u.id, u.name, u.email, u.career_id, c.name AS career_name
  FROM users u JOIN careers c ON c.id = u.career_id
`

// lo que ven los demas: sin el correo, no hace falta mostrarlo
const toUser = (row) => ({
  id: Number(row.id),
  name: row.name,
  careerId: Number(row.career_id),
  careerName: row.career_name
})

export const createUserRepository = (db) => ({
  async init () {
    await db.batch([
      `CREATE TABLE IF NOT EXISTS careers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE
      )`,
      `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        career_id INTEGER NOT NULL REFERENCES careers(id)
      )`
    ], 'write')
  },

  // solo para el login, por eso aqui si va el correo
  async findByEmail (email) {
    const { rows } = await db.execute({ sql: `${SELECT_USERS} WHERE u.email = ?`, args: [email] })
    return rows[0] ? { ...toUser(rows[0]), email: rows[0].email } : null
  },

  async findById (id) {
    const { rows } = await db.execute({ sql: `${SELECT_USERS} WHERE u.id = ?`, args: [id] })
    return rows[0] ? toUser(rows[0]) : null
  },

  async findAll () {
    const { rows } = await db.execute(`${SELECT_USERS} ORDER BY u.name`)
    return rows.map(toUser)
  },

  // recibe { careers: [...], students: [{ name, email, career }] }
  // si el estudiante ya existe (mismo correo) se actualiza
  async importDirectory ({ careers, students }) {
    await db.batch([
      ...careers.map(name => ({
        sql: 'INSERT OR IGNORE INTO careers (name) VALUES (?)',
        args: [name]
      })),
      ...students.map(({ name, email, career }) => ({
        sql: `INSERT INTO users (name, email, career_id)
              VALUES (?, ?, (SELECT id FROM careers WHERE name = ?))
              ON CONFLICT(email) DO UPDATE SET name = excluded.name, career_id = excluded.career_id`,
        args: [name, email.toLowerCase(), career]
      }))
    ], 'write')
  }
})
