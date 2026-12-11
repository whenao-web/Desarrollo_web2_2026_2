// Trae ofertas reales desde la API de Jooble (agrega ofertas de muchos portales de empleo)
// y las guarda en EmpleoService. La clave va en la variable de entorno JOOBLE_API_KEY.
// Pedir clave gratis en: https://jooble.org/api/about

const empleoService = require("./EmpleoService");

const quitarHtml = (texto = "") =>
  texto.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

// "1.500.000 - 2.000.000 COP" -> 1500000 (toma el primer número; 0 si no hay)
const leerSalario = (texto = "") => {
  const primero = String(texto).match(/\d[\d.,]*/);
  return primero ? Number(primero[0].replace(/[.,]/g, "")) || 0 : 0;
};

const detectarTipo = (titulo = "") => {
  const t = titulo.toLowerCase();
  if (t.includes("pasant")) return "pasantia";
  if (t.includes("pr\u00e1ctic") || t.includes("practic") || t.includes("aprendiz")) return "practica";
  return "empleo";
};

class JoobleService {
  async importar({ q, ciudad } = {}) {
    const clave = require("../../../config").joobleApiKey;
    if (!clave) throw new Error("Falta la variable de entorno JOOBLE_API_KEY");

    // Las claves de Jooble son por país: se prueba la de Colombia y luego la general
    let respuesta;
    for (const host of ["co.jooble.org", "jooble.org"]) {
      respuesta = await fetch(`https://${host}/api/${clave}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keywords: q || "practicante", location: ciudad || "Cali" }),
      });
      if (respuesta.ok) break;
    }

    if (!respuesta.ok) throw new Error(`Jooble respondió con error ${respuesta.status}`);

    const { jobs = [] } = await respuesta.json();

    let nuevas = 0;
    for (const oferta of jobs) {
      // Evita duplicar si ya se import\u00f3 antes
      if (empleoService.empleos.some((e) => e.url && e.url === oferta.link)) continue;

      empleoService.crear({
        titulo: quitarHtml(oferta.title),
        empresa: oferta.company || "Empresa no indicada",
        descripcion: quitarHtml(oferta.snippet) || "Ver detalle en la oferta original",
        tipo: detectarTipo(oferta.title),
        ciudad: oferta.location || ciudad || "Cali",
        salario: leerSalario(oferta.salary),
        contacto: oferta.link,
        fuente: "jooble",
        url: oferta.link,
      });
      nuevas++;
    }

    return { encontradas: jobs.length, importadas: nuevas };
  }
}

module.exports = new JoobleService();
