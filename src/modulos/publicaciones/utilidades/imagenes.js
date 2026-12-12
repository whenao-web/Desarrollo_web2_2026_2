// Utilidades para las imágenes que se suben a publico/subidas.
const fs = require('fs');
const path = require('path');

// Borra una imagen subida (si la publicación no se guardó o se eliminó)
function borrarImagen(nombreArchivo) {
  if (!nombreArchivo) return;
  fs.unlink(path.join(__dirname, '../publico/subidas', nombreArchivo), () => {});
}

// En la base de datos se guarda solo el nombre del archivo.
// La API responde la ruta pública, que es la que usa el front (empieza por /).
function rutaPublica(nombreArchivo) {
  return nombreArchivo ? `/publicaciones/subidas/${nombreArchivo}` : null;
}

module.exports = { borrarImagen, rutaPublica };
