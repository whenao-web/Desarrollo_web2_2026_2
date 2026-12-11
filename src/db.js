// Una sola conexión a la base de datos (libSQL / Turso) para todo el proyecto.
// Hoy solo la usa el chat; la próxima sesión los demás módulos guardan aquí sus datos.
const { createClient } = require('@libsql/client');
const config = require('./config');

const db = createClient(config.db);

module.exports = db;
