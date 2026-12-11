// Lógica de la sección Empleos: guardar, buscar, editar, borrar ofertas y recibir postulaciones.
// Los datos viven en memoria: al reiniciar el servidor vuelven las ofertas de ejemplo.

const Empleo = require("../models/Empleo");

class EmpleoService {
  constructor() {
    this.empleos = [];
    this.siguienteId = 1;

    this.crear({
      titulo: "Práctica profesional en desarrollo web",
      empresa: "TecnoCali S.A.S.",
      descripcion: "Apoyo en el desarrollo de aplicaciones web con JavaScript. Requisito: estar en 7.° semestre o superior.",
      tipo: "practica",
      programa: "Ingeniería de Software",
      modalidad: "hibrido",
      salario: 1423500,
      contacto: "talento@tecnocali.com",
    });

    this.crear({
      titulo: "Monitoría de Programación I",
      empresa: "Facultad de Ingeniería",
      descripcion: "Acompañar a estudiantes de primer semestre en talleres de lógica de programación. Promedio mínimo 4.0.",
      tipo: "monitoria",
      programa: "Ingeniería de Software",
      modalidad: "presencial",
      salario: 0,
      contacto: "facultad.ingenieria@universidad.edu.co",
    });

    this.crear({
      titulo: "Auxiliar de soporte TI medio tiempo",
      empresa: "Servicios Andinos",
      descripcion: "Soporte a usuarios, instalación de equipos y redes básicas. Horario compatible con clases.",
      tipo: "empleo",
      programa: "Todos",
      modalidad: "presencial",
      salario: 1800000,
      contacto: "rrhh@serviciosandinos.co",
    });
  }

  // Filtros opcionales: tipo, programa, modalidad y texto (busca en título, empresa y descripción)
  listar({ tipo, programa, modalidad, q } = {}) {
    return this.empleos
      .filter((e) => {
        if (tipo && e.tipo !== tipo) return false;

        if (
          programa &&
          e.programa !== "Todos" &&
          e.programa.toLowerCase() !== programa.toLowerCase()
        ) {
          return false;
        }

        if (modalidad && e.modalidad !== modalidad) return false;

        if (q) {
          const texto = `${e.titulo} ${e.empresa} ${e.descripcion}`.toLowerCase();

          if (!texto.includes(q.toLowerCase())) return false;
        }

        return true;
      })
      .map((e) => this.resumen(e));
  }

  // En la lista no mostramos los datos de quienes se postularon, solo cuántos son
  resumen(empleo) {
    const { postulaciones, ...datos } = empleo;

    return {
      ...datos,
      totalPostulaciones: postulaciones.length
    };
  }

  buscarPorId(id) {
    return this.empleos.find((e) => e.id === Number(id));
  }

  crear(datos) {
    const empleo = new Empleo({
      ...datos,
      id: this.siguienteId++
    });

    this.empleos.push(empleo);

    return empleo;
  }

  actualizar(id, datos) {
    const empleo = this.buscarPorId(id);

    if (!empleo) return null;

    const {
      id: _id,
      postulaciones: _p,
      fechaPublicacion: _f,
      ...cambios
    } = datos; // estos no se editan

    Object.assign(empleo, cambios);

    return empleo;
  }

  eliminar(id) {
    const posicion = this.empleos.findIndex((e) => e.id === Number(id));

    if (posicion === -1) return false;

    this.empleos.splice(posicion, 1);

    return true;
  }

  // Un estudiante se postula a una oferta
  postular(id, { nombre, correo, programa }) {
    const empleo = this.buscarPorId(id);

    if (!empleo) return { error: "no-existe" };

    if (empleo.postulaciones.some((p) => p.correo === correo)) {
      return { error: "repetida" };
    }

    const postulacion = {
      nombre,
      correo,
      programa: programa || "",
      fecha: new Date().toISOString().slice(0, 10)
    };

    empleo.postulaciones.push(postulacion);

    return { postulacion };
  }
}

module.exports = new EmpleoService();