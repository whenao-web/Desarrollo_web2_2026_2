// Módulo de carreras y grupos estudiantiles (grupo 1). Se monta en /api/carreras.
// Los datos se guardan en la base de datos del proyecto (src/db.js).
// Los errores (ErrorHttp) los responde el manejador central de src/compartido/errores.js.
const CareerSqlRepository = require("./repositories/career-sql-repository.js");
const GroupSqlRepository = require("./repositories/group-sql-repository.js");
const createCareerRouter = require("./routes/careers.js");

// El router recibe los repositorios por parámetro: pasar de memoria a la base de datos
// fue cambiar CareerMemoryRepository por CareerSqlRepository en esta línea.
const careerRepository = new CareerSqlRepository();
const groupRepository = new GroupSqlRepository();

module.exports = createCareerRouter({ careerRepository, groupRepository });
