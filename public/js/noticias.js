// Página del grupo 4: publicaciones de la comunidad y agenda.

document.querySelector('#hero').insertAdjacentHTML('beforeend', aCargo([
  'Andrés Ceballos', 'Luis Jhair Lucumí', 'José David Bolaños', 'Edwin Urbano', 'Juan Camilo López', 'Angie García',
]));

// El usuario con sesión (lo guarda el login del grupo 5). null si no hay sesión.
const usuario = usuarioActual();

const fechaLarga = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });

function cuando(texto) {
  const fecha = new Date(texto);
  return Number.isNaN(fecha.getTime()) ? '' : fechaLarga.format(fecha);
}

// Texto del error que devolvió la API: la lista de "detalles" (400) o el "error" (403, 404...).
function mensajeDeError(r) {
  if (r.status === 0) return 'El servidor no respondió. ¿Está corriendo npm run dev?';
  const detalles = r.datos?.detalles;
  if (Array.isArray(detalles) && detalles.length > 0) return detalles.join(' · ');
  return r.datos?.error || `La API respondió ${r.status}`;
}

function mostrarError(caja, texto) {
  caja.textContent = texto; // textContent: el mensaje nunca se interpreta como HTML
  caja.hidden = !texto;
}

// ---- Publicaciones -----

// Solo se muestran imágenes guardadas en el mismo servidor (empiezan por /).
function imagen(ruta) {
  return typeof ruta === 'string' && ruta.startsWith('/')
    ? `<img src="${escapar(ruta)}" alt="" style="width:100%;max-height:320px;object-fit:cover;border-radius:10px;margin-bottom:14px">`
    : '';
}

// El botón "Borrar" aparece solo en las publicaciones del usuario con sesión.
function esMia(p) {
  return Boolean(usuario) && p.autor === usuario.name;
}

function tarjetaPublicacion(p) {
  const borrar = esMia(p)
    ? `<button class="boton peligro" type="button" data-borrar="${escapar(p.id)}">Borrar</button>`
    : '';
  return `
    <article class="tarjeta">
      ${imagen(p.imagen)}
      <div class="cabeza-publicacion">
        <span class="etiqueta">${escapar(p.rol || 'Comunidad')}</span>
        ${borrar}
      </div>
      <h3 style="margin-top:10px">${escapar(p.titulo)}</h3>
      <p>${escapar(p.contenido)}</p>
      <p class="meta">${escapar(p.autor)} · ${escapar(cuando(p.creado_en))}</p>
    </article>`;
}

// silencioso: para la actualización automática.
let ultimasPublicaciones = '';

async function cargarPublicaciones({ silencioso = false } = {}) {
  const caja = document.querySelector('#publicaciones');
  if (!silencioso) caja.innerHTML = cargando('Cargando publicaciones…');
  const r = await pedir('/api/publicaciones');
  if (!r.ok) {
    if (!silencioso) caja.innerHTML = mensajeSegun(r, 'GET /api/publicaciones', 'grupo 4');
    return;
  }
  const html = r.datos.map(tarjetaPublicacion).join('') || '<div class="estado">Todavía no hay publicaciones.</div>';
  if (silencioso && html === ultimasPublicaciones) return;
  ultimasPublicaciones = html;
  caja.innerHTML = html;
}

// Publicar: con sesión se muestra el formulario; sin sesión, el enlace a /login/.
const formularioPublicacion = document.querySelector('#formulario-publicacion');
const errorPublicacion = document.querySelector('#error-publicacion');

if (usuario) {
  formularioPublicacion.hidden = false;
  document.querySelector('#publicando-como').textContent = `Publicas como ${usuario.name}`;
} else {
  document.querySelector('#publicar-sin-sesion').hidden = false;
}

async function enviarFormData(url, formData) {
  try {
    const respuesta = await fetch(url, { method: 'POST', body: formData });
    const datos = await respuesta.json().catch(() => null);
    return { ok: respuesta.ok, status: respuesta.status, datos };
  } catch {
    return { ok: false, status: 0, datos: null };
  }
}

formularioPublicacion.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  // La sesión pudo cerrarse en otra pestaña
  if (!usuarioActual()) return location.assign('/login/');

  const datos = new FormData(formularioPublicacion);
  datos.set('autor', usuario.name); // el autor es el usuario con sesión, no lo escribe nadie
  datos.set('rol', 'Estudiante');
  // Sin archivo elegido, el navegador manda un "archivo" vacío: se quita
  if (!datos.get('imagen')?.size) datos.delete('imagen');

  const boton = formularioPublicacion.querySelector('button[type="submit"]');
  boton.disabled = true;
  const r = await enviarFormData('/api/publicaciones', datos);
  boton.disabled = false;

  if (!r.ok) return mostrarError(errorPublicacion, mensajeDeError(r));

  mostrarError(errorPublicacion, '');
  formularioPublicacion.reset();
  avisar('Noticia publicada');
  cargarPublicaciones();
});

// Borrar lo propio. Si la API responde 403 (no es el autor) se muestra su mensaje.
document.querySelector('#publicaciones').addEventListener('click', async (evento) => {
  const boton = evento.target.closest('[data-borrar]');
  if (!boton) return;
  if (!usuarioActual()) return location.assign('/login/');
  if (!confirm('¿Borrar esta publicación?')) return;

  boton.disabled = true;
  const r = await pedir(`/api/publicaciones/${encodeURIComponent(boton.dataset.borrar)}`, {
    method: 'DELETE',
    body: JSON.stringify({ autor: usuario.name }),
  });
  boton.disabled = false;

  if (!r.ok) return avisar(mensajeDeError(r), 'error');
  avisar('Publicación borrada');
  cargarPublicaciones();
});

// ---- Agenda ------

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

let ultimaAgenda = '';

async function cargarAgenda({ silencioso = false } = {}) {
  const caja = document.querySelector('#agenda');
  if (!silencioso) caja.innerHTML = cargando();
  const r = await pedir('/api/noticias/agenda');
  if (!r.ok) {
    if (!silencioso) caja.innerHTML = mensajeSegun(r, 'GET /api/noticias/agenda', 'grupo 4');
    return;
  }

  const html = r.datos.map((evento) => {
    const [, mes, dia] = String(evento.fecha).split('-');
    return `
      <div class="mini">
        <div class="fecha"><b>${escapar(dia)}</b><small>${MESES[Number(mes) - 1] || ''}</small></div>
        <div><h4>${escapar(evento.titulo)}</h4><p>${escapar(evento.lugar || '')}</p></div>
        ${esMia(evento)
          ? `<button class="boton peligro cancelar" type="button" data-cancelar="${escapar(evento.id)}" title="Cancelar evento">Cancelar</button>`
          : ''}
      </div>`;
  }).join('') || '<p class="meta">No hay eventos programados.</p>';
  if (silencioso && html === ultimaAgenda) return;
  ultimaAgenda = html;
  caja.innerHTML = html;
}

const formularioAgenda = document.querySelector('#formulario-agenda');
const errorAgenda = document.querySelector('#error-agenda');

// El calendario no deja elegir días que ya pasaron.
formularioAgenda.querySelector('[name="fecha"]').min =
  new Intl.DateTimeFormat('en-CA').format(new Date()); // hoy, como AAAA-MM-DD

// Agregar eventos: con sesión se muestra el formulario; sin sesión, el enlace a /login/.
if (usuario) {
  formularioAgenda.hidden = false;
} else {
  document.querySelector('#agenda-sin-sesion').hidden = false;
}

formularioAgenda.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  if (!usuarioActual()) return location.assign('/login/');
  const datos = Object.fromEntries(new FormData(formularioAgenda));
  datos.autor = usuario.name; // quien crea el evento es el usuario con sesión
  const boton = formularioAgenda.querySelector('button[type="submit"]');
  boton.disabled = true;
  const r = await pedir('/api/noticias/agenda', { method: 'POST', body: JSON.stringify(datos) });
  boton.disabled = false;

  if (!r.ok) return mostrarError(errorAgenda, mensajeDeError(r));

  mostrarError(errorAgenda, '');
  formularioAgenda.reset();
  avisar('Evento agregado a la agenda');
  cargarAgenda();
});

// Cancelar (borrar) un evento propio. Si no es el autor no le permitira eliminar
document.querySelector('#agenda').addEventListener('click', async (evento) => {
  const boton = evento.target.closest('[data-cancelar]');
  if (!boton) return;
  if (!usuarioActual()) return location.assign('/login/');
  if (!confirm('¿Cancelar este evento? Se borrará de la agenda.')) return;

  boton.disabled = true;
  const r = await pedir(`/api/noticias/agenda/${encodeURIComponent(boton.dataset.cancelar)}`, {
    method: 'DELETE',
    body: JSON.stringify({ autor: usuario.name }),
  });
  boton.disabled = false;

  if (!r.ok) return avisar(mensajeDeError(r), 'error');
  avisar('Evento cancelado');
  cargarAgenda();
});

// ---- Actualizacion automática ---------------------------------------------
// Cada 15 segundos vuelve a pedir las listas, para ver lo que otros publican,
// borran o cancelan sin recargar la página. Si la pestaña no está a la vista, espera.
const CADA_MS = 15000;

function actualizarEnSilencio() {
  if (document.hidden) return;
  cargarPublicaciones({ silencioso: true });
  cargarAgenda({ silencioso: true });
}

setInterval(actualizarEnSilencio, CADA_MS);
// Al volver a la pestaña, se actualiza enseguida
document.addEventListener('visibilitychange', actualizarEnSilencio);

cargarPublicaciones();
cargarAgenda();
