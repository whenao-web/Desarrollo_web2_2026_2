// Controlador de carreras: recibe la petición, usa el repositorio y responde.
// Express 5 lleva solo los errores (también los de funciones async) al manejador central.
const ErrorHttp = require("../../compartido/ErrorHttp");

/**
 * Crea las funciones que atienden las rutas de carreras.
 * Recibe los repositorios por parámetro: el controlador no sabe dónde están los datos.
 * @param {Object} options
 * @param {Object} options.careerRepository - Repositorio de carreras.
 * @param {Object} options.groupRepository - Repositorio de grupos (para no borrar carreras con grupos).
 */
function createCareerController({ careerRepository, groupRepository }) {
  // El 404 se escribe una sola vez: obtener, actualizar y eliminar la reutilizan.
  async function buscarOFallar(id) {
    const carrera = await careerRepository.getById(Number(id));
    if (!carrera) {
      throw new ErrorHttp(404, "Carrera no encontrada");
    }
    return carrera;
  }

  async function listar(_req, res) {
    res.status(200).json(await careerRepository.getAll());
  }

  async function obtener(req, res) {
    res.status(200).json(await buscarOFallar(req.params.id));
  }

  async function buscarPorNombre(req, res) {
    res.status(200).json(await careerRepository.getByName(req.params.nombre));
  }

  async function buscarPorNivel(req, res) {
    res.status(200).json(await careerRepository.getByLevel(req.params.nivel));
  }

  async function crear(req, res) {
    const nueva = await careerRepository.create(req.body);
    if (!nueva) {
      throw new ErrorHttp(409, "Ya existe una carrera con ese nombre");
    }
    res.status(201).json(nueva);
  }

  async function actualizar(req, res) {
    await buscarOFallar(req.params.id);
    const actualizada = await careerRepository.update(Number(req.params.id), req.body);
    if (!actualizada) {
      throw new ErrorHttp(409, "Ya existe una carrera con ese nombre");
    }
    res.status(200).json(actualizada);
  }

  async function eliminar(req, res) {
    const carrera = await buscarOFallar(req.params.id);
    if ((await groupRepository.countByCareer(carrera.id)) > 0) {
      throw new ErrorHttp(409, "La carrera tiene grupos estudiantiles y no se puede eliminar");
    }
    await careerRepository.delete(carrera.id);
    res.status(204).end();
  }

  return { listar, obtener, buscarPorNombre, buscarPorNivel, crear, actualizar, eliminar };
}

module.exports = createCareerController;
