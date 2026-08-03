// src/middlewares/upload.js
// Multer para subir foto de perfil (estudiante y asesor). Se guarda en /uploads.
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Carpeta absoluta a la raiz del proyecto (no depende del cwd desde donde se arranque node)
const uploadDir = path.join(__dirname, '../../uploads');

// Crea la carpeta si no existe (evita el ENOENT que causaba el Error 500 en produccion,
// ya que uploads/ esta en .gitignore y por lo tanto no llega al servidor con el git clone)
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const nombreUnico = `${req.usuario.id}-${Date.now()}${path.extname(file.originalname)}`;
    cb(null, nombreUnico);
  }
});

function filtroImagen(req, file, cb) {
  const permitidos = /jpeg|jpg|png|webp/;
  const extOk = permitidos.test(path.extname(file.originalname).toLowerCase());
  const mimeOk = permitidos.test(file.mimetype);
  if (extOk && mimeOk) return cb(null, true);
  cb(new Error('Solo se permiten imagenes jpg, jpeg, png o webp.'));
}

const upload = multer({ storage, fileFilter: filtroImagen, limits: { fileSize: 3 * 1024 * 1024 } });

module.exports = upload;