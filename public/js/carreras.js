// Página del grupo 1: carreras y grupos estudiantiles.

document.querySelector('#hero').insertAdjacentHTML('beforeend', aCargo([
  'Daniel López', 'Juan Esteban García', 'Santiago Ramírez', 'Luis Ángel Orozco', 'Laura Camila Salazar',
]));

let carreras = [];
let nivelElegido = 'Todos';

function tarjetaCarrera(c) {
  return `
    <article class="tarjeta">
      <span class="etiqueta">${escapar(c.nivel || 'Programa')}</span>
      <h3 style="margin-top:10px">${escapar(c.nombre)}</h3>
      <p>${escapar(c.descripcion || '')}</p>
      <p class="meta">${escapar(c.titulo || '')}${c.snies ? ` · SNIES ${escapar(c.snies)}` : ''}</p>
      ${/^https?:\/\//.test(c.url || "") ? `<p class="meta"><a href="${escapar(c.url)}" target="_blank" rel="noopener" style="color:var(--azul);font-weight:700">Ver en utap.edu.co →</a></p>` : ''}
    </article>`;
}

function pintarCarreras() {
  const visibles = nivelElegido === 'Todos' ? carreras : carreras.filter((c) => c.nivel === nivelElegido);
  document.querySelector('#carreras').innerHTML = visibles.map(tarjetaCarrera).join('');
}

// Un botón por cada nivel que aparece en los datos (Técnico, Tecnológico, ...).
function pintarFiltros() {
  const niveles = ['Todos', ...new Set(carreras.map((c) => c.nivel).filter(Boolean))];
  const caja = document.querySelector('#niveles');
  caja.innerHTML = niveles.map((n) =>
    `<button class="chip ${n === nivelElegido ? 'activo' : ''}" data-nivel="${escapar(n)}">${escapar(n)}</button>`
  ).join('');
  caja.querySelectorAll('button').forEach((boton) => {
    boton.addEventListener('click', () => {
      nivelElegido = boton.dataset.nivel;
      pintarFiltros();
      pintarCarreras();
    });
  });
}

async function cargarCarreras() {
  const caja = document.querySelector('#carreras');
  caja.innerHTML = cargando('Cargando carreras…');
  const r = await pedir('/api/carreras');
  if (!r.ok) return (caja.innerHTML = mensajeSegun(r, 'GET /api/carreras', 'grupo 1'));

  carreras = r.datos;
  document.querySelector('#total-carreras').textContent = contar(carreras.length, 'carrera', 'carreras');
  pintarFiltros();
  pintarCarreras();
}

async function cargarGrupos() {
  const caja = document.querySelector('#grupos');
  caja.innerHTML = cargando('Cargando grupos…');
  const r = await pedir('/api/carreras/grupos');
  // Mientras no exista la ruta, /grupos cae en /:id y responde 404.
  if (!r.ok || !Array.isArray(r.datos)) return (caja.innerHTML = mensajeSegun(r, 'GET /api/carreras/grupos', 'grupo 1'));
  if (r.datos.length === 0) return (caja.innerHTML = '<div class="estado">Todavía no hay grupos. ¡Cree el primero!</div>');

  caja.innerHTML = r.datos.map((g) => `
    <article class="tarjeta">
      <span class="etiqueta celeste">Grupo</span>
      <h3 style="margin-top:10px">${escapar(g.nombre)}</h3>
      <p>${escapar(g.descripcion || '')}</p>
    </article>`).join('');
}

cargarCarreras();
cargarGrupos();
