// Todo el SQL de los mensajes esta aqui. Si cambiamos de base, solo se toca este archivo.

// SQLite guarda la fecha como "2026-11-24 18:13:00" (UTC), la pasamos a ISO para el navegador
const toIso = (date) => `${date.replace(' ', 'T')}Z`

export const createMessageRepository = (db) => ({
  async init () {
    await db.batch([
      `CREATE TABLE IF NOT EXISTS chat_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        room TEXT NOT NULL,
        user_id INTEGER NOT NULL REFERENCES users(id),
        content TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        deleted_at TEXT
      )`,
      'CREATE INDEX IF NOT EXISTS idx_chat_messages_room ON chat_messages (room, id)'
    ], 'write')

    // las bases creadas antes de poder borrar no tienen la columna: se la agregamos
    const { rows } = await db.execute('PRAGMA table_info(chat_messages)')
    if (!rows.some(row => row.name === 'deleted_at')) {
      await db.execute('ALTER TABLE chat_messages ADD COLUMN deleted_at TEXT')
    }
  },

  async save ({ room, userId, content }) {
    const { rows } = await db.execute({
      sql: 'INSERT INTO chat_messages (room, user_id, content) VALUES (?, ?, ?) RETURNING id, created_at',
      args: [room, userId, content]
    })
    return { id: Number(rows[0].id), room, content, createdAt: toIso(rows[0].created_at) }
  },

  // los ultimos 50 de una conversacion, del mas viejo al mas nuevo
  async findByRoom (room) {
    const { rows } = await db.execute({
      sql: `SELECT m.id, m.content, m.created_at, m.deleted_at, u.id AS user_id, u.name AS user_name
            FROM chat_messages m JOIN users u ON u.id = m.user_id
            WHERE m.room = ?
            ORDER BY m.id DESC LIMIT 50`,
      args: [room]
    })
    return rows.reverse().map(row => ({
      id: Number(row.id),
      room,
      content: row.content,
      createdAt: toIso(row.created_at),
      deleted: row.deleted_at !== null,
      user: { id: Number(row.user_id), name: row.user_name }
    }))
  },

  // salas privadas (dm:a-b) donde esta el usuario, la mas reciente primero
  async findDirectRooms (userId) {
    // ojo: el id va como texto, si va como numero libsql lo manda como "2.0" y el LIKE no encuentra nada
    const id = String(userId)
    const { rows } = await db.execute({
      sql: `SELECT room FROM chat_messages
            WHERE room LIKE 'dm:' || ? || '-%' OR room LIKE 'dm:%-' || ?
            GROUP BY room
            ORDER BY MAX(id) DESC`,
      args: [id, id]
    })
    return rows.map(row => row.room)
  },

  // borrado "tipo WhatsApp": el mensaje se queda en la conversacion marcado como eliminado,
  // pero su texto se borra de la base. Solo si lo escribio ese usuario.
  // Devuelve su sala, o null si no se borro
  async deleteOwn ({ id, userId }) {
    const { rows } = await db.execute({
      sql: `UPDATE chat_messages SET content = '', deleted_at = datetime('now')
            WHERE id = ? AND user_id = ? AND deleted_at IS NULL
            RETURNING room`,
      args: [id, userId]
    })
    return rows[0]?.room ?? null
  }
})
