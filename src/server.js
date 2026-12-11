// Arranque: crea el servidor HTTP, socket.io (tiempo real) y la aplicación.
const http = require('node:http');
const { Server } = require('socket.io');

const config = require('./config');
const db = require('./db');
const crearApp = require('./app');

async function iniciar() {
  // El servidor HTTP se crea antes que la app porque el chat necesita `io`.
  // socket.io atiende /socket.io/ y le pasa todo lo demás a la app.
  let app;
  const servidor = http.createServer((req, res) => app(req, res));
  const io = new Server(servidor);

  app = await crearApp({ io, db });

  servidor.listen(config.puerto, () => {
    console.log(`Red social UTAP en http://localhost:${config.puerto}`);
  });
}

iniciar().catch((error) => {
  console.error('No se pudo iniciar el servidor:', error);
  process.exit(1);
});
