// Configuración del proyecto: el único archivo que lee las variables de entorno.
// Copie .env.example como .env y cambie los valores que necesite.
require('dotenv').config({ quiet: true });

const config = {
  puerto: Number(process.env.PORT) || 3000,
  db: {
    // Sin .env se usa un archivo local: el proyecto arranca sin crear cuentas.
    url: process.env.DB_URL || 'file:datos/utap.db',
    authToken: process.env.DB_TOKEN || undefined,
  },
  joobleApiKey: process.env.JOOBLE_API_KEY || '',
};

module.exports = config;
