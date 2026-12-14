// Rutas de la sección Empleos: /api/empleos
// Cada ruta es async y usa await con el servicio. Los errores se lanzan con ErrorHttp
// y Express 5 los lleva solo al manejador central (src/compartido/errores.js).

const express = require("express");
const ErrorHttp = require("../../../compartido/ErrorHttp");
const empleoService = require("../services/EmpleoService");
const joobleService = require("../services/JoobleService");
const { validarEmpleo, validarPostulacion } = require("../middlewares/validar");

const router = express.Router();

// Busca la oferta o lanza 404
async function buscarEmpleoOFallar(id) {
  const empleo = await empleoService.buscarPorId(id);
  if (!empleo) {

    throw new ErrorHttp(404, `No existe la oferta con id ${id}`);
  }
  return empleo;
}

// GET /api/empleos  -> todas las ofertas
// Filtros: ?tipo=practica  ?programa=Tecnología en Desarrollo de Sistemas Informáticos  ?modalidad=remoto  ?q=web
router.get("/", async (req, res) => {
  const empleos = await empleoService.listar(req.query);
  res.status(200).json({ total: empleos.length, empleos });
});

// POST /api/empleos/importar -> trae ofertas reales desde la API externa (Jooble)
// Body opcional: { "q": "desarrollador", "ciudad": "Cali" }
router.post("/importar", async (req, res) => {
  const { q, ciudad } = req.body ?? {};

  try {
    res.status(201).json(await joobleService.importar({ q, ciudad }));
  } catch (error) {
    throw new ErrorHttp(502, error.message);
  }
});

// GET /api/empleos/:id -> una oferta
router.get("/:id", async (req, res) => {
  res.status(200).json(await buscarEmpleoOFallar(req.params.id));
});

// POST /api/empleos -> publicar una oferta
router.post("/", validarEmpleo, async (req, res) => {
  res.status(201).json(await empleoService.crear(req.body));
});


// PUT /api/empleos/:id -> editar una oferta
router.put("/:id", validarEmpleo, async (req, res) => {
  await buscarEmpleoOFallar(req.params.id);
  res.status(200).json(await empleoService.actualizar(req.params.id, req.body ?? {}));
});

// DELETE /api/empleos/:id -> borrar una oferta (204 sin cuerpo)
router.delete("/:id", async (req, res) => {
  await buscarEmpleoOFallar(req.params.id);
  await empleoService.eliminar(req.params.id);
  res.status(204).end();
});

// POST /api/empleos/:id/postulaciones -> un estudiante se postula
router.post("/:id/postulaciones", validarPostulacion, async (req, res) => {

  await buscarEmpleoOFallar(req.params.id);

  const postulacion = await empleoService.postular(req.params.id, req.body);
  if (!postulacion) {
    throw new ErrorHttp(409, "Ya te postulaste a esta oferta");
  }

  res.status(201).json({ mensaje: "Postulación enviada", postulacion });
});

// GET /api/empleos/:id/postulaciones -> ver quiénes se postularon (para quien publicó)
// Antes se quedaba cargando: la ruta nunca respondía cuando la oferta sí existía.
router.get("/:id/postulaciones", async (req, res) => {
  await buscarEmpleoOFallar(req.params.id);
  const postulaciones = await empleoService.listarPostulaciones(req.params.id);
  res.status(200).json({ total: postulaciones.length, postulaciones });

});

module.exports = router;