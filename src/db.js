// Una sola conexión a la base de datos (libSQL / Turso) para todo el proyecto.
// Todos los módulos guardan aquí sus datos: const db = require('../../db');
const { createClient } = require('@libsql/client');
const config = require('./config');

const db = createClient(config.db);

module.exports = db;
