// Rutas de la sección Empleos: /api/empleos

const express = require("express");
const Empleo = require("../models/Empleo");
const empleoService = require("../services/EmpleoService");
const joobleService = require("../services/JoobleService");

const router = express.Router();

const noExiste = (res, id) =>
  res.status(404).json({ error: `No existe la oferta con id ${id}` });

// GET /api/empleos  -> todas las ofertas
// Filtros: ?tipo=practica  ?programa=Ingeniería de Software  ? modalidad=remoto  ?q=web
router.get("/", (req, res) => {
  const empleos = empleoService.listar(req.query);

  res.json({
    total: empleos.length,
    empleos
  });
});

// POST /api/empleos/importar -> trae ofertas reales desde la API externa (Jooble)
// Body opcional: { "q": "desarrollador", "ciudad": "Cali" }
router.post("/importar", async (req, res) => {
  try {
    const { q, ciudad } = req.body || {};
    const resultado = await joobleService.importar({ q, ciudad });

    res.status(201).json(resultado);
  } catch (error) {
    res.status(502).json({ error: error.message });
  }
});

// GET /api/empleos/:id -> una oferta
router.get("/:id", (req, res) => {
  const empleo = empleoService.buscarPorId(req.params.id);

  if (!empleo) return noExiste(res, req.params.id);

  res.json(empleoService.resumen(empleo));
});

// POST /api/empleos -> publicar una oferta
router.post("/", (req, res) => {
  const errores = Empleo.validar(req.body || {});

  if (errores.length > 0) {
    return res.status(400).json({ errores });
  }

  res.status(201).json(empleoService.crear(req.body));
});

// PUT /api/empleos/:id -> editar una oferta
router.put("/:id", (req, res) => {
  const actualizado = empleoService.actualizar(
    req.params.id,
    req.body || {}
  );

  if (!actualizado) return noExiste(res, req.params.id);

  res.json(empleoService.resumen(actualizado));
});

// DELETE /api/empleos/:id -> borrar una oferta
router.delete("/:id", (req, res) => {
  if (!empleoService.eliminar(req.params.id)) {
    return noExiste(res, req.params.id);
  }

  res.json({
    mensaje: `Oferta ${req.params.id} eliminada`
  });
});

// POST /api/empleos/:id/postulaciones -> un estudiante se postula
router.post("/:id/postulaciones", (req, res) => {
  const { nombre, correo } = req.body || {};

  if (!nombre || !correo) {
    return res.status(400).json({
      errores: ["Nombre y correo son obligatorios"]
    });
  }

  const resultado = empleoService.postular(
    req.params.id,
    req.body
  );

  if (resultado.error === "no-existe") {
    return noExiste(res, req.params.id);
  }

  if (resultado.error === "repetida") {
    return res.status(409).json({
      error: "Ya te postulaste a esta oferta"
    });
  }

  res.status(201).json({
    mensaje: "Postulación enviada",
    postulacion: resultado.postulacion
  });
});

// GET /api/empleos/:id/postulaciones -> ver quiénes se postularon (para quien publicó)
router.get("/:id/postulaciones", (req, res) => {
  const empleo = empleoService.buscarPorId(req.params.id);

  if (!empleo) return noExiste(res, req.params.id);
  });
module.exports = router;