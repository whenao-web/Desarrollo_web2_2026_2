// Controlador de la API JSON de publicaciones (/api/publicaciones).
// Express 5 lleva solo los errores (también los de funciones async) al manejador.
const ErrorHttp = require('../../../compartido/ErrorHttp');
const Publicacion = require('../modelos/publicacion.modelo');
const { borrarImagen, rutaPublica } = require('../utilidades/imagenes');
const registrar = require('../utilidades/registro');

// La API entrega la imagen con su ruta pública (/publicaciones/subidas/...)
function aJson(publicacion) {
  return { ...publicacion, imagen: rutaPublica(publicacion.imagen) };
}

async function buscarOFallar(id) {
  // Un id que no es número (por ejemplo /api/publicaciones/abc) tampoco existe
  const publicacion = Number.isInteger(Number(id))
    ? await Publicacion.buscarPublicacion(Number(id))
    : undefined;
  if (!publicacion) {
    throw new ErrorHttp(404, 'Publicación no encontrada');
  }
  return publicacion;
}

// Mientras no exista el login real (grupo 5), el autor llega en el cuerpo
// ({ "autor": "..." }) o en la URL (?autor=...).
function autorDeLaPeticion(req) {
  return String(req.body?.autor ?? req.query.autor ?? '').trim();
}

function verificarAutor(publicacion, req, accion) {
  if (publicacion.autor !== autorDeLaPeticion(req)) {
    throw new ErrorHttp(403, `Solo el autor puede ${accion} esta publicación`);
  }
}

async function listar(req, res) {
  const publicaciones = await Publicacion.listarPublicaciones();
  res.status(200).json(publicaciones.map(aJson));
}

async function obtener(req, res) {
  res.status(200).json(aJson(await buscarOFallar(req.params.id)));
}

async function crear(req, res) {
  const { titulo, contenido, autor, rol } = req.body;
  const nueva = await Publicacion.crearPublicacion({
    titulo: titulo.trim(),
    contenido: contenido.trim(),
    autor: autor.trim(),
    rol: rol === 'Profesor' ? 'Profesor' : 'Estudiante',
    imagen: req.file ? req.file.filename : null,
  });
  res.status(201).json(aJson(nueva));
}

async function actualizar(req, res) {
  const publicacion = await buscarOFallar(req.params.id);
  verificarAutor(publicacion, req, 'editar');
  const actualizada = await Publicacion.actualizarPublicacion(publicacion.id, {
    titulo: req.body.titulo.trim(),
    contenido: req.body.contenido.trim(),
  });
  res.status(200).json(aJson(actualizada));
}

async function eliminar(req, res) {
  const publicacion = await buscarOFallar(req.params.id);
  verificarAutor(publicacion, req, 'eliminar');
  await Publicacion.eliminarPublicacion(publicacion.id);
  borrarImagen(publicacion.imagen);
  registrar(publicacion.autor, 'borró la publicación', `${publicacion.id} "${publicacion.titulo}"`);
  res.status(204).end();
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
