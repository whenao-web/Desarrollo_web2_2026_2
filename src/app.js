// La aplicación Express: aquí se conectan los módulos de la red social.
// Cada grupo trabaja dentro de src/modulos/<su-modulo> y solo toca este archivo
// para montar su módulo (una línea).
const path = require('node:path');
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');

const { rutaNoEncontrada, manejadorErrores } = require('./compartido/errores');

const MODULOS = path.join(__dirname, 'modulos');

async function crearApp({ io, db }) {
  const app = express();

  // strict: /chat y /chat/ no son lo mismo (el chat usa rutas relativas)
  app.set('strict routing', true);

  // Vistas EJS (las usa el módulo de publicaciones)
  app.set('view engine', 'ejs');
  app.set('views', [path.join(MODULOS, 'publicaciones', 'vistas')]);

  app.use(morgan('dev'));
  app.use(cors());
  app.use(express.json());

  // El front "Campus UTAP" (public/): una página por módulo
  app.use(express.static(path.join(__dirname, '..', 'public')));

  // Bienvenida de la API: lista lo que ofrece cada módulo
  app.get('/api', (req, res) => {
    res.json({
      mensaje: 'API de la red social universitaria UTAP',
      modulos: {
        carreras: '/api/carreras',
        empleos: '/api/empleos',
        publicaciones: '/api/publicaciones',
        agenda: '/api/noticias/agenda',
        chat: '/chat/',
        login: '/login/ y /api/auth',
      },
    });
  });

  // ---- Módulos ----------------------------------------------------------
  app.use('/api/carreras', require('./modulos/carreras'));

  app.use('/api/empleos', require('./modulos/empleos'));
  app.use('/empleos', express.static(path.join(MODULOS, 'empleos', 'publico')));

  app.use('/publicaciones', require('./modulos/publicaciones'));
  app.use('/api/publicaciones', require('./modulos/publicaciones/api'));
  app.use('/api/noticias/agenda', require('./modulos/publicaciones/agenda'));

  app.use('/login', express.static(path.join(MODULOS, 'login', 'publico')));

  // El chat está escrito con módulos ES (import/export): se carga con import()
  const { createChat } = await import('./modulos/chat/index.js');
  app.get('/chat', (req, res) => res.redirect('/chat/'));
  app.use('/chat', await createChat({ io, db }));
  app.use('/api/auth', await require('./modulos/auth').crearAuth(db));

  app.use('/api/eventos', require('./modulos/eventos'));

  // ---- Cierre: siempre al final -------------------------------------------
  app.use(rutaNoEncontrada);
  app.use(manejadorErrores);

  return app;
}

module.exports = crearApp;
