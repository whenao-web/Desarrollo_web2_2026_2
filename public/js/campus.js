// Campus UTAP: lo que comparten todas las páginas del front.
// - La barra de navegación y el pie de página.
// - pedir(): hace un fetch a la API y devuelve { ok, status, datos }.
// - escapar(): evita que un texto de la API se interprete como HTML.
// - Mensajes de estado: cargando, pendiente y error.

const ICONOS = {
  persona: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
  puerta: '<path d="M3 21h4V4l9-2v20l-9-1M16 4h4v17h2M12 12v1"/>',
  inicio: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  carreras: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  empleos: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/><path d="M3 13h18"/>',
  noticias: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  login: '<path d="M14 4h5v16h-5"/><path d="M10 16l4-4-4-4"/><path d="M14 12H4"/>',
};

function icono(nombre) {
  return `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[nombre] || ''}</svg>`;
}

// Páginas del menú. Chat y login son las páginas propias de esos grupos.
const PAGINAS = [
  { id: 'inicio', texto: 'Inicio', url: '/' },
  { id: 'carreras', texto: 'Carreras y grupos', url: '/carreras.html' },
  { id: 'chat', texto: 'Chat', url: '/chat/' },
  { id: 'empleos', texto: 'Empleos', url: '/empleos.html' },
  { id: 'noticias', texto: 'Noticias', url: '/noticias.html' },
];

// Escapa los caracteres especiales de HTML. Todo texto que venga de la API
// pasa por aquí antes de ponerlo en la página.
function escapar(texto) {
  return String(texto ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Petición a la API. Nunca lanza error: devuelve el código y los datos.
// status 0 significa que el servidor no respondió.
async function pedir(url, opciones = {}) {
  try {
    const respuesta = await fetch(url, {
      ...opciones,
      headers: { 'Content-Type': 'application/json', ...opciones.headers },
    });
    const datos = respuesta.status === 204 ? null : await respuesta.json().catch(() => null);
    return { ok: respuesta.ok, status: respuesta.status, datos };
  } catch {
    return { ok: false, status: 0, datos: null };
  }
}

// El usuario con sesión. Lo guarda el login (y hoy el chat) en sessionStorage.
function usuarioActual() {
  try {
    return JSON.parse(sessionStorage.getItem('utap-chat-user'));
  } catch {
    return null;
  }
}

// ---- Mensajes de estado --------------------------------------------------
function cargando(texto = 'Cargando…') {
  return `<div class="estado">${escapar(texto)}</div>`;
}

// Para una ruta que todavía no existe: dice qué grupo la construye.
function pendiente(ruta, grupo) {
  return `<div class="estado pendiente"><b>Pendiente</b>Esta sección se llena sola cuando exista <code>${escapar(ruta)}</code>. La construye el ${escapar(grupo)}.</div>`;
}

function falla(respuesta) {
  const detalle = respuesta.status === 0
    ? 'El servidor no respondió. ¿Está corriendo npm run dev?'
    : `La API respondió ${respuesta.status}: ${respuesta.datos?.error || 'error sin detalle'}`;
  return `<div class="estado error"><b>No se pudo cargar</b>${escapar(detalle)}</div>`;
}

// Elige el mensaje según la respuesta: 404 = la ruta aún no existe.
function mensajeSegun(respuesta, ruta, grupo) {
  return respuesta.status === 404 ? pendiente(ruta, grupo) : falla(respuesta);
}

function avisar(texto, tipo = '') {
  const aviso = document.createElement('div');
  aviso.className = `aviso-flotante ${tipo}`;
  aviso.setAttribute('role', 'status');
  aviso.textContent = texto;
  document.body.append(aviso);
  setTimeout(() => aviso.remove(), 3500);
}

// "1 oferta", "3 ofertas".
function contar(n, singular, plural) {
  return `${n} ${n === 1 ? singular : plural}`;
}

// Integrantes de un módulo, como chips en el banner.
function aCargo(nombres) {
  return `<div class="a-cargo">Módulo a cargo de: ${nombres.map((n) => `<span>${escapar(n)}</span>`).join('')}</div>`;
}

// ---- Barra y pie ---------------------------------------------------------
function pintarMarco() {
  const actual = document.body.dataset.pagina;
  const usuario = usuarioActual();

  const enlaces = PAGINAS.map((p) =>
    `<a href="${p.url}" class="${p.id === actual ? 'activo' : ''}">${icono(p.id)}${p.texto}</a>`
  ).join('');

  const cuenta = usuario
    ? `<div class="perfil">
        <button type="button" class="usuario" aria-expanded="false" aria-controls="opciones-cuenta">
          <span class="avatar" aria-hidden="true">${escapar(usuario.name.charAt(0))}</span>
          ${escapar(usuario.name.split(' ')[0])}
          <svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
        </button>
        <div id="opciones-cuenta" hidden>
          <button type="button" data-destino="/login/">${icono('persona')}Cambiar cuenta</button>
          <button type="button" data-destino="/" class="salir">${icono('puerta')}Cerrar sesión</button>
        </div>
      </div>`
    : `<a class="boton secundario" href="/login/">${icono('login')}Ingresar</a>`;

  document.body.insertAdjacentHTML('afterbegin', `
    <header class="topbar">
      <div class="topbar-interior">
        <a class="marca" href="/">
          <span class="marca-logo">U</span>
          <span><span class="marca-nombre">Campus UTAP</span><br><span class="marca-sub">Red universitaria</span></span>
        </a>
        <nav class="nav" aria-label="Módulos">${enlaces}</nav>
        ${cuenta}
      </div>
    </header>`);

  document.body.insertAdjacentHTML('beforeend', `
    <footer class="pie">
      Red social UTAP · Desarrollo Web II · Diseño basado en el Campus UTAP del profesor Julián David Núñez Franco
    </footer>`);
}

function prepararPerfil() {
  const perfil = document.querySelector('.topbar .perfil');
  if (!perfil) return;
  const boton = perfil.querySelector('.usuario');
  const opciones = perfil.querySelector('#opciones-cuenta');
  function abrir(visible) {
    opciones.hidden = !visible;
    boton.setAttribute('aria-expanded', String(visible));
  }
  boton.onclick = () => abrir(opciones.hidden);
  document.addEventListener('click', e => {
    if (!perfil.contains(e.target)) abrir(false);
  });
  perfil.addEventListener('focusout', e => {
    if (e.relatedTarget && !perfil.contains(e.relatedTarget)) abrir(false);
  });
  perfil.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      abrir(false);
      boton.focus();
    }
  });
  opciones.onclick = async e => {
    const accion = e.target.closest('[data-destino]');
    if (!accion) return;
    opciones.querySelectorAll('button').forEach(b => b.disabled = true);
    const token = sessionStorage.getItem('utap-token');
    if (token) {
      await pedir('/api/auth/logout', {
        method: 'POST', headers: { Authorization: 'Bearer ' + token }
      });
    }
    sessionStorage.removeItem('utap-token');
    sessionStorage.removeItem('utap-chat-user');
    location.replace(accion.dataset.destino);
  };
}

pintarMarco();
prepararPerfil();
window.addEventListener('pageshow', e => {
  if (e.persisted) location.reload();
});
