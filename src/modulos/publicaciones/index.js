// Módulo de publicaciones (grupo de Publicaciones). Se monta en /publicaciones.
// Usa vistas EJS (vistas/) y sus archivos estáticos (publico/) bajo el mismo prefijo.
const path = require('path');
const express = require('express');
const rutasPublicaciones = require('./rutas/publicaciones.rutas');

const enrutador = express.Router();

enrutador.use(express.urlencoded({ extended: false }));
enrutador.use(express.static(path.join(__dirname, 'publico'), { redirect: false }));
enrutador.use('/', rutasPublicaciones);

module.exports = enrutador;
