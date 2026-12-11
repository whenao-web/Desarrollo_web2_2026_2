const fs = require('fs');
const path = require('path');
const Publicacion = require('../modelos/publicacion.modelo');

function borrarImagen(nombreArchivo) {
  if (!nombreArchivo) return;
  fs.unlink(path.join(__dirname, '../publico/subidas', nombreArchivo), () => {});
}

function dibujarInicio(respuesta, { error = '', valores = {}, estado = 200 } = {}) {
  respuesta.status(estado).render('inicio', {
    publicaciones: Publicacion.listarPublicaciones(),
    error,
    valores
  });
}

function mostrarInicio(solicitud, respuesta) {
  dibujarInicio(respuesta);
}

function crearPublicacion(solicitud, respuesta) {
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

  Publicacion.crearPublicacion({
    titulo: titulo.trim(),
    contenido: contenido.trim(),
    autor: autor.trim(),
    rol: rol === 'Profesor' ? 'Profesor' : 'Estudiante',
    imagen: nombreImagen
  });

  respuesta.redirect(solicitud.baseUrl || '/');
}

function eliminarPublicacion(solicitud, respuesta) {
  const publicacion = Publicacion.buscarPublicacion(solicitud.params.id);
  if (!publicacion) return respuesta.redirect(solicitud.baseUrl || '/');

  // Simulado: solo el autor puede borrar (luego se valida con la sesión real)
  if (publicacion.autor !== (solicitud.body.autor || '').trim()) {
    return respuesta.status(403).send('Solo el autor puede eliminar esta publicación');
  }

  borrarImagen(publicacion.imagen);
  Publicacion.eliminarPublicacion(publicacion.id);
  respuesta.redirect(solicitud.baseUrl || '/');
}

module.exports = { mostrarInicio, crearPublicacion, eliminarPublicacion };
