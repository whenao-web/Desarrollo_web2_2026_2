// Módulo de carreras (grupo de Carreras). Se monta en /api/carreras.
// Viene del repositorio CARRERAS: se conservan sus archivos y su estructura.
const express = require("express");

const CareerMemoryRepository = require("./controller/career-memory-repository.js");
const createCareerRouter = require("./routes/careers.js");
const validateCareer = require("./middleware/validate-career.js");
const errorHandler = require("./middleware/error-handler.js");

const router = express.Router();

// Una sola instancia guarda las carreras mientras el servidor esté encendido.
const careerRepository = new CareerMemoryRepository();

// Antes de llegar al router de carreras pasa por el middleware validateCareer.
router.use("/", validateCareer, createCareerRouter({ careerRepository }));

// Los errores de este módulo se responden con su propio formato.
router.use(errorHandler);

module.exports = router;
