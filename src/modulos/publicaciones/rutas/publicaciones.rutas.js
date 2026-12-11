const enrutador = require('express').Router();
const controlador = require('../controladores/publicaciones.controlador');
const recibirImagen = require('../middlewares/subirImagen');

enrutador.get('/', controlador.mostrarInicio);
enrutador.post('/', recibirImagen, controlador.crearPublicacion);
enrutador.post('/:id/eliminar', controlador.eliminarPublicacion);

module.exports = enrutador;
