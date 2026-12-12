// Valida un evento de la agenda: fecha (AAAA-MM-DD) y titulo son obligatorios.
const ErrorHttp = require('../../../compartido/ErrorHttp');

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

function validarEvento(req, res, next) {
  const errores = [];
  const { fecha, titulo, lugar } = req.body ?? {};

  if (typeof fecha !== 'string' || fecha.trim() === '') {
    errores.push('fecha es obligatoria');
  } else if (!FORMATO_FECHA.test(fecha.trim()) || Number.isNaN(Date.parse(fecha.trim()))) {
    errores.push('fecha debe tener el formato AAAA-MM-DD');
  }
  if (typeof titulo !== 'string' || titulo.trim() === '') {
    errores.push('titulo es obligatorio');
  }
  if (lugar !== undefined && lugar !== null && typeof lugar !== 'string') {
    errores.push('lugar debe ser texto');
  }

  if (errores.length > 0) {
    throw new ErrorHttp(400, 'Datos inválidos', errores);
  }
  next();
}

module.exports = validarEvento;
