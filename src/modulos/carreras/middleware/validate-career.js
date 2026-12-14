const ErrorHttp = require("../../../compartido/ErrorHttp");

/**
 * Middleware que valida los datos de una carrera antes de llegar al controlador.
 * Se usa en POST y PUT. Si falta algo responde 400 con la lista de errores;
 * sin él, un nombre vacío llegaría a la base de datos y terminaría en 500.
 * @param {*} req
 * @param {*} _res
 * @param {Function} next
 */
function validateCareer(req, _res, next) {
  const errores = [];
  const { nombre, nivel } = req.body ?? {};

  if (typeof nombre !== "string" || nombre.trim() === "") {
    errores.push("nombre es obligatorio");
  }
  if (typeof nivel !== "string" || nivel.trim() === "") {
    errores.push("nivel es obligatorio");
  }

  if (errores.length > 0) {
    throw new ErrorHttp(400, "Datos inválidos", errores);
  }
  next();
}

module.exports = validateCareer;
