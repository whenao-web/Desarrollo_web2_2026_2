// Lógica de la sección Empleos con la base de datos del proyecto.
// Todo el SQL de las tablas empleos y postulaciones está aquí: las rutas solo llaman
// a estas funciones (todas async) y nunca escriben SQL.

const db = require("../../../db");
const Empleo = require("../models/Empleo");

// Ofertas de ejemplo: se cargan solo si la tabla está vacía.
// Los programas son los de la UTAP (tabla carreras / careers.json del grupo 1).
const EJEMPLOS = [
  {
    titulo: "Práctica profesional en desarrollo web",
    empresa: "TecnoCali S.A.S.",
    descripcion: "Apoyo en el desarrollo de aplicaciones web con JavaScript y bases de datos SQL. Requisito: estar en 4.° semestre o superior.",
    tipo: "practica",
    programa: "Tecnología en Desarrollo de Sistemas Informáticos",
    modalidad: "hibrido",
    salario: 1423500,
    contacto: "talento@tecnocali.com",
  },
  {
    titulo: "Monitoría de Programación I",
    empresa: "UTAP - Programa de Desarrollo de Sistemas Informáticos",
    descripcion: "Acompañar a estudiantes de primer semestre en talleres de lógica de programación. Promedio mínimo 4.0.",
    tipo: "monitoria",

    programa: "Tecnología en Desarrollo de Sistemas Informáticos",
    modalidad: "presencial",
    salario: 0,
    contacto: "sistemas@utap.edu.co",
  },
  {
    titulo: "Practicante de diseño gráfico y multimedia",
    empresa: "Agencia Creativa Pacífico",
    descripcion: "Diseño de piezas publicitarias y editoriales, retoque fotográfico, edición de video y preparación de artes finales.",
    tipo: "practica",
    programa: "Tecnología en Producción Gráfica",
    modalidad: "hibrido",
    salario: 1423500,
    contacto: "talento@creativapacifico.co",
  },
  {

    titulo: "Auxiliar de comercio exterior",
    empresa: "Logística Buenaventura S.A.S.",
    descripcion: "Apoyo en trámites de importación y exportación, documentos aduaneros y seguimiento de carga internacional.",
    tipo: "empleo",
    programa: "Tecnología en Comercio Exterior y Negocios Internacionales",
    modalidad: "presencial",
    salario: 1800000,
    contacto: "rrhh@logisticabuenaventura.co",
  },
  {
    titulo: "Asistente administrativo y financiero",
    empresa: "Distribuidora del Valle",
    descripcion: "Gestión de presupuestos, archivo, atención a proveedores y apoyo en procesos de nómina.",
    tipo: "practica",
    programa: "Tecnología en Gestión Administrativa y Financiera",
    modalidad: "presencial",

    salario: 1423500,
    contacto: "practicas@distrivalle.co",
  },
  {
    titulo: "Auxiliar administrativo remoto",
    empresa: "Servicios Empresariales Online",
    descripcion: "Apoyo administrativo y financiero 100 % remoto: facturación, seguimiento de pagos y reportes en hojas de cálculo.",
    tipo: "empleo",
    programa: "Tecnología en Gestión Administrativa y Financiera (Virtual)",
    modalidad: "remoto",
    salario: 1600000,
    contacto: "empleo@seonline.co",
  },
  {
    titulo: "Auxiliar contable (práctica)",
    empresa: "Contadores Asociados del Pacífico",

    descripcion: "Registro de facturas, conciliaciones bancarias y apoyo en declaraciones tributarias.",
    tipo: "practica",
    programa: "Tecnología en Gestión Contable y Financiera",
    modalidad: "presencial",
    salario: 1423500,
    contacto: "practicas@contadorespacifico.co",
  },
  {
    titulo: "Pasante en seguridad y salud en el trabajo",
    empresa: "Constructora Andina",
    descripcion: "Inspecciones de seguridad en obra, matriz de riesgos laborales y apoyo en capacitaciones de la normativa SST.",
    tipo: "pasantia",
    programa: "Tecnología en Gestión de la Seguridad y Salud en el Trabajo",
    modalidad: "presencial",
    salario: 1423500,
    contacto: "sst@constructoraandina.co",

  },
  {
    titulo: "Practicante de producción industrial",
    empresa: "Alimentos del Cauca S.A.",
    descripcion: "Apoyo en control de procesos productivos, indicadores de planta y propuestas de mejora con herramientas tecnológicas.",
    tipo: "practica",
    programa: "Tecnología en Producción Industrial",
    modalidad: "presencial",
    salario: 1423500,
    contacto: "practicas@alimentoscauca.co",
  },
  {
    titulo: "Auxiliar de soporte TI medio tiempo",
    empresa: "Servicios Andinos",
    descripcion: "Soporte a usuarios, instalación de equipos y redes básicas. Horario compatible con clases.",
    tipo: "empleo",

    programa: "Todos",
    modalidad: "presencial",
    salario: 1800000,
    contacto: "rrhh@serviciosandinos.co",
  },
];

