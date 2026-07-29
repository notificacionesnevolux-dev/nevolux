// src/controllers/chatController.js
const chatService = require('../services/chatService');
const estudianteService = require('../services/estudianteService');
const asesorService = require('../services/asesorService');

async function resolverPropietarioId(req) {
  const rolActivo = req.usuario.rolActivo || req.usuario.rol;
  if (rolActivo === 'estudiante') {
    const id = (await estudianteService.obtenerPerfil(req.usuario.id)).id;
    return { id, rol: 'estudiante' };
  }
  const id = (await asesorService.obtenerPerfil(req.usuario.id)).id;
  return { id, rol: 'asesor' };
}

async function enviar(req, res, next) {
  try {
    const { id: propietarioId, rol } = await resolverPropietarioId(req);
    const id = await chatService.enviarMensaje(req.params.solicitudId, req.usuario.id, propietarioId, rol, req.body.texto);
    res.status(201).json({ ok: true, data: { id } });
  } catch (err) { next(err); }
}

async function listar(req, res, next) {
  try {
    const { id: propietarioId, rol } = await resolverPropietarioId(req);
    const data = await chatService.listarMensajes(req.params.solicitudId, propietarioId, rol);
    res.json({ ok: true, data });
  } catch (err) { next(err); }
}

module.exports = { enviar, listar };