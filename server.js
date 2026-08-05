const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const app = express();
const PORT = 3000;

const UPLOAD_DIR = path.join(__dirname, "uploads");
const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Crea la carpeta uploads si no existe.
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const tiposPermitidos = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
};

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, UPLOAD_DIR);
  },

  filename: (_req, file, callback) => {
    const extension = path
      .extname(file.originalname)
      .toLowerCase();

    const identificador = crypto
      .randomBytes(4)
      .toString("hex");

    const nombreUnico =
      `${Date.now()}-${identificador}${extension}`;

    callback(null, nombreUnico);
  },
});

const fileFilter = (_req, file, callback) => {
  const extension = path
    .extname(file.originalname)
    .toLowerCase();

  const extensionesDelMime =
    tiposPermitidos[file.mimetype];

  const mimeValido = Boolean(extensionesDelMime);
  const extensionValida =
    extensionesDelMime?.includes(extension);

  if (!mimeValido || !extensionValida) {
    const error = new Error(
      "Tipo de archivo no permitido. Solo se aceptan imágenes JPG, JPEG y PNG."
    );

    error.statusCode = 415;

    return callback(error);
  }

  callback(null, true);
};

const upload = multer({
  storage,

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
  },

  fileFilter,
});

app.use(express.json());

app.use(
  express.static(path.join(__dirname, "public"))
);

// Permite visualizar las imágenes guardadas.
app.use(
  "/uploads",
  express.static(UPLOAD_DIR)
);

/*
POST /upload

Debe recibir una imagen en el campo llamado "foto".
*/
app.post(
  "/upload",
  upload.single("foto"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        ok: false,
        mensaje: "No se recibió una imagen válida.",
      });
    }

    return res.status(201).json({
      ok: true,
      mensaje: "Imagen subida correctamente.",
      archivo: req.file.filename,
      ruta: `/uploads/${req.file.filename}`,
      tipo: req.file.mimetype,
      tamano: req.file.size,
    });
  }
);

/*
GET /galeria

Funcionalidad opcional para listar las imágenes guardadas.
*/
app.get("/galeria", async (_req, res, next) => {
  try {
    const archivos = await fs.promises.readdir(
      UPLOAD_DIR,
      {
        withFileTypes: true,
      }
    );

    const extensionesPermitidas = new Set([
      ".jpg",
      ".jpeg",
      ".png",
    ]);

    const nombresImagenes = archivos
      .filter((archivo) => archivo.isFile())
      .map((archivo) => archivo.name)
      .filter((nombre) =>
        extensionesPermitidas.has(
          path.extname(nombre).toLowerCase()
        )
      );

    const imagenes = await Promise.all(
      nombresImagenes.map(async (nombre) => {
        const rutaArchivo = path.join(
          UPLOAD_DIR,
          nombre
        );

        const informacion =
          await fs.promises.stat(rutaArchivo);

        const extension = path
          .extname(nombre)
          .toLowerCase();

        return {
          archivo: nombre,
          ruta: `/uploads/${nombre}`,
          tamano: informacion.size,
          tipo:
            extension === ".png"
              ? "image/png"
              : "image/jpeg",
          fecha: informacion.mtime,
          fechaOrden: informacion.mtimeMs,
        };
      })
    );

    imagenes.sort(
      (a, b) => b.fechaOrden - a.fechaOrden
    );

    const resultado = imagenes.map(
      ({ fechaOrden, ...imagen }) => imagen
    );

    return res.status(200).json({
      ok: true,
      cantidad: resultado.length,
      imagenes: resultado,
    });
  } catch (error) {
    next(error);
  }
});

// Manejo de errores de Multer y del servidor.
app.use((error, _req, res, _next) => {
  console.error("Error:", error.message);

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        ok: false,
        mensaje:
          "La imagen supera el tamaño máximo permitido de 5 MB.",
      });
    }

    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        ok: false,
        mensaje:
          'El campo del archivo debe llamarse "foto".',
      });
    }

    return res.status(400).json({
      ok: false,
      mensaje:
        "No fue posible procesar el archivo enviado.",
    });
  }

  if (error.statusCode === 415) {
    return res.status(415).json({
      ok: false,
      mensaje: error.message,
    });
  }

  return res.status(500).json({
    ok: false,
    mensaje: "Ocurrió un error interno en el servidor.",
  });
});

app.listen(PORT, () => {
  console.log(
    `Servidor disponible en http://localhost:${PORT}`
  );
});