const usuarioSQL = `SELECT u.id, u.name, u.career_id AS careerId, c.name AS careerName
  FROM users u JOIN careers c ON c.id = u.career_id`;

module.exports = function repositorio(db) {
  return {
    async iniciar() {
      // El chat crea users antes de montar este módulo.
      try {
        await db.execute('ALTER TABLE users ADD COLUMN password_hash TEXT');
      } catch (error) {
        if (!/duplicate column name: password_hash/i.test(error.message)) throw error;
      }
      await db.execute(`CREATE TABLE IF NOT EXISTS sesiones (
        token TEXT PRIMARY KEY NOT NULL,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        creado_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`);
    },

    async buscar(correo) {
      const { rows } = await db.execute({
        sql: 'SELECT id, password_hash FROM users WHERE email = ? COLLATE NOCASE',
        args: [correo],
      });
      return rows[0];
    },

    async activar(id, hash) {
      // Evita sobrescribir una clave si dos solicitudes llegan al mismo tiempo.
      const resultado = await db.execute({
        sql: 'UPDATE users SET password_hash = ? WHERE id = ? AND password_hash IS NULL',
        args: [hash, id],
      });
      return resultado.rowsAffected === 1;
    },

    async crearSesion(token, id) {
      await db.batch([
        { sql: "DELETE FROM sesiones WHERE user_id = ? OR creado_en <= datetime('now', '-1 hour')", args: [id] },
        { sql: 'INSERT INTO sesiones (token, user_id) VALUES (?, ?)', args: [token, id] },
      ], 'write');
    },

    async usuarioSesion(token) {
      const { rows } = await db.execute({
        sql: usuarioSQL + ` JOIN sesiones s ON s.user_id = u.id
          WHERE s.token = ? AND s.creado_en > datetime('now', '-1 hour')`,
        args: [token],
      });
      return rows[0];
    },

    async cerrar(token) {
      await db.execute({ sql: 'DELETE FROM sesiones WHERE token = ?', args: [token] });
    },
  };
};
