// src/middlewares/verificarAsesor.js
const AppError = require('../utils/AppError');

function verificarAsesor(req, res, next) {
  const roles = (req.usuario && req.usuario.roles) || (req.usuario ? [req.usuario.rol] : []);
  if (!roles.includes('asesor')) {
    return next(new AppError('Acceso restringido: se requiere rol de asesor.', 403));
  }
  next();
}

module.exports = verificarAsesor;