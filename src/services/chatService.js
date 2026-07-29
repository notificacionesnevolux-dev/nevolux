// src/services/chatService.js
const AppError = require('../utils/AppError');
const solicitudModel = require('../models/solicitudModel');
const mensajeModel = require('../models/mensajeModel');
const quejaModel = require('../models/quejaModel');

async function verificarParticipante(solicitud, usuarioId, rol) {
  // Aqui solicitud.estudiante_id/asesor_id son IDs de las tablas estudiantes/asesores,
  // por eso el controller resuelve el id correcto segun el rol antes de llamar esto.
  if (rol === 'estudiante' && solicitud.estudiante_id !== usuarioId) return false;
  if (rol === 'asesor' && solicitud.asesor_id !== usuarioId) return false;
  return true;
}

async function enviarMensaje(solicitudId, emisorUsuarioId, rolPropietarioId, rol, texto) {
  const solicitud = await solicitudModel.buscarPorId(solicitudId);
  if (!solicitud) throw new AppError('Conversacion no encontrada.', 404);
  if (solicitud.estatus !== 'aceptada') {
    throw new AppError('El chat solo esta disponible cuando la solicitud fue aceptada.', 400);
  }

  const puede = await verificarParticipante(solicitud, rolPropietarioId, rol);
  if (!puede) throw new AppError('No perteneces a esta conversacion.', 403);

  return mensajeModel.crear(solicitudId, emisorUsuarioId, texto);
}

async function listarMensajes(solicitudId, rolPropietarioId, rol) {
  const solicitud = await solicitudModel.buscarPorId(solicitudId);
  if (!solicitud) throw new AppError('Conversacion no encontrada.', 404);

  const puede = await verificarParticipante(solicitud, rolPropietarioId, rol);
  if (!puede) throw new AppError('No perteneces a esta conversacion.', 403);

  return mensajeModel.listarPorSolicitud(solicitudId);
}

// Para el administrador: ve los mensajes de una solicitud, sin importar si
// es participante ni si alguno de los dos ya la archivo. Solo se usa desde
// rutas protegidas con verificarAdmin. IMPORTANTE: el admin solo puede
// revisar una conversacion si fue reportada mediante una queja -- no tiene
// acceso libre a cualquier chat, solo a los que tienen un reporte real.
async function listarMensajesAdmin(solicitudId) {
  const solicitud = await solicitudModel.buscarPorId(solicitudId);
  if (!solicitud) throw new AppError('Conversacion no encontrada.', 404);

  const tieneQueja = await quejaModel.existeQuejaPorSolicitud(solicitudId);
  if (!tieneQueja) {
    throw new AppError('Esta conversacion no tiene ninguna queja asociada. Solo se pueden revisar chats reportados.', 403);
  }

  return mensajeModel.listarPorSolicitud(solicitudId);
}

module.exports = { enviarMensaje, listarMensajes, listarMensajesAdmin };