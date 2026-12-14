const porId = id => document.getElementById(id);
const form = porId('loginForm');
const email = porId('username');
const clave = porId('password');
const repetir = porId('confirm');
const cambiar = porId('switchMode');
const enviar = porId('submitBtn');
const mostrar = porId('togglePassword');
const aviso = porId('formFeedback');
const token = sessionStorage.getItem('utap-token');
let activar = false;

function mensaje(texto, error = false) {
  aviso.textContent = texto;
  aviso.classList.toggle('visible', Boolean(texto));
  aviso.classList.toggle('error', error);
}

function modo(alta) {
  activar = alta;
  mensaje('');
  clave.value = repetir.value = '';
  clave.type = 'password';
  mostrar.textContent = 'Mostrar';
  clave.autocomplete = alta ? 'new-password' : 'current-password';
  clave.placeholder = alta ? 'Mínimo 8 caracteres' : 'Tu contraseña';
  porId('repeat').hidden = !alta;
  repetir.required = alta;
  porId('titleForm').textContent = alta ? 'Activa tu cuenta UTAP' : 'Iniciar sesión en UTAP';
  enviar.textContent = alta ? 'Activar cuenta' : 'Iniciar sesión';
  cambiar.textContent = alta ? 'Volver al inicio de sesión' : 'Activar mi cuenta';
}

mostrar.onclick = () => {
  clave.type = clave.type === 'password' ? 'text' : 'password';
  mostrar.textContent = clave.type === 'password' ? 'Mostrar' : 'Ocultar';
};
cambiar.onclick = () => modo(!activar);

form.onsubmit = async event => {
  event.preventDefault();
  if (activar && repetir.value !== clave.value) return mensaje('Las contraseñas no coinciden.', true);
  enviar.disabled = cambiar.disabled = true;
  mensaje('Procesando…');
  try {
    const respuesta = await fetch(activar ? '/api/auth/activar' : '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo: email.value, clave: clave.value }),
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) return mensaje(datos.error, true);
    if (activar) {
      modo(false);
      mensaje(datos.mensaje);
      clave.focus();
      return;
    }
    const { token, ...usuario } = datos;
    sessionStorage.setItem('utap-token', token);
    sessionStorage.setItem('utap-chat-user', JSON.stringify(usuario));
    location.replace('/chat/');
  } catch {
    mensaje('No se pudo completar la solicitud. Revisa el servidor e inténtalo de nuevo.', true);
  } finally {
    enviar.disabled = cambiar.disabled = false;
  }
};

function limpiar() {
  sessionStorage.removeItem('utap-token');
  sessionStorage.removeItem('utap-chat-user');
}

async function revisarSesion() {
  if (!token) return;
  const headers = { Authorization: 'Bearer ' + token };
  form.hidden = true;
  form.style.display = 'none';
  cambiar.disabled = true;
  try {
    const res = await fetch('/api/auth/me', { headers });
    if (!res.ok) {
      limpiar();
      form.hidden = false;
      form.style.display = '';
      mensaje('La sesión terminó. Vuelve a ingresar.');
      return;
    }
    const usuario = await res.json();
    porId('titleForm').textContent = 'Hola, ' + usuario.name;
    cambiar.textContent = 'Cerrar sesión';
    cambiar.onclick = async () => {
      try {
        await fetch('/api/auth/logout', { method: 'POST', headers });
      } finally {
        limpiar();
        location.replace('/');
      }
    };
  } catch {
    mensaje('No se pudo verificar la sesión. Recarga la página.', true);
    form.hidden = false;
    form.style.display = '';
  } finally {
    cambiar.disabled = false;
  }
}
modo(false);
revisarSesion();
