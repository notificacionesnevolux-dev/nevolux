// src/middlewares/verificarToken.js
const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

function verificarToken(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('No se proporciono un token de acceso.', 401));
  }

  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = payload; // { id, rol, roles, correo }

    // El rol del JWT es el rol "original" con el que se registro la cuenta
    // y nunca cambia mientras el token siga vigente. El frontend manda en
    // este header cual es el modo (asesor/estudiante) que tiene activo en
    // ese momento, por si cambio de vista con el boton de doble rol. Solo
    // se acepta si esta dentro de los roles reales de la cuenta; si no
    // viene o es invalido, caemos de vuelta al rol original del token.
    const rolActivoHeader = req.headers['x-rol-activo'];
    const rolesDisponibles = payload.roles || [payload.rol];
    req.usuario.rolActivo = (rolActivoHeader && rolesDisponibles.includes(rolActivoHeader))
      ? rolActivoHeader
      : payload.rol;

    next();
  } catch (err) {
    next(new AppError('Token invalido o expirado.', 401));
  }
}

module.exports = verificarToken;