// Controlador de las páginas EJS de /publicaciones (formulario y lista).
// El modelo ahora usa la base de datos: cada llamada lleva await.
const Publicacion = require('../modelos/publicacion.modelo');
const { borrarImagen } = require('../utilidades/imagenes');
const registrar = require('../utilidades/registro');

async function dibujarInicio(respuesta, { error = '', valores = {}, estado = 200 } = {}) {
  respuesta.status(estado).render('inicio', {
    publicaciones: await Publicacion.listarPublicaciones(),
    error,
    valores
  });
}

async function mostrarInicio(solicitud, respuesta) {
  await dibujarInicio(respuesta);
}

async function crearPublicacion(solicitud, respuesta) {
  const { titulo, contenido, autor, rol } = solicitud.body;
  const nombreImagen = solicitud.file ? solicitud.file.filename : null;

  if (solicitud.errorSubida) {
    return dibujarInicio(respuesta, {
      error: solicitud.errorSubida,
      valores: { titulo, contenido },
      estado: 400
    });
  }

  if (!titulo?.trim() || !contenido?.trim() || !autor?.trim()) {
    borrarImagen(nombreImagen);
    return dibujarInicio(respuesta, {
      error: 'Escribe tu nombre (arriba), el título y el contenido',
      valores: { titulo, contenido },
      estado: 400
    });
  }

  await Publicacion.crearPublicacion({
    titulo: titulo.trim(),
    contenido: contenido.trim(),
    autor: autor.trim(),
    rol: rol === 'Profesor' ? 'Profesor' : 'Estudiante',
    imagen: nombreImagen
  });

  respuesta.redirect(solicitud.baseUrl || '/');
}

async function eliminarPublicacion(solicitud, respuesta) {
  const id = Number(solicitud.params.id);
  const publicacion = Number.isInteger(id) ? await Publicacion.buscarPublicacion(id) : undefined;
  if (!publicacion) return respuesta.redirect(solicitud.baseUrl || '/');

  // Simulado: solo el autor puede borrar (luego se valida con la sesión real)
  if (publicacion.autor !== (solicitud.body.autor || '').trim()) {
    return respuesta.status(403).send('Solo el autor puede eliminar esta publicación');
  }

  await Publicacion.eliminarPublicacion(publicacion.id);
  borrarImagen(publicacion.imagen);
  registrar(publicacion.autor, 'borró la publicación', `${publicacion.id} "${publicacion.titulo}"`);
  respuesta.redirect(solicitud.baseUrl || '/');
}

module.exports = { mostrarInicio, crearPublicacion, eliminarPublicacion };
