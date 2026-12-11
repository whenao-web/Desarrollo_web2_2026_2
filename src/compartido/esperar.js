// Devuelve una promesa que se cumple después de `ms` milisegundos.
// Sirve para SIMULAR la demora de una base de datos en los repositorios en memoria.
const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

module.exports = esperar;