// Columnas que se pueden escribir (todas menos id y fecha_publicacion).
const COLUMNAS = [
  "titulo", "empresa", "descripcion", "tipo", "programa",
  "ciudad", "modalidad", "salario", "contacto", "fuente", "url",
];

// La consulta base: cada oferta con su total de postulaciones (COUNT).
const SELECT_EMPLEOS = `
  SELECT e.*, COUNT(p.id) AS totalPostulaciones
  FROM empleos e LEFT JOIN postulaciones p ON p.empleo_id = e.id`;

// Las tablas se crean una sola vez, al cargar el archivo. Cada función espera a que existan.

const tablasListas = (async () => {
  await db.execute(`CREATE TABLE IF NOT EXISTS empleos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    empresa TEXT NOT NULL,
    descripcion TEXT NOT NULL,
    tipo TEXT NOT NULL DEFAULT 'empleo',
    programa TEXT NOT NULL DEFAULT 'Todos',
    ciudad TEXT NOT NULL DEFAULT 'Cali',
    modalidad TEXT NOT NULL DEFAULT 'presencial',
    salario INTEGER NOT NULL DEFAULT 0,
    contacto TEXT,
    fuente TEXT NOT NULL DEFAULT 'interna',
    url TEXT,
    fecha_publicacion TEXT NOT NULL DEFAULT (date('now'))
  )`);


  await db.execute(`CREATE TABLE IF NOT EXISTS postulaciones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    empleo_id INTEGER NOT NULL REFERENCES empleos(id),
    nombre TEXT NOT NULL,
    correo TEXT NOT NULL,
    programa TEXT,
    creado_en TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (empleo_id, correo)
  )`);

  // Datos de ejemplo solo si la tabla está vacía
  const { rows } = await db.execute("SELECT COUNT(*) AS total FROM empleos");
  if (Number(rows[0].total) === 0) {
    for (const ejemplo of EJEMPLOS) await insertar(ejemplo);
  }

})();

// Convierte una fila de la base de datos en el objeto que responde la API.
function aOferta(fila) {
  if (!fila) return undefined;
  const { fecha_publicacion, totalPostulaciones, ...datos } = fila;
  return {
    ...datos,
    fechaPublicacion: fecha_publicacion,
    totalPostulaciones: Number(totalPostulaciones ?? 0),
  };
}

// INSERT sin esperar a tablasListas (lo usa también la carga de ejemplos).
async function insertar(datos) {
  const empleo = new Empleo(datos); // pone los valores por defecto

  const { rows } = await db.execute({
    sql: `INSERT INTO empleos (${COLUMNAS.join(", ")})
          VALUES (${COLUMNAS.map(() => "?").join(", ")}) RETURNING id`,
    args: COLUMNAS.map((columna) => empleo[columna] ?? null),
  });
  return Number(rows[0].id);
}

