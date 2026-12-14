// API JSON de la agenda. Se monta en src/app.js:
//   app.use('/api/noticias/agenda', require('./modulos/publicaciones/agenda'));
const express = require('express');
const controlador = require('./controladores/agenda.controlador');
const validarEvento = require('./middlewares/validarEvento');

const router = express.Router();

router.get('/', controlador.listar);
router.post('/', validarEvento, controlador.crear);
router.delete('/:id', controlador.eliminar);

module.exports = router;
