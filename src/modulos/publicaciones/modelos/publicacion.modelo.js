// Modelo temporal: guarda en un archivo JSON.
// Cuando haya base de datos real, solo se reescribe este archivo.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RUTA_ARCHIVO = path.join(__dirname, '../datos/publicaciones.json');

function leerPublicaciones() {
  try {
    return JSON.parse(fs.readFileSync(RUTA_ARCHIVO, 'utf8'));
  } catch {
    return [];
  }
}

function guardarPublicaciones(lista) {
  fs.writeFileSync(RUTA_ARCHIVO, JSON.stringify(lista, null, 2));
}

function listarPublicaciones() {
  return leerPublicaciones().sort(
    (a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion)
  );
}

function buscarPublicacion(id) {
  return leerPublicaciones().find((publicacion) => publicacion.id === id);
}

function crearPublicacion({ titulo, contenido, imagen, autor, rol }) {
  const lista = leerPublicaciones();
  const nuevaPublicacion = {
    id: crypto.randomUUID(),
    titulo,
    contenido,
    imagen: imagen || null,
    autor,
    rol,
    fechaCreacion: new Date().toISOString()
  };
  lista.push(nuevaPublicacion);
  guardarPublicaciones(lista);
  return nuevaPublicacion;
}

function eliminarPublicacion(id) {
  const lista = leerPublicaciones();
  guardarPublicaciones(lista.filter((publicacion) => publicacion.id !== id));
}

module.exports = {
  listarPublicaciones,
  buscarPublicacion,
  crearPublicacion,
  eliminarPublicacion
};
