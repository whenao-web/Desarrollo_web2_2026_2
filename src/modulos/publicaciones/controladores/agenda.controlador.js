// Controlador de la agenda (/api/noticias/agenda).
const Agenda = require('../modelos/agenda.modelo');

async function listar(req, res) {
  res.status(200).json(await Agenda.listar());
}

async function crear(req, res) {
  const { fecha, titulo, lugar } = req.body;
  const nuevo = await Agenda.crear({
    fecha: fecha.trim(),
    titulo: titulo.trim(),
    lugar: typeof lugar === 'string' && lugar.trim() !== '' ? lugar.trim() : null,
  });
  res.status(201).json(nuevo);
}

module.exports = { listar, crear };
