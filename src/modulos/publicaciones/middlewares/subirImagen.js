const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const EXTENSIONES_PERMITIDAS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
};

const almacenamiento = multer.diskStorage({
  destination: path.join(__dirname, '../publico/subidas'),
  filename: (solicitud, archivo, siguiente) => {
    // Nombre único; la extensión sale del tipo MIME, no del nombre original
    siguiente(null, crypto.randomUUID() + EXTENSIONES_PERMITIDAS[archivo.mimetype]);
  }
});

const subir = multer({
  storage: almacenamiento,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (solicitud, archivo, siguiente) => {
    if (!EXTENSIONES_PERMITIDAS[archivo.mimetype]) {
      return siguiente(new Error('Solo se permiten imágenes JPG, PNG o WEBP'));
    }
    siguiente(null, true);
  }
});

const recibirUnaImagen = subir.single('imagen');

// Si falla la subida, no corta la petición: deja el error en la solicitud
// para que el controlador lo muestre en la vista.
function recibirImagen(solicitud, respuesta, siguiente) {
  recibirUnaImagen(solicitud, respuesta, (error) => {
    if (error) {
      solicitud.errorSubida =
        error.code === 'LIMIT_FILE_SIZE' ? 'La imagen supera los 5 MB' : error.message;
    }
    siguiente();
  });
}

module.exports = recibirImagen;
