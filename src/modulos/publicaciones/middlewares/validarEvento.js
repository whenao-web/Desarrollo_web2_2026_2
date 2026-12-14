// Valida un evento de la agenda: fecha (AAAA-MM-DD), titulo y autor son obligatorios.
const ErrorHttp = require('../../../compartido/ErrorHttp');

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

// La fecha de hoy en Colombia, como texto AAAA-MM-DD (el formato en-CA es justo ese).
function hoyEnColombia() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
}

function validarEvento(req, res, next) {
  const errores = [];
  const { fecha, titulo, lugar, autor } = req.body ?? {};

  if (typeof fecha !== 'string' || fecha.trim() === '') {
    errores.push('fecha es obligatoria');
  } else if (!FORMATO_FECHA.test(fecha.trim()) || Number.isNaN(Date.parse(fecha.trim()))) {
    errores.push('fecha debe tener el formato AAAA-MM-DD');
  } else if (fecha.trim() < hoyEnColombia()) {
    // Con el formato AAAA-MM-DD, comparar los textos es comparar las fechas
    errores.push('la fecha no puede ser anterior a hoy');
  }
  if (typeof titulo !== 'string' || titulo.trim() === '') {
    errores.push('titulo es obligatorio');
  }
  if (typeof autor !== 'string' || autor.trim() === '') {
    errores.push('autor es obligatorio (inicia sesión)');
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
