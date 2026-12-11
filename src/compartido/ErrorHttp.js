// ErrorHttp: un error que además sabe con qué código HTTP responder.
//
//   throw new ErrorHttp(404, 'Carrera no encontrada');
//   throw new ErrorHttp(400, 'Datos inválidos', ['Falta el nombre']);
//
// En Express 5 el error viaja solo (también desde funciones async) hasta
// manejadorErrores (compartido/errores.js), que arma la respuesta.

class ErrorHttp extends Error {
  constructor(status, mensaje, detalles) {
    super(mensaje);
    this.name = 'ErrorHttp';
    this.status = status;
    this.detalles = detalles; // opcional: lista de errores de validación
  }
}

module.exports = ErrorHttp;
