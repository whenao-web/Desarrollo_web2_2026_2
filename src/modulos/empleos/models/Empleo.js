// Clase que representa UNA oferta publicada en la sección "Empleos" de la red social.
class Empleo {
  static TIPOS = ["practica", "empleo", "monitoria", "pasantia"];

  constructor({ id, titulo, empresa, descripcion, tipo, programa, ciudad, modalidad, salario, contacto, fuente, url }) {
    this.id = id;
    this.titulo = titulo;
    this.empresa = empresa;                       // quién publica: empresa o dependencia de la universidad
    this.descripcion = descripcion;               // funciones y requisitos
    this.tipo = tipo || "empleo";                 // practica | empleo | monitoria | pasantia
    this.programa = programa || "Todos";          // carrera a la que va dirigida
    this.ciudad = ciudad || "Cali";
    this.modalidad = modalidad || "presencial";   // presencial | remoto | hibrido
    this.salario = Number(salario) || 0;          // 0 = a convenir
    this.contacto = contacto || "";
    this.fuente = fuente || "interna";            // "interna" o "jooble" (ofertas importadas)

    this.url = url || "";                         // enlace a la oferta original
    // La fecha de publicación la pone la base de datos (fecha_publicacion DEFAULT date('now'))
    // y las postulaciones viven en su propia tabla (postulaciones).
  }

  // Devuelve la lista de errores; si está vacía, los datos son válidos.
  static validar(datos) {
    const errores = ["titulo", "empresa", "descripcion"]
      .filter((campo) => !datos[campo])
      .map((campo) => `Falta el campo "${campo}"`);

    if (datos.tipo && !Empleo.TIPOS.includes(datos.tipo)) {
      errores.push(`El tipo debe ser uno de: ${Empleo.TIPOS.join(", ")}`);
    }

    return errores;

  }
}

module.exports = Empleo;