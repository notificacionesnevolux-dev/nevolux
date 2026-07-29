// src/services/solicitudService.js
const AppError = require('../utils/AppError');
const solicitudModel = require('../models/solicitudModel');
const asesoriaModel = require('../models/asesoriaModel');
const asesorMateriaModel = require('../models/asesorMateriaModel');
const usuarioModel = require('../models/usuarioModel');
const asesorModel = require('../models/asesorModel');
const estudianteModel = require('../models/estudianteModel');
const materiaModel = require('../models/materiaModel');
const notificacionModel = require('../models/notificacionModel');
const mailService = require('./mailService');

async function crearSolicitud(estudianteId, asesorId, materiaId) {
  const relacion = await asesorMateriaModel.buscar(asesorId, materiaId);
  if (!relacion || relacion.estatus !== 'aprobado') {
    throw new AppError('Ese asesor no esta aprobado para impartir esta materia.', 400);
  }

  // No permitir mandar otra solicitud al mismo asesor/materia mientras ya
  // hay una pendiente de respuesta, o una aceptada (asesoria en curso).
  // Solo se puede volver a solicitar si la anterior quedo rechazada,
  // finalizada o cancelada.
  const activa = await solicitudModel.buscarActiva(estudianteId, asesorId, materiaId);
  if (activa) {
    const mensaje = activa.estatus === 'aceptada'
      ? 'Ya tienes una asesoria en curso con este asesor para esta materia.'
      : 'Ya tienes una solicitud pendiente con este asesor para esta materia.';
    throw new AppError(mensaje, 400);
  }

  const id = await solicitudModel.crear(estudianteId, asesorId, materiaId);

  // Notificar al asesor (campana + correo), sin tumbar el flujo si algo falla aqui
  try {
    const [estudiante, asesor, materia] = await Promise.all([
      estudianteModel.buscarPorId(estudianteId),
      asesorModel.buscarPorId(asesorId),
      materiaModel.buscarPorId(materiaId),
    ]);
    const usuarioAsesor = await usuarioModel.buscarPorId(asesor.usuario_id);
    const nombreEstudiante = estudiante ? estudiante.nombre : 'Un estudiante';
    const mensaje = `${nombreEstudiante} solicito una asesoria de ${materia.nombre}.`;

    await notificacionModel.crear(usuarioAsesor.id, 'nueva_solicitud', mensaje, id);
    await mailService.notificarNuevaSolicitud(usuarioAsesor.correo, nombreEstudiante, materia.nombre);
  } catch (err) {
    console.error('[NOTIFICACIONES] No se pudo notificar la nueva solicitud:', err.message);
  }

  return id;
}

async function listarPorEstudiante(estudianteId) {
  return solicitudModel.listarPorEstudiante(estudianteId);
}

async function listarPorAsesor(asesorId) {
  return solicitudModel.listarPorAsesor(asesorId);
}

async function responderSolicitud(asesorId, solicitudId, aceptar) {
  const solicitud = await solicitudModel.buscarPorId(solicitudId);
  if (!solicitud || solicitud.asesor_id !== asesorId) {
    throw new AppError('Solicitud no encontrada.', 404);
  }
  if (solicitud.estatus !== 'pendiente') {
    throw new AppError('Esta solicitud ya fue procesada.', 400);
  }

  if (aceptar) {
    await solicitudModel.actualizarEstatus(solicitudId, 'aceptada');
    await asesoriaModel.crear(solicitudId);

    const asesor = await asesorModel.buscarPorId(asesorId);
    const usuarioAsesor = await usuarioModel.buscarPorId(asesor.usuario_id);

    try {
      const [estudiante, materia] = await Promise.all([
        estudianteModel.buscarPorId(solicitud.estudiante_id),
        materiaModel.buscarPorId(solicitud.materia_id),
      ]);
      const mensaje = `Tu solicitud de ${materia.nombre} con ${usuarioAsesor.nombre} fue aceptada.`;
      await notificacionModel.crear(estudiante.usuario_id, 'solicitud_aceptada', mensaje, solicitudId);
      await mailService.notificarSolicitudAceptada(estudiante.correo, usuarioAsesor.nombre, materia.nombre);
    } catch (err) {
      console.error('[NOTIFICACIONES] No se pudo notificar la solicitud aceptada:', err.message);
    }

    return { estatus: 'aceptada', asesorNombre: usuarioAsesor.nombre };
  }

  await solicitudModel.actualizarEstatus(solicitudId, 'rechazada');

  try {
    const [estudiante, materia] = await Promise.all([
      estudianteModel.buscarPorId(solicitud.estudiante_id),
      materiaModel.buscarPorId(solicitud.materia_id),
    ]);
    const mensaje = `Tu solicitud de ${materia.nombre} fue rechazada.`;
    await notificacionModel.crear(estudiante.usuario_id, 'solicitud_rechazada', mensaje, solicitudId);
    await mailService.notificarSolicitudRechazada(estudiante.correo, materia.nombre);
  } catch (err) {
    console.error('[NOTIFICACIONES] No se pudo notificar la solicitud rechazada:', err.message);
  }

  return { estatus: 'rechazada' };
}

