// src/middlewares/verificarEstudiante.js
const AppError = require('../utils/AppError');

function verificarEstudiante(req, res, next) {
  const roles = (req.usuario && req.usuario.roles) || (req.usuario ? [req.usuario.rol] : []);
  if (!roles.includes('estudiante')) {
    return next(new AppError('Acceso restringido: se requiere rol de estudiante.', 403));
  }
  next();
}

module.exports = verificarEstudiante;