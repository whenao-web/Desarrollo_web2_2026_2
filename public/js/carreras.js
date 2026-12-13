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
  pintarOpcionesCarrera();
}

// Las carreras también son las opciones del formulario para crear un grupo.
function pintarOpcionesCarrera() {
  const opciones = carreras.map((c) => `<option value="${escapar(c.id)}">${escapar(c.nombre)}</option>`).join('');
  formGrupo.carrera_id.innerHTML = `<option value="">Sin carrera</option>${opciones}`;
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
      ${g.carrera ? `<p class="meta">${escapar(g.carrera)}</p>` : ''}
      <p class="meta">${escapar(contar(g.miembros, 'miembro', 'miembros'))}</p>
      <button class="boton" style="margin-top:12px" data-accion="unirse" data-id="${escapar(g.id)}" data-nombre="${escapar(g.nombre)}">Unirme</button>
      <button class="boton secundario" style="margin-top:12px" data-accion="borrar" data-id="${escapar(g.id)}" data-nombre="${escapar(g.nombre)}">Borrar</button>
    </article>`).join('');

  caja.querySelectorAll('button[data-accion="unirse"]').forEach((boton) => {
    boton.addEventListener('click', () => abrirUnirse(boton.dataset));
  });
  caja.querySelectorAll('button[data-accion="borrar"]').forEach((boton) => {
    boton.addEventListener('click', () => borrarGrupo(boton.dataset));
  });
}

// Muestra el mensaje que manda la API: los "detalles" del 400 o el "error" del 404 y el 409.
function avisarError(r, porDefecto) {
  const detalle = r.datos?.detalles || [r.datos?.error || porDefecto];
  avisar(detalle.join('. '), 'error');
}

// ---- Crear grupo ---------------------------------------------------------
const ventanaGrupo = document.querySelector('#ventana-grupo');
const formGrupo = document.querySelector('#form-grupo');

document.querySelector('#crear-grupo').addEventListener('click', () => ventanaGrupo.showModal());

formGrupo.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const datos = {
    nombre: formGrupo.nombre.value.trim(),
    descripcion: formGrupo.descripcion.value.trim() || null,
    carrera_id: formGrupo.carrera_id.value ? Number(formGrupo.carrera_id.value) : null,
  };

  const r = await pedir('/api/carreras/grupos', { method: 'POST', body: JSON.stringify(datos) });

  if (r.status === 201) {
    avisar('¡Grupo creado!');
    ventanaGrupo.close();
    formGrupo.reset();
    cargarGrupos();
  } else {
    avisarError(r, 'No se pudo crear el grupo');
  }
});

// ---- Unirse a un grupo ---------------------------------------------------
const ventanaUnirse = document.querySelector('#ventana-unirse');
const formUnirse = document.querySelector('#form-unirse');
let grupoElegido = null;

function abrirUnirse({ id, nombre }) {
  // Unirse necesita un usuario: sin sesión, se va a iniciar sesión.
  const usuario = usuarioActual();
  if (!usuario) return location.assign('/login/');

  grupoElegido = id;
  document.querySelector('#unirse-titulo').textContent = `Unirme a ${nombre}`;
  document.querySelector('#unirse-usuario').textContent = `Entras como ${usuario.name}.`;
  ventanaUnirse.showModal();
}

formUnirse.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const datos = { correo: formUnirse.correo.value.trim() };

  const r = await pedir(`/api/carreras/grupos/${encodeURIComponent(grupoElegido)}/unirse`, {
    method: 'POST',
    body: JSON.stringify(datos),
  });

  if (r.status === 201) {
    avisar('¡Te uniste al grupo!');
    ventanaUnirse.close();
    formUnirse.reset();
    cargarGrupos(); // cambia el número de miembros
    return;
  }

  // 409 (ya es miembro), 404 (el grupo ya no existe) o 400: el mensaje es el de la API.
  avisarError(r, 'No se pudo unir al grupo');
  if (r.status === 404) {
    ventanaUnirse.close();
    cargarGrupos();
  }
});

// ---- Borrar un grupo -----------------------------------------------------
async function borrarGrupo({ id, nombre }) {
  if (!confirm(`¿Borrar el grupo "${nombre}"? También se borran sus miembros.`)) return;

  const r = await pedir(`/api/carreras/grupos/${encodeURIComponent(id)}`, { method: 'DELETE' });

  if (r.status === 204) {
    avisar('Grupo borrado.');
  } else {
    avisarError(r, 'No se pudo borrar el grupo'); // 404: el mensaje es el de la API
  }
  cargarGrupos();
}

// Los botones "Cancelar" cierran su ventana.
document.querySelectorAll('[data-cerrar]').forEach((boton) => {
  boton.addEventListener('click', () => boton.closest('dialog').close());
});

cargarCarreras();
cargarGrupos();
