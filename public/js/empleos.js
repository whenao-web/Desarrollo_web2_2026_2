// Página del grupo 3: ofertas de empleo y postulaciones.

document.querySelector('#hero').insertAdjacentHTML('beforeend', aCargo([
  'Nicolás Muñoz', 'Yesly Ordóñez', 'Miguel Ángel Aristizábal', 'Camila Orozco', 'María Camila Verástegui',
]));

const TIPOS = { practica: 'Práctica', empleo: 'Empleo', monitoria: 'Monitoría', pasantia: 'Pasantía' };
const pesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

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
      </div>
      <div style="text-align:right;min-width:180px">
        <p style="font-weight:700;color:var(--azul)">${salario}</p>
        <p class="meta">${contar(total, 'postulación', 'postulaciones')}</p>
        <button class="boton" style="margin-top:12px" data-id="${escapar(o.id)}" data-titulo="${escapar(o.titulo)}" data-empresa="${escapar(o.empresa)}">Postularme</button>
      </div>
    </article>`;
}

async function cargarOfertas() {
  const caja = document.querySelector('#ofertas');
  caja.innerHTML = cargando('Buscando ofertas…');

  // Los filtros del formulario van como parámetros de la URL: /api/empleos?tipo=practica
  const filtros = new FormData(document.querySelector('#filtros'));
  const parametros = new URLSearchParams([...filtros].filter(([, valor]) => valor));
  const r = await pedir(`/api/empleos?${parametros}`);
  if (!r.ok) return (caja.innerHTML = mensajeSegun(r, 'GET /api/empleos', 'grupo 3'));

  const ofertas = listaDeEmpleos(r.datos);
  document.querySelector('#total').textContent = contar(ofertas.length, 'oferta', 'ofertas');
  caja.innerHTML = ofertas.map(tarjetaOferta).join('') || '<div class="estado">No hay ofertas con esos filtros.</div>';

  caja.querySelectorAll('button[data-id]').forEach((boton) => {
    boton.addEventListener('click', () => abrirPostulacion(boton.dataset));
  });
}

// ---- Postulación ---------------------------------------------------------
const ventana = document.querySelector('#ventana');
const formulario = document.querySelector('#postulacion');
let empleoElegido = null;

function abrirPostulacion({ id, titulo, empresa }) {
  empleoElegido = id;
  document.querySelector('#ventana-titulo').textContent = titulo;
  document.querySelector('#ventana-empresa').textContent = empresa;

  // Si hay sesión, el nombre ya se conoce.
  const usuario = usuarioActual();
  if (usuario) formulario.nombre.value = usuario.name;
  ventana.showModal();
}

document.querySelector('#cancelar').addEventListener('click', () => ventana.close());

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const datos = { nombre: formulario.nombre.value.trim(), correo: formulario.correo.value.trim() };

  const r = await pedir(`/api/empleos/${encodeURIComponent(empleoElegido)}/postulaciones`, {
    method: 'POST',
    body: JSON.stringify(datos),
  });

  // Cada código de la API se convierte en un mensaje para la persona.
  if (r.status === 201) {
    avisar('¡Postulación enviada!');
    ventana.close();
    formulario.reset();
    cargarOfertas();
  } else if (r.status === 409) {
    avisar('Ya se había postulado a esta oferta.', 'error');
  } else if (r.status === 404) {
    avisar('Esa oferta ya no existe.', 'error');
    ventana.close();
    cargarOfertas();
  } else {
    const detalle = r.datos?.detalles || r.datos?.errores || [r.datos?.error || 'No se pudo enviar'];
    avisar(detalle.join('. '), 'error');
  }
});

document.querySelector('#filtros').addEventListener('submit', (evento) => {
  evento.preventDefault();
  cargarOfertas();
});

cargarOfertas();
