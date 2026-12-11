// Middlewares de cierre: van AL FINAL de app.js, después de todos los módulos.
const ErrorHttp = require('./ErrorHttp');

// 404: ninguna ruta respondió.
function rutaNoEncontrada(req, res) {
  res.status(404).json({ error: `No existe la ruta ${req.method} ${req.originalUrl}` });
}

// Manejador de errores: Express lo reconoce porque recibe CUATRO parámetros.
function manejadorErrores(err, req, res, next) {
  // Errores esperados: los lanzamos nosotros con un código definido.
  if (err instanceof ErrorHttp) {
    const cuerpo = { error: err.message };
    if (err.detalles) cuerpo.detalles = err.detalles;
    return res.status(err.status).json(cuerpo);
  }

  // JSON mal escrito en el body.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
  }

  // Errores de otros módulos que traen su propio código (por ejemplo error.status = 404).
  if (Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: err.message });
  }

  // Cualquier otro error es un fallo nuestro: se registra y se responde 500.
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
}

module.exports = { rutaNoEncontrada, manejadorErrores };
