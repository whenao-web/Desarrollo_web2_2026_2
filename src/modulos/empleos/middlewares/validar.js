// Validaciones antes de llegar a la base de datos: si algo falta, 400 con la lista de errores.
// Sin esto, una columna NOT NULL vacía terminaría en un 500.
const ErrorHttp = require("../../../compartido/ErrorHttp");
const Empleo = require("../models/Empleo");

function validarEmpleo(req, res, next) {
  const errores = Empleo.validar(req.body ?? {});

  if (errores.length > 0) {
    throw new ErrorHttp(400, "Datos inválidos", errores);
  }
  next();
}

function validarPostulacion(req, res, next) {
  const errores = [];

  const { nombre, correo } = req.body ?? {};

  if (typeof nombre !== "string" || nombre.trim() === "") {
    errores.push("El nombre es obligatorio");
  }
  if (typeof correo !== "string" || !/^\S+@\S+\.\S+$/.test(correo)) {
    errores.push("El correo es obligatorio y debe ser válido");
  }

  if (errores.length > 0) {
    throw new ErrorHttp(400, "Datos inválidos", errores);
  }
  next();
}

module.exports = { validarEmpleo, validarPostulacion };