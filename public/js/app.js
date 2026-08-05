const formulario = document.getElementById("formUpload");
const inputFoto = document.getElementById("inputFoto");
const botonSubir = document.getElementById("btnSubir");
const feedback = document.getElementById("feedback");

const previewImage = document.getElementById(
  "previewImage"
);

const previewPlaceholder = document.getElementById(
  "previewPlaceholder"
);

const nombreArchivo = document.getElementById(
  "nombreArchivo"
);

const galeria = document.getElementById("galeria");
const sinImagenes = document.getElementById(
  "sinImagenes"
);

const botonActualizar = document.getElementById(
  "btnActualizar"
);

const TIPOS_PERMITIDOS = [
  "image/jpeg",
  "image/png",
];

const TAMANO_MAXIMO = 5 * 1024 * 1024;

let urlPreviewActual = null;

function mostrarMensaje(texto, tipo) {
  feedback.textContent = texto;

  feedback.className =
    `alert mt-4 alert-${tipo}`;

  feedback.classList.remove("d-none");
}

function ocultarMensaje() {
  feedback.classList.add("d-none");
}

function formatearTamano(bytes) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function limpiarPreview() {
  if (urlPreviewActual) {
    URL.revokeObjectURL(urlPreviewActual);
    urlPreviewActual = null;
  }

  previewImage.src = "";
  previewImage.classList.add("d-none");
  previewPlaceholder.classList.remove("d-none");
  nombreArchivo.textContent =
    "Ningún archivo seleccionado";
}

function mostrarPreview(archivo) {
  if (urlPreviewActual) {
    URL.revokeObjectURL(urlPreviewActual);
  }

  urlPreviewActual = URL.createObjectURL(archivo);

  previewImage.src = urlPreviewActual;
  previewImage.classList.remove("d-none");
  previewPlaceholder.classList.add("d-none");

  nombreArchivo.textContent =
    `${archivo.name} · ${formatearTamano(
      archivo.size
    )}`;
}

function validarArchivoEnFrontend(archivo) {
  if (!TIPOS_PERMITIDOS.includes(archivo.type)) {
    return "El archivo seleccionado no es JPG, JPEG o PNG.";
  }

  if (archivo.size > TAMANO_MAXIMO) {
    return "La imagen supera el límite de 5 MB.";
  }

  return null;
}

async function procesarRespuesta(respuesta) {
  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(
      datos.mensaje ||
        "No fue posible completar la solicitud."
    );
  }

  return datos;
}

inputFoto.addEventListener("change", () => {
  ocultarMensaje();

  const archivo = inputFoto.files[0];

  if (!archivo) {
    limpiarPreview();
    return;
  }

  const error = validarArchivoEnFrontend(archivo);

  if (error) {
    mostrarMensaje(error, "danger");
    inputFoto.value = "";
    limpiarPreview();
    return;
  }

  mostrarPreview(archivo);
});

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const archivo = inputFoto.files[0];

  if (!archivo) {
    mostrarMensaje(
      "Debes seleccionar una imagen.",
      "danger"
    );

    return;
  }

  const error = validarArchivoEnFrontend(archivo);

  if (error) {
    mostrarMensaje(error, "danger");
    return;
  }

  const datosFormulario = new FormData(formulario);

  botonSubir.disabled = true;
  botonSubir.textContent = "Subiendo...";

  try {
    const respuesta = await fetch("/upload", {
      method: "POST",
      body: datosFormulario,
    });

    const resultado =
      await procesarRespuesta(respuesta);

    mostrarMensaje(resultado.mensaje, "success");

    previewImage.src = resultado.ruta;
    previewImage.classList.remove("d-none");
    previewPlaceholder.classList.add("d-none");

    nombreArchivo.textContent = resultado.archivo;

    formulario.reset();

    await cargarGaleria();
  } catch (error) {
    mostrarMensaje(error.message, "danger");
  } finally {
    botonSubir.disabled = false;
    botonSubir.textContent = "Subir imagen";
  }
});

function crearTarjetaImagen(imagen) {
  const columna = document.createElement("div");
  columna.className = "col-sm-6 col-lg-4";

  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta-imagen h-100";

  const elementoImagen = document.createElement("img");
  elementoImagen.src = imagen.ruta;
  elementoImagen.alt = imagen.archivo;
  elementoImagen.loading = "lazy";

  const contenido = document.createElement("div");
  contenido.className = "tarjeta-contenido";

  const nombre = document.createElement("h3");
  nombre.textContent = imagen.archivo;

  const informacion = document.createElement("p");
  informacion.textContent =
    `${imagen.tipo} · ${formatearTamano(
      imagen.tamano
    )}`;

  contenido.appendChild(nombre);
  contenido.appendChild(informacion);

  tarjeta.appendChild(elementoImagen);
  tarjeta.appendChild(contenido);

  columna.appendChild(tarjeta);

  return columna;
}

async function cargarGaleria() {
  try {
    const respuesta = await fetch("/galeria");
    const resultado =
      await procesarRespuesta(respuesta);

    galeria.innerHTML = "";

    if (resultado.imagenes.length === 0) {
      sinImagenes.classList.remove("d-none");
      return;
    }

    sinImagenes.classList.add("d-none");

    resultado.imagenes.forEach((imagen) => {
      galeria.appendChild(
        crearTarjetaImagen(imagen)
      );
    });
  } catch (error) {
    mostrarMensaje(error.message, "danger");
  }
}

botonActualizar.addEventListener(
  "click",
  cargarGaleria
);

cargarGaleria();