const ErrorHttp = require("../../../compartido/ErrorHttp");

/**
 * Valida el correo de quien se une a un grupo (POST /grupos/:id/unirse).
 */
function validateMember(req, _res, next) {
  const { correo } = req.body ?? {};

  if (typeof correo !== "string" || correo.trim() === "") {
    throw new ErrorHttp(400, "Datos inválidos", ["correo es obligatorio"]);
  }
  next();
}

module.exports = validateMember;
