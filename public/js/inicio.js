// Página de inicio: saludo, estado de cada módulo, agenda y ofertas recientes.

const MODULOS = [
  {
    id: 'carreras', grupo: 'Grupo 1', titulo: 'Carreras y grupos', url: '/carreras.html',
    texto: 'Los programas de la UTAP y los grupos estudiantiles.',
    revisar: async () => {
      const r = await pedir('/api/carreras');
      return r.ok ? contar(r.datos.length, 'carrera', 'carreras') : null;
    },
  },
  {
    id: 'chat', grupo: 'Grupo 2', titulo: 'Chat y mensajes', url: '/chat/',
    texto: 'Canal general, canal por carrera y mensajes directos en tiempo real.',
    revisar: async () => 'En tiempo real',
  },
  {
    id: 'empleos', grupo: 'Grupo 3', titulo: 'Empleos y prácticas', url: '/empleos.html',
    texto: 'Ofertas, prácticas y monitorías, con postulación en línea.',
    revisar: async () => {
      const r = await pedir('/api/empleos');
      return r.ok ? contar(listaDeEmpleos(r.datos).length, 'oferta', 'ofertas') : null;
    },
  },
  {
    id: 'noticias', grupo: 'Grupo 4', titulo: 'Noticias y agenda', url: '/noticias.html',
    texto: 'Publicaciones de la comunidad y la agenda de eventos.',
    revisar: async () => {
      const r = await pedir('/api/publicaciones');
      return r.ok ? contar(r.datos.length, 'publicación', 'publicaciones') : null;
    },
  },
  {
    id: 'login', grupo: 'Grupo 5', titulo: 'Autenticación', url: '/login/',
    texto: 'Activar la cuenta e iniciar sesión con clave cifrada.',
    // Sin datos, el login responde 400. Si responde 404, la ruta aún no existe.
    revisar: async () => {
      const r = await pedir('/api/auth/login', { method: 'POST', body: '{}' });
      return r.status === 404 || r.status === 0 ? null : 'Listo';
    },
  },
];

// La API de empleos responde { total, empleos }; si cambia a un arreglo, también sirve.
function listaDeEmpleos(datos) {
  return Array.isArray(datos) ? datos : datos?.empleos || [];
}

function tarjetaModulo(m) {
  return `
    <a class="tarjeta modulo" href="${m.url}">
      <div class="cabeza">
        <span class="icono-grande">${icono(m.id)}</span>
        <span class="etiqueta" id="estado-${m.id}">Revisando…</span>
      </div>
      <div>
        <p class="meta" style="margin:0">${m.grupo}</p>
        <h3>${m.titulo}</h3>
        <p>${m.texto}</p>
      </div>
    </a>`;
}

async function pintarModulos() {
  document.querySelector('#modulos').innerHTML = MODULOS.map(tarjetaModulo).join('');

  // Las cinco revisiones van al mismo tiempo: no hay por qué esperar una para empezar otra.
  await Promise.all(MODULOS.map(async (m) => {
    const resultado = await m.revisar();
    const etiqueta = document.querySelector(`#estado-${m.id}`);
    etiqueta.textContent = resultado || 'Pendiente';
    if (!resultado) etiqueta.classList.add('aviso');
  }));
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

async function pintarAgenda() {
  const caja = document.querySelector('#agenda');
  caja.innerHTML = cargando();
  const r = await pedir('/api/noticias/agenda');
  if (!r.ok) return (caja.innerHTML = mensajeSegun(r, 'GET /api/noticias/agenda', 'grupo 4'));
  if (r.datos.length === 0) return (caja.innerHTML = '<p class="meta">No hay eventos programados.</p>');

  caja.innerHTML = r.datos.slice(0, 4).map((evento) => {
    const [, mes, dia] = String(evento.fecha).split('-');
    return `
      <div class="mini">
        <div class="fecha"><b>${escapar(dia)}</b><small>${MESES[Number(mes) - 1] || ''}</small></div>
        <div><h4>${escapar(evento.titulo)}</h4><p>${escapar(evento.lugar || '')}</p></div>
      </div>`;
  }).join('');
}

async function pintarOfertas() {
  const caja = document.querySelector('#ofertas');
  caja.innerHTML = cargando();
  const r = await pedir('/api/empleos');
  if (!r.ok) return (caja.innerHTML = mensajeSegun(r, 'GET /api/empleos', 'grupo 3'));

  const ofertas = listaDeEmpleos(r.datos).slice(0, 3);
  caja.innerHTML = ofertas.map((o) => `
    <div class="mini">
      <div class="fecha">${icono('empleos')}</div>
      <div><h4>${escapar(o.titulo)}</h4><p>${escapar(o.empresa)} · ${escapar(o.modalidad)}</p></div>
    </div>`).join('') || '<p class="meta">No hay ofertas publicadas.</p>';
}

const usuario = usuarioActual();
if (usuario) document.querySelector('#saludo').textContent = `¡Hola, ${usuario.name.split(' ')[0]}!`;

pintarModulos();
pintarAgenda();
pintarOfertas();
