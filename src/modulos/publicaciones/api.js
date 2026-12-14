// API JSON de publicaciones. Se monta en src/app.js:
//   app.use('/api/publicaciones', require('./modulos/publicaciones/api'));
const express = require('express');
const controlador = require('./controladores/api.controlador');
const recibirImagen = require('./middlewares/subirImagen');
const validarPublicacion = require('./middlewares/validarPublicacion');

const router = express.Router();

router.get('/', controlador.listar);
router.get('/:id', controlador.obtener);
// POST acepta multipart/form-data (con el campo "imagen") o JSON sin imagen
router.post('/', recibirImagen, validarPublicacion, controlador.crear);
router.put('/:id', validarPublicacion, controlador.actualizar);
router.delete('/:id', controlador.eliminar);

module.exports = router;
