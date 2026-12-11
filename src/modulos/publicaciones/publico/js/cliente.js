const campoNombre = document.getElementById('nombreUsuario');
const campoRol = document.getElementById('rolUsuario');
const campoImagen = document.getElementById('campoImagen');
const vistaPrevia = document.getElementById('vistaPrevia');
const nombreArchivo = document.getElementById('nombreArchivo');
const formulariosEliminar = document.querySelectorAll('.formulario-eliminar');
const listaNoticias = document.getElementById('listaNoticias');
const visorImagen = document.getElementById('visorImagen');
const imagenAmpliada = document.getElementById('imagenAmpliada');
const botonCerrarVisor = document.getElementById('cerrarVisor');

// Usuario simulado (luego vendrá del login real)
campoNombre.value = localStorage.getItem('nombre') || '';
campoRol.value = localStorage.getItem('rol') || 'Estudiante';

// Solo el autor ve el botón de eliminar sus publicaciones
function actualizarBotonesEliminar() {
  const nombre = campoNombre.value.trim();
  formulariosEliminar.forEach((formulario) => {
    formulario.hidden = !(nombre && nombre === formulario.dataset.autor);
    formulario.querySelector('input[name="autor"]').value = nombre;
  });
}

campoNombre.addEventListener('input', () => {
  localStorage.setItem('nombre', campoNombre.value);
  actualizarBotonesEliminar();
});

campoRol.addEventListener('change', () => {
  localStorage.setItem('rol', campoRol.value);
});

formulariosEliminar.forEach((formulario) => {
  formulario.addEventListener('submit', (evento) => {
    if (!confirm('¿Eliminar esta publicación?')) evento.preventDefault();
  });
});

// Vista previa de la imagen
campoImagen.addEventListener('change', () => {
  const archivo = campoImagen.files[0];
  if (!archivo) {
    vistaPrevia.hidden = true;
    nombreArchivo.textContent = '';
    return;
  }
  nombreArchivo.textContent = archivo.name;
  vistaPrevia.src = URL.createObjectURL(archivo);
  vistaPrevia.hidden = false;
});

actualizarBotonesEliminar();

// Visor de imágenes: clic en una imagen para verla completa
function abrirVisor(origen, descripcion) {
  imagenAmpliada.src = origen;
  imagenAmpliada.alt = descripcion || '';
  visorImagen.showModal();
}

listaNoticias.addEventListener('click', (evento) => {
  const imagen = evento.target.closest('.imagen');
  if (imagen) abrirVisor(imagen.src, imagen.alt);
});

vistaPrevia.addEventListener('click', () => abrirVisor(vistaPrevia.src, 'Vista previa'));

// Se cierra con clic en cualquier parte, con el botón ✕ o con la tecla Esc
visorImagen.addEventListener('click', () => visorImagen.close());
botonCerrarVisor.addEventListener('click', () => visorImagen.close());
