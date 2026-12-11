// Página del grupo 4: publicaciones de la comunidad y agenda.

document.querySelector('#hero').insertAdjacentHTML('beforeend', aCargo([
  'Andrés Ceballos', 'Luis Jhair Lucumí', 'José David Bolaños', 'Edwin Urbano', 'Juan Camilo López', 'Angie García',
]));

const fechaLarga = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });

function cuando(texto) {
  const fecha = new Date(texto);
  return Number.isNaN(fecha.getTime()) ? '' : fechaLarga.format(fecha);
}

// Solo se muestran imágenes guardadas en el mismo servidor (empiezan por /).
function imagen(ruta) {
  return typeof ruta === 'string' && ruta.startsWith('/')
    ? `<img src="${escapar(ruta)}" alt="" style="width:100%;max-height:320px;object-fit:cover;border-radius:10px;margin-bottom:14px">`
    : '';
}

function tarjetaPublicacion(p) {
  return `
    <article class="tarjeta">
      ${imagen(p.imagen)}
      <span class="etiqueta">${escapar(p.rol || 'Comunidad')}</span>
      <h3 style="margin-top:10px">${escapar(p.titulo)}</h3>
      <p>${escapar(p.contenido)}</p>
      <p class="meta">${escapar(p.autor)} · ${cuando(p.creado_en || p.fechaCreacion)}</p>
    </article>`;
}

async function cargarPublicaciones() {
  const caja = document.querySelector('#publicaciones');
  caja.innerHTML = cargando('Cargando publicaciones…');
  const r = await pedir('/api/publicaciones');
  if (!r.ok) {
    caja.innerHTML = mensajeSegun(r, 'GET /api/publicaciones', 'grupo 4')
      + '<p class="meta" style="margin-top:10px">Mientras tanto, las publicaciones se ven en la página del grupo: <a href="/publicaciones" style="color:var(--verde);font-weight:700">/publicaciones</a>.</p>';
    return;
  }
  caja.innerHTML = r.datos.map(tarjetaPublicacion).join('') || '<div class="estado">Todavía no hay publicaciones.</div>';
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

async function cargarAgenda() {
  const caja = document.querySelector('#agenda');
  caja.innerHTML = cargando();
  const r = await pedir('/api/noticias/agenda');
  if (!r.ok) return (caja.innerHTML = mensajeSegun(r, 'GET /api/noticias/agenda', 'grupo 4'));

  caja.innerHTML = r.datos.map((evento) => {
    const [, mes, dia] = String(evento.fecha).split('-');
    return `
      <div class="mini">
        <div class="fecha"><b>${escapar(dia)}</b><small>${MESES[Number(mes) - 1] || ''}</small></div>
        <div><h4>${escapar(evento.titulo)}</h4><p>${escapar(evento.lugar || '')}</p></div>
      </div>`;
  }).join('') || '<p class="meta">No hay eventos programados.</p>';
}

cargarPublicaciones();
cargarAgenda();
