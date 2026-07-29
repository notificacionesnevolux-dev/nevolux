// src/services/quejaService.js
const AppError = require('../utils/AppError');
const quejaModel = require('../models/quejaModel');
const solicitudModel = require('../models/solicitudModel');
const estudianteModel = require('../models/estudianteModel');
const asesorModel = require('../models/asesorModel');
const usuarioModel = require('../models/usuarioModel');
const notificacionModel = require('../models/notificacionModel');

// Si la queja se reporta desde una conversacion especifica, confirmamos que
// esa conversacion exista y que realmente pertenezca a quien esta reportando
// (para que nadie pueda "enganchar" su queja a un chat ajeno).
async function validarSolicitudDelUsuario(usuarioId, solicitudId) {
  const solicitud = await solicitudModel.buscarPorId(solicitudId);
  if (!solicitud) throw new AppError('La conversacion indicada no existe.', 404);

  const [perfilEstudiante, perfilAsesor] = await Promise.all([
    estudianteModel.buscarPorUsuarioId(usuarioId),
    asesorModel.buscarPorUsuarioId(usuarioId)
  ]);

  const esSuyaComoEstudiante = perfilEstudiante && solicitud.estudiante_id === perfilEstudiante.id;
  const esSuyaComoAsesor = perfilAsesor && solicitud.asesor_id === perfilAsesor.id;

  if (!esSuyaComoEstudiante && !esSuyaComoAsesor) {
    throw new AppError('Esa conversacion no te pertenece.', 403);
  }
}

async function crearQueja(usuarioId, tipo, mensaje, solicitudId = null) {
  if (!['queja', 'sugerencia'].includes(tipo)) {
    throw new AppError('Tipo invalido, debe ser "queja" o "sugerencia".', 400);
  }
  if (solicitudId !== null && solicitudId !== undefined) {
    await validarSolicitudDelUsuario(usuarioId, solicitudId);
  }
  const id = await quejaModel.crear(usuarioId, tipo, mensaje, solicitudId || null);

  // Notificar a todos los admins (campana), sin tumbar el flujo si algo falla aqui
  try {
    const admins = await usuarioModel.listarPorRol('admin');
    const etiqueta = tipo === 'sugerencia' ? 'Nueva sugerencia' : 'Nueva queja';
    await Promise.all(
      admins.map((admin) =>
        notificacionModel.crear(admin.id, 'nueva_queja', `${etiqueta} recibida. Revisala en el buzon.`, id)
      )
    );
  } catch (err) {
    console.error('[NOTIFICACIONES] No se pudo notificar la nueva queja/sugerencia:', err.message);
  }

  return id;
}

async function listarTodas(incluirArchivadas) {
  return quejaModel.listarTodas(incluirArchivadas);
}

async function archivar(id, archivado) {
  const queja = await quejaModel.buscarPorId(id);
  if (!queja) throw new AppError('Queja o sugerencia no encontrada.', 404);
  await quejaModel.archivar(id, archivado);
}

async function listarPorUsuario(usuarioId, incluirArchivadas = false) {
  return quejaModel.listarPorUsuario(usuarioId, incluirArchivadas);
}

async function archivarPropia(usuarioId, id) {
  const queja = await quejaModel.buscarPorId(id);
  if (!queja || queja.usuario_id !== usuarioId) {
    throw new AppError('Queja o sugerencia no encontrada.', 404);
  }
  if (queja.estatus !== 'atendida') {
    throw new AppError('Solo puedes archivar quejas o sugerencias ya atendidas.', 400);
  }
  await quejaModel.archivarParaUsuario(id);
}

async function desarchivarPropia(usuarioId, id) {
  const queja = await quejaModel.buscarPorId(id);
  if (!queja || queja.usuario_id !== usuarioId) {
    throw new AppError('Queja o sugerencia no encontrada.', 404);
  }
  await quejaModel.desarchivarParaUsuario(id);
}

async function responder(id, respuesta) {
  const queja = await quejaModel.buscarPorId(id);
  if (!queja) throw new AppError('Queja o sugerencia no encontrada.', 404);
  await quejaModel.responder(id, respuesta);
}

module.exports = { crearQueja, listarTodas, listarPorUsuario, responder, archivar, archivarPropia, desarchivarPropia };