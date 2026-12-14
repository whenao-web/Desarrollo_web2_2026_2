// Página del grupo 3: ofertas de empleo y postulaciones.
// Todo se lee y se guarda con fetch (pedir() de campus.js) contra /api/empleos.
// Todo texto que viene de la API pasa por escapar() antes de ir a innerHTML.

document.querySelector('#hero').insertAdjacentHTML('beforeend', aCargo([
  'Nicolás Muñoz', 'Yesly Ordóñez', 'Miguel Ángel Aristizábal', 'Camila Orozco', 'María Camila Verástegui',
]));

const TIPOS = { practica: 'Práctica', empleo: 'Empleo', monitoria: 'Monitoría', pasantia: 'Pasantía' };
const pesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

// Ofertas cargadas, por id (para llenar el formulario de editar).
const ofertasPorId = new Map();

// ---- Ayudas ---------------------------------------------------------------


// Sin sesión, a /login/. Devuelve el usuario si hay sesión.
function exigirSesion() {
  const usuario = usuarioActual();
  if (!usuario) {
    avisar('Debe iniciar sesión para continuar.', 'error');
    setTimeout(() => location.assign('/login/'), 900);
    return null;
  }
  return usuario;
}

// Muestra el error de la API: el 400 trae la lista en "detalles".
function errorDeLaApi(r) {
  if (r.status === 0) return ['El servidor no respondió. ¿Está corriendo npm run dev?'];
  return r.datos?.detalles || r.datos?.errores || [r.datos?.error || `Error ${r.status}`];
}


function pintarErrores(caja, errores) {
  caja.innerHTML = errores.length
    ? `<div class="estado error"><b>No se pudo completar</b>${errores.map(escapar).join('<br>')}</div>`
    : '';
}

// ---- Lista de ofertas -----------------------------------------------------

// La API responde { total, empleos }; si cambia a un arreglo, también sirve.
function listaDeEmpleos(datos) {
  return Array.isArray(datos) ? datos : datos?.empleos || [];
}

function tarjetaOferta(o) {
  const salario = Number(o.salario) > 0 ? pesos.format(o.salario) : 'Salario a convenir';

  const total = o.totalPostulaciones ?? 0;
  return `
    <article class="tarjeta" style="display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap">
      <div style="flex:1;min-width:260px">
        <span class="etiqueta">${escapar(TIPOS[o.tipo] || o.tipo)}</span>
        <span class="etiqueta celeste">${escapar(o.modalidad)}</span>
        <h3 style="margin-top:10px">${escapar(o.titulo)}</h3>
        <p class="meta" style="margin:0 0 8px">${escapar(o.empresa)} · ${escapar(o.ciudad)} · ${escapar(o.programa)}</p>
        <p>${escapar(o.descripcion)}</p>
        <p class="meta">Publicada el ${escapar(o.fechaPublicacion)}${o.contacto ? ` · Contacto: ${escapar(o.contacto)}` : ''}</p>
      </div>
      <div style="text-align:right;min-width:180px;display:flex;flex-direction:column;align-items:flex-end;gap:8px">
        <p style="font-weight:700;color:var(--azul)">${salario}</p>
        <p class="meta" style="margin:0">${contar(total, 'postulación', 'postulaciones')}</p>
        <button class="boton" data-accion="postular" data-id="${escapar(o.id)}">Postularme</button>
        <button class="boton secundario" data-accion="ver" data-id="${escapar(o.id)}">Ver postulaciones</button>

        <button class="boton secundario" data-accion="editar" data-id="${escapar(o.id)}">Editar</button>
      </div>
    </article>`;
}

async function cargarOfertas() {
  const caja = document.querySelector('#ofertas');
  caja.innerHTML = cargando('Buscando ofertas…');

  // Los filtros del formulario van como parámetros de la URL: /api/empleos?tipo=practica&q=web
  const filtros = new FormData(document.querySelector('#filtros'));
  const parametros = new URLSearchParams([...filtros].filter(([, valor]) => valor));
  const r = await pedir(`/api/empleos?${parametros}`);
  if (!r.ok) return (caja.innerHTML = mensajeSegun(r, 'GET /api/empleos', 'grupo 3'));

  const ofertas = listaDeEmpleos(r.datos);

  ofertasPorId.clear();
  ofertas.forEach((o) => ofertasPorId.set(String(o.id), o));

  document.querySelector('#total').textContent = contar(ofertas.length, 'oferta', 'ofertas');
  caja.innerHTML = ofertas.map(tarjetaOferta).join('') || '<div class="estado">No hay ofertas con esos filtros.</div>';
}

// Un solo escuchador para los botones de todas las tarjetas.
document.querySelector('#ofertas').addEventListener('click', (evento) => {
  const boton = evento.target.closest('button[data-accion]');
  if (!boton) return;
  const oferta = ofertasPorId.get(boton.dataset.id);
  if (!oferta) return;

  if (boton.dataset.accion === 'postular') abrirPostulacion(oferta);
  if (boton.dataset.accion === 'ver') verPostulaciones(oferta);

  if (boton.dataset.accion === 'editar') abrirFormularioOferta(oferta);
});

document.querySelector('#filtros').addEventListener('submit', (evento) => {
  evento.preventDefault();
  cargarOfertas();
});

// Los programas de la UTAP salen de la API del grupo 1 (GET /api/carreras).
async function cargarProgramas() {
  const r = await pedir('/api/carreras');
  if (!r.ok || !Array.isArray(r.datos)) return;
  const opciones = r.datos
    .map((c) => `<option value="${escapar(c.nombre)}">${escapar(c.nombre)}</option>`)
    .join('');
  document.querySelector('#filtro-programa').insertAdjacentHTML('beforeend', opciones);

  document.querySelector('#oferta-programa').insertAdjacentHTML('beforeend', opciones);
}

// ---- Postularse (con sesión) ----------------------------------------------
const ventana = document.querySelector('#ventana');
const formulario = document.querySelector('#postulacion');
const erroresPostulacion = document.querySelector('#postulacion-errores');
let empleoElegido = null;

function abrirPostulacion(oferta) {
  const usuario = exigirSesion();
  if (!usuario) return;

  empleoElegido = oferta.id;
  document.querySelector('#ventana-titulo').textContent = oferta.titulo;
  document.querySelector('#ventana-empresa').textContent = oferta.empresa;

  formulario.reset();
  formulario.nombre.value = usuario.name; // el nombre sale de la sesión
  pintarErrores(erroresPostulacion, []);
  ventana.showModal();
}

document.querySelector('#cancelar').addEventListener('click', () => ventana.close());

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const usuario = exigirSesion();
  if (!usuario) return;

  const datos = {
    nombre: usuario.name,
    correo: formulario.correo.value.trim(),

    programa: usuario.careerName || '',
  };

  const r = await pedir(`/api/empleos/${encodeURIComponent(empleoElegido)}/postulaciones`, {
    method: 'POST',
    body: JSON.stringify(datos),
  });

  // Cada código de la API se convierte en un mensaje para la persona.
  if (r.status === 201) {
    avisar('¡Postulación enviada!');
    ventana.close();
    cargarOfertas();
  } else if (r.status === 404) {
    avisar(r.datos?.error || 'Esa oferta ya no existe.', 'error');
    ventana.close();

    cargarOfertas();
  } else {
    // 409 (ya se postuló) y 400 (datos inválidos): el mensaje de la API
    const errores = errorDeLaApi(r);
    pintarErrores(erroresPostulacion, errores);
    avisar(errores.join('. '), 'error');
  }
});

// ---- Publicar o editar una oferta -----------------------------------------
const ventanaOferta = document.querySelector('#ventana-oferta');
const formOferta = document.querySelector('#form-oferta');
const erroresOferta = document.querySelector('#oferta-errores');
let ofertaEditada = null; // null = publicar una nueva

function abrirFormularioOferta(oferta = null) {

  if (!exigirSesion()) return;

  ofertaEditada = oferta;
  formOferta.reset();
  pintarErrores(erroresOferta, []);

  if (oferta) {
    // Editar: el formulario se llena con los datos de la oferta
    for (const campo of ['titulo', 'empresa', 'descripcion', 'tipo', 'modalidad', 'programa', 'ciudad', 'salario', 'contacto']) {
      if (formOferta[campo]) formOferta[campo].value = oferta[campo] ?? '';
    }
  }
  document.querySelector('#oferta-titulo').textContent = oferta ? 'Editar oferta' : 'Publicar oferta';
  document.querySelector('#guardar-oferta').textContent = oferta ? 'Guardar cambios' : 'Publicar';
  ventanaOferta.showModal();
}


document.querySelector('#publicar').addEventListener('click', () => abrirFormularioOferta());
document.querySelector('#cancelar-oferta').addEventListener('click', () => ventanaOferta.close());

formOferta.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  if (!exigirSesion()) return;

  const datos = Object.fromEntries(new FormData(formOferta));
  for (const campo of ['titulo', 'empresa', 'descripcion', 'ciudad', 'contacto']) {
    datos[campo] = datos[campo].trim();
  }
  datos.salario = Number(datos.salario) || 0;

  const r = ofertaEditada
    ? await pedir(`/api/empleos/${encodeURIComponent(ofertaEditada.id)}`, { method: 'PUT', body: JSON.stringify(datos) })

    : await pedir('/api/empleos', { method: 'POST', body: JSON.stringify(datos) });

  if (r.ok) {
    avisar(ofertaEditada ? 'Oferta actualizada.' : '¡Oferta publicada!');
    ventanaOferta.close();
    cargarOfertas();
  } else {
    // 400: se muestran los detalles que manda la API
    const errores = errorDeLaApi(r);
    pintarErrores(erroresOferta, errores);
    avisar(errores.join('. '), 'error');
  }
});

// ---- Ver postulaciones ----------------------------------------------------
const ventanaPostulados = document.querySelector('#ventana-postulados');

const cajaPostulados = document.querySelector('#postulados');

async function verPostulaciones(oferta) {
  document.querySelector('#postulados-titulo').textContent = `Postulaciones · ${oferta.titulo}`;
  cajaPostulados.innerHTML = cargando('Buscando postulaciones…');
  ventanaPostulados.showModal();

  const r = await pedir(`/api/empleos/${encodeURIComponent(oferta.id)}/postulaciones`);
  if (!r.ok) {
    cajaPostulados.innerHTML = `<div class="estado error">${errorDeLaApi(r).map(escapar).join('<br>')}</div>`;
    return;
  }

  const postulaciones = Array.isArray(r.datos) ? r.datos : r.datos?.postulaciones || [];
  cajaPostulados.innerHTML = postulaciones.length
    ? postulaciones.map((p) => `

        <div class="tarjeta" style="margin-bottom:8px">
          <h3>${escapar(p.nombre)}</h3>
          <p>${escapar(p.correo)}${p.programa ? ` · ${escapar(p.programa)}` : ''}</p>
          <p class="meta">Se postuló el ${escapar(p.creado_en)}</p>
        </div>`).join('')
    : '<div class="estado">Nadie se ha postulado todavía.</div>';
}

document.querySelector('#cerrar-postulados').addEventListener('click', () => ventanaPostulados.close());

// ---- Inicio ---------------------------------------------------------------
cargarProgramas();
cargarOfertas();