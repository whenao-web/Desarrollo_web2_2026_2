// Ejecuta una consulta SQL en la base de datos del proyecto y muestra el resultado.
//
//   npm run sql -- "SELECT name FROM sqlite_master WHERE type = 'table'"
//   npm run sql -- "SELECT * FROM eventos"
//
// Usa la misma conexión que el servidor (src/db.js), así que ve los mismos datos.
const db = require('../src/db');

async function main() {
  const consulta = process.argv.slice(2).join(' ').trim();
  if (!consulta) {
    console.log('Uso: npm run sql -- "SELECT * FROM tabla"');
    return;
  }
  const resultado = await db.execute(consulta);
  if (resultado.columns.length > 0) {
    console.table(resultado.rows.map((fila) => ({ ...fila })));
  } else {
    console.log(`Listo. Filas afectadas: ${resultado.rowsAffected}`);
  }
}

main().catch((error) => {
  console.error('Error:', error.message);
  process.exitCode = 1;
});
