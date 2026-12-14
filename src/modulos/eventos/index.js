// Módulo de recursos. Se monta en src/app.js:
//   app.use('/api/recursos', require('./modulos/recursos'));
const express = require('express');
const controlador = require('./eventos.controlador');

const router = express.Router();

router.get('/', controlador.listar);
router.get('/:id', controlador.obtener);
router.post('/', controlador.crear);
router.put('/:id', controlador.actualizar);
router.delete('/:id', controlador.eliminar);

module.exports = router;

