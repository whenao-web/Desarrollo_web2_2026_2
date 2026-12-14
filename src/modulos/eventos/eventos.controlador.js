// Controlador de recursos: recibe la petición, usa el repositorio y responde.
// Express 5 lleva solo los errores (también los de funciones async) al manejador.
const ErrorHttp = require('../../compartido/ErrorHttp');
const repositorio = require('./eventos.repositorios');

async function buscarOFallar(id) {
  const recurso = await repositorio.buscarPorId(Number(id));
  if (!recurso) {
    throw new ErrorHttp(404, 'Recurso no encontrado');
  }
  return recurso;
}

async function listar(req, res) {
  res.status(200).json(await repositorio.listar());
}

async function obtener(req, res) {
  res.status(200).json(await buscarOFallar(req.params.id));
}

async function crear(req, res) {
  const nuevo = await repositorio.crear(req.body);
  res.status(201).json(nuevo);
}

async function actualizar(req, res) {
  await buscarOFallar(req.params.id);
  res.status(200).json(await repositorio.actualizar(Number(req.params.id), req.body));
}

async function eliminar(req, res) {
  await buscarOFallar(req.params.id);
  await repositorio.eliminar(Number(req.params.id));
  res.status(204).end();
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
