# Foto Talento — Subida de imágenes

Aplicación desarrollada con Node.js, Express y Multer para cargar imágenes en el servidor, aplicando validaciones de formato y tamaño.

## Objetivo

Implementar una API de subida de archivos que acepte una imagen por solicitud, valide su tipo MIME y tamaño, genere un nombre único y almacene el archivo dentro de la carpeta `uploads`.

## Funcionalidades

- Subir una imagen mediante `POST /upload`.
- Guardar imágenes con nombres únicos.
- Aceptar archivos JPG, JPEG y PNG.
- Rechazar archivos superiores a 5 MB.
- Validar los archivos desde el backend.
- Mostrar una vista previa antes de subir.
- Mostrar mensajes de éxito y error.
- Listar las imágenes guardadas en una galería.

## Tecnologías

- Node.js
- Express
- Multer
- HTML5
- CSS3
- JavaScript
- Bootstrap 5
- Fetch API

## Instalación

```bash
npm install
```

## Ejecución en desarrollo

```bash
npm run dev
```

## Ejecución normal

```bash
npm start
```

Abrir en el navegador:

```text
http://localhost:3000
```

## Endpoint de subida

```http
POST /upload
```

El archivo debe enviarse como `multipart/form-data` en el campo:

```text
foto
```

## Validaciones

- MIME: `image/jpeg` o `image/png`.
- Extensión: `.jpg`, `.jpeg` o `.png`.
- Tamaño máximo: 5 MB.
- Cantidad máxima: un archivo por solicitud.

## Respuestas

- `201`: imagen subida correctamente.
- `400`: archivo ausente, demasiado grande o campo incorrecto.
- `415`: formato de archivo no permitido.
- `500`: error interno del servidor.

## Autora

Angela Mena Vial