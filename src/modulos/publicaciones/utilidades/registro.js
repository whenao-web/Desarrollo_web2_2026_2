// Registro (log) en la terminal de npm run dev: quién borró qué, con fecha y hora.
//   [13/12/2026, 10:41:07 p. m.] Ana Gómez borró la publicación 5 "Prueba"
const formatoFecha = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'short',
  timeStyle: 'medium',
  timeZone: 'America/Bogota',
});

function registrar(usuario, accion, que) {
  console.log(`[${formatoFecha.format(new Date())}] ${usuario} ${accion} ${que}`);
}

module.exports = registrar;