// Filtros opcionales: tipo, programa, modalidad y q (busca en título, empresa y descripción).
// Cada valor va como ? en args, nunca pegado al SQL.
async function listar({ tipo, programa, modalidad, q } = {}) {
  await tablasListas;

  const condiciones = [];
  const args = [];


  if (tipo) {
    condiciones.push("e.tipo = ?");
    args.push(tipo);
  }
  if (programa) {
    // Las ofertas para "Todos" aparecen en cualquier programa
    condiciones.push("(e.programa = 'Todos' OR e.programa = ? COLLATE NOCASE)");
    args.push(programa);
  }
  if (modalidad) {
    condiciones.push("e.modalidad = ?");
    args.push(modalidad);
  }
  if (q) {
    condiciones.push("(e.titulo || ' ' || e.empresa || ' ' || e.descripcion) LIKE ?");
    args.push(`%${q}%`);

  }

  const where = condiciones.length ? `WHERE ${condiciones.join(" AND ")}` : "";
  const { rows } = await db.execute({
    sql: `${SELECT_EMPLEOS} ${where} GROUP BY e.id ORDER BY e.id DESC`,
    args,
  });
  return rows.map(aOferta);
}

async function buscarPorId(id) {
  await tablasListas;
  const { rows } = await db.execute({
    sql: `${SELECT_EMPLEOS} WHERE e.id = ? GROUP BY e.id`,
    args: [Number(id)],
  });

  return aOferta(rows[0]);
}

// Para no importar dos veces la misma oferta de Jooble
async function existeUrl(url) {
  await tablasListas;
  const { rows } = await db.execute({ sql: "SELECT id FROM empleos WHERE url = ?", args: [url] });
  return rows.length > 0;
}

async function crear(datos) {
  await tablasListas;
  const id = await insertar(datos);
  return buscarPorId(id);
}


// Solo cambia los campos que llegan; id y fecha de publicación no se editan.
async function actualizar(id, datos) {
  await tablasListas;
  const actual = await buscarPorId(id);
  if (!actual) return undefined;

  const cambiar = COLUMNAS.filter((columna) => datos[columna] !== undefined);
  if (cambiar.length > 0) {
    await db.execute({
      sql: `UPDATE empleos SET ${cambiar.map((c) => `${c} = ?`).join(", ")} WHERE id = ?`,
      args: [...cambiar.map((c) => (c === "salario" ? Number(datos[c]) || 0 : datos[c])), Number(id)],
    });
  }
  return buscarPorId(id);
}


// Devuelve true si borró la oferta. Primero se borran sus postulaciones (por el REFERENCES).
async function eliminar(id) {
  await tablasListas;
  const [, resultado] = await db.batch([
    { sql: "DELETE FROM postulaciones WHERE empleo_id = ?", args: [Number(id)] },
    { sql: "DELETE FROM empleos WHERE id = ?", args: [Number(id)] },
  ], "write");
  return resultado.rowsAffected > 0;
}

// Un estudiante se postula. Si ya se había postulado, la base de datos lo impide
// con UNIQUE (empleo_id, correo) y devolvemos null para que la ruta responda 409.
async function postular(id, { nombre, correo, programa = null }) {
  await tablasListas;
  try {
    const { rows } = await db.execute({

      sql: `INSERT INTO postulaciones (empleo_id, nombre, correo, programa)
            VALUES (?, ?, ?, ?) RETURNING *`,
      args: [Number(id), nombre, correo.toLowerCase(), programa],
    });
    return rows[0];
  } catch (error) {
    if (String(error.message).includes("UNIQUE")) return null;
    throw error;
  }
}

async function listarPostulaciones(id) {
  await tablasListas;
  const { rows } = await db.execute({
    sql: "SELECT * FROM postulaciones WHERE empleo_id = ? ORDER BY id",
    args: [Number(id)],

  });
  return rows;
}

module.exports = {
  listar,
  buscarPorId,
  existeUrl,
  crear,
  actualizar,
  eliminar,
  postular,
  listarPostulaciones,
};