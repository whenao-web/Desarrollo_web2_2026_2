const express = require("express");
const createCareerController = require("../carreras.controlador.js");
const createGroupController = require("../grupos.controlador.js");
const validateCareer = require("../middleware/validate-career.js");
const validateGroup = require("../middleware/validate-group.js");
const validateMember = require("../middleware/validate-member.js");

/**
 * Crea el router de carreras y grupos estudiantiles de la UTAP.
 * Las rutas solo dicen qué función del controlador atiende cada petición.
 * @param {Object} options - Opciones para configurar el router.
 * @param {Object} options.careerRepository - Repositorio de carreras.
 * @param {Object} options.groupRepository - Repositorio de grupos estudiantiles.
 * @returns {Object} - Router configurado.
 */
function createCareerRouter({ careerRepository, groupRepository }) {
  const router = express.Router();
  const carreras = createCareerController({ careerRepository, groupRepository });
  const grupos = createGroupController({ groupRepository, careerRepository });

  router.get("/", carreras.listar);

  // Las rutas con texto fijo (grupos, nombre, nivel) van antes de /:id
  // para que Express no confunda "grupos" con un id.
  router.get("/grupos", grupos.listar);
  router.post("/grupos", validateGroup, grupos.crear);
  router.post("/grupos/:id/unirse", validateMember, grupos.unirse);
  router.delete("/grupos/:id", grupos.eliminar);

  router.get("/nombre/:nombre", carreras.buscarPorNombre);
  router.get("/nivel/:nivel", carreras.buscarPorNivel);

  router.get("/:id", carreras.obtener);
  router.post("/", validateCareer, carreras.crear);
  router.put("/:id", validateCareer, carreras.actualizar);
  router.delete("/:id", carreras.eliminar);

  return router;
}

module.exports = createCareerRouter;
