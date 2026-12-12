// Valida los datos de una publicación antes de llegar al controlador de la API.
// Sin esta validación, una columna NOT NULL vacía terminaría en un 500.
const ErrorHttp = require('../../../compartido/ErrorHttp');
const { borrarImagen } = require('../utilidades/imagenes');

function esTextoVacio(valor) {
  return typeof valor !== 'string' || valor.trim() === '';
}

function validarPublicacion(req, res, next) {
  const errores = [];
  const { titulo, contenido, autor } = req.body ?? {};

  // Error de multer (tipo de archivo o tamaño), guardado por subirImagen
  if (req.errorSubida) errores.push(req.errorSubida);

  if (esTextoVacio(titulo)) errores.push('titulo es obligatorio');
  else if (titulo.trim().length > 120) errores.push('titulo no puede pasar de 120 caracteres');
  if (esTextoVacio(contenido)) errores.push('contenido es obligatorio');
  if (esTextoVacio(autor)) errores.push('autor es obligatorio');

  if (errores.length > 0) {
    // Si llegó una imagen con datos inválidos, no se deja huérfana en el disco
    if (req.file) borrarImagen(req.file.filename);
    throw new ErrorHttp(400, 'Datos inválidos', errores);
  }
  next();
}

module.exports = validarPublicacion;