async function cancelarSolicitud(usuarioRol, propietarioId, solicitudId) {
  const solicitud = await solicitudModel.buscarPorId(solicitudId);
  if (!solicitud) throw new AppError('Solicitud no encontrada.', 404);

  const esDueno = (usuarioRol === 'estudiante' && solicitud.estudiante_id === propietarioId) ||
                  (usuarioRol === 'asesor' && solicitud.asesor_id === propietarioId);
  if (!esDueno) throw new AppError('No tienes permiso para cancelar esta solicitud.', 403);

  await solicitudModel.actualizarEstatus(solicitudId, 'cancelada');

  const asesoria = await asesoriaModel.buscarPorSolicitud(solicitudId);
  if (asesoria) await asesoriaModel.actualizarEstatus(asesoria.id, 'cancelada');
}

async function archivarParaAsesor(asesorId, solicitudId) {
  const solicitud = await solicitudModel.buscarPorId(solicitudId);
  if (!solicitud || solicitud.asesor_id !== asesorId) {
    throw new AppError('Solicitud no encontrada.', 404);
  }
  await solicitudModel.archivarParaAsesor(solicitudId);
}

async function archivarParaEstudiante(estudianteId, solicitudId) {
  const solicitud = await solicitudModel.buscarPorId(solicitudId);
  if (!solicitud || solicitud.estudiante_id !== estudianteId) {
    throw new AppError('Solicitud no encontrada.', 404);
  }
  await solicitudModel.archivarParaEstudiante(solicitudId);
}

async function desarchivarParaAsesor(asesorId, solicitudId) {
  const solicitud = await solicitudModel.buscarPorId(solicitudId);
  if (!solicitud || solicitud.asesor_id !== asesorId) {
    throw new AppError('Solicitud no encontrada.', 404);
  }
  await solicitudModel.desarchivarParaAsesor(solicitudId);
}

async function desarchivarParaEstudiante(estudianteId, solicitudId) {
  const solicitud = await solicitudModel.buscarPorId(solicitudId);
  if (!solicitud || solicitud.estudiante_id !== estudianteId) {
    throw new AppError('Solicitud no encontrada.', 404);
  }
  await solicitudModel.desarchivarParaEstudiante(solicitudId);
}

async function eliminarParaEstudiante(estudianteId, solicitudId) {
  const solicitud = await solicitudModel.buscarPorId(solicitudId);
  if (!solicitud || solicitud.estudiante_id !== estudianteId) {
    throw new AppError('Solicitud no encontrada.', 404);
  }
  await solicitudModel.eliminarParaEstudiante(solicitudId);
}

async function eliminarParaAsesor(asesorId, solicitudId) {
  const solicitud = await solicitudModel.buscarPorId(solicitudId);
  if (!solicitud || solicitud.asesor_id !== asesorId) {
    throw new AppError('Solicitud no encontrada.', 404);
  }
  await solicitudModel.eliminarParaAsesor(solicitudId);
}

async function listarArchivadasPorEstudiante(estudianteId) {
  return solicitudModel.listarArchivadasPorEstudiante(estudianteId);
}

async function listarArchivadasPorAsesor(asesorId) {
  return solicitudModel.listarArchivadasPorAsesor(asesorId);
}

module.exports = {
  crearSolicitud,
  listarPorEstudiante,
  listarPorAsesor,
  responderSolicitud,
  cancelarSolicitud,
  archivarParaAsesor,
  archivarParaEstudiante,
  desarchivarParaAsesor,
  desarchivarParaEstudiante,
  listarArchivadasPorEstudiante,
  listarArchivadasPorAsesor,
  eliminarParaEstudiante,
  eliminarParaAsesor,
};