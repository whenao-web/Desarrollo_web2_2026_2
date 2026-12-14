const ErrorHttp = require("../../../compartido/ErrorHttp");

/**
 * Valida los datos de un grupo estudiantil antes de llegar al controlador (POST /grupos).
 * nombre es obligatorio; carrera_id es opcional, pero si llega debe ser un número entero.
 */
function validateGroup(req, _res, next) {
  const errores = [];
  const { nombre, carrera_id } = req.body ?? {};

  if (typeof nombre !== "string" || nombre.trim() === "") {
    errores.push("nombre es obligatorio");
  }
  if (carrera_id != null && !Number.isInteger(carrera_id)) {
    errores.push("carrera_id debe ser un número entero");
  }

  if (errores.length > 0) {
    throw new ErrorHttp(400, "Datos inválidos", errores);
  }
  next();
}

module.exports = validateGroup;
