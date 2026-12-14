// Controlador de la agenda (/api/noticias/agenda).
const ErrorHttp = require('../../../compartido/ErrorHttp');
const Agenda = require('../modelos/agenda.modelo');
const registrar = require('../utilidades/registro');

async function buscarOFallar(id) {
  const evento = Number.isInteger(Number(id)) ? await Agenda.buscarPorId(Number(id)) : undefined;
  if (!evento) {
    throw new ErrorHttp(404, 'Evento no encontrado');
  }
  return evento;
}

async function listar(req, res) {
  res.status(200).json(await Agenda.listar());
}

async function crear(req, res) {
  const { fecha, titulo, lugar, autor } = req.body;
  const nuevo = await Agenda.crear({
    fecha: fecha.trim(),
    titulo: titulo.trim(),
    lugar: typeof lugar === 'string' && lugar.trim() !== '' ? lugar.trim() : null,
    autor: autor.trim(),
  });
  res.status(201).json(nuevo);
}

// Solo quien creó el evento puede cancelarlo. Mientras no haya rutas protegidas
// con token (grupo 5), el autor llega en el cuerpo ({ "autor": "..." }) o en ?autor=.
async function eliminar(req, res) {
  const evento = await buscarOFallar(req.params.id);
  const autor = String(req.body?.autor ?? req.query.autor ?? '').trim();
  if (!evento.autor || evento.autor !== autor) {
    throw new ErrorHttp(403, 'Solo quien creó el evento puede cancelarlo');
  }
  await Agenda.eliminar(evento.id);
  registrar(evento.autor, 'canceló el evento', `${evento.id} "${evento.titulo}" (${evento.fecha})`);
  res.status(204).end();
}

module.exports = { listar, crear, eliminar };
