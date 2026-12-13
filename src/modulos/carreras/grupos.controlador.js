// Controlador de grupos estudiantiles: recibe la petición, usa el repositorio y responde.
const ErrorHttp = require("../../compartido/ErrorHttp");

/**
 * Crea las funciones que atienden las rutas de /grupos.
 * @param {Object} options
 * @param {Object} options.groupRepository - Repositorio de grupos.
 * @param {Object} options.careerRepository - Repositorio de carreras (para revisar carrera_id).
 */
function createGroupController({ groupRepository, careerRepository }) {
  async function listar(_req, res) {
    res.status(200).json(await groupRepository.getAll());
  }

  async function crear(req, res) {
    const { carrera_id } = req.body;
    if (carrera_id != null && !(await careerRepository.getById(carrera_id))) {
      throw new ErrorHttp(404, "Carrera no encontrada");
    }
    res.status(201).json(await groupRepository.create(req.body));
  }

  async function unirse(req, res) {
    const grupo = await groupRepository.getById(Number(req.params.id));
    if (!grupo) {
      throw new ErrorHttp(404, "Grupo no encontrado");
    }

    // "Ana@utap.edu.co" y "ana@utap.edu.co" son el mismo correo.
    const correo = req.body.correo.trim().toLowerCase();
    const agregado = await groupRepository.addMember(grupo.id, correo);
    if (!agregado) {
      throw new ErrorHttp(409, "Ya es miembro de este grupo");
    }

    res.status(201).json({ grupo_id: grupo.id, correo });
  }

  // 204: se borró y no hay nada que devolver.
  async function eliminar(req, res) {
    const borrado = await groupRepository.delete(Number(req.params.id));
    if (!borrado) {
      throw new ErrorHttp(404, "Grupo no encontrado");
    }
    res.status(204).end();
  }

  return { listar, crear, unirse, eliminar };
}

module.exports = createGroupController;
