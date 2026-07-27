// src/services/calificacionService.js
const AppError = require('../utils/AppError');
const calificacionModel = require('../models/calificacionModel');
const asesoriaModel = require('../models/asesoriaModel');
const solicitudModel = require('../models/solicitudModel');
const estudianteModel = require('../models/estudianteModel');

async function calificarAsesoria(usuarioId, solicitudId, estrellas, comentario) {
  const numEstrellas = Number(estrellas);
  if (!Number.isInteger(numEstrellas) || numEstrellas < 1 || numEstrellas > 5) {
    throw new AppError('La calificacion debe ser un numero entero entre 1 y 5.', 400);
  }

  const estudiante = await estudianteModel.buscarPorUsuarioId(usuarioId);
  if (!estudiante) throw new AppError('Estudiante no encontrado.', 404);

  const solicitud = await solicitudModel.buscarPorId(solicitudId);
  if (!solicitud) throw new AppError('Solicitud no encontrada.', 404);
  if (solicitud.estudiante_id !== estudiante.id) {
    throw new AppError('No puedes calificar una asesoria que no es tuya.', 403);
  }

  const asesoria = await asesoriaModel.buscarPorSolicitud(solicitudId);
  if (!asesoria) throw new AppError('No existe una asesoria asociada a esta solicitud.', 404);
  if (asesoria.estatus !== 'finalizada') {
    throw new AppError('Solo puedes calificar una asesoria ya finalizada.', 400);
  }

  const existente = await calificacionModel.buscarPorAsesoria(asesoria.id);
  if (existente) throw new AppError('Ya calificaste esta asesoria.', 409);

  await calificacionModel.crear(asesoria.id, estudiante.id, solicitud.asesor_id, numEstrellas, comentario);
  return { estatus: 'calificada' };
}

async function listarComentariosAsesor(asesorId, mostrarNombre) {
  const comentarios = await calificacionModel.listarPorAsesor(asesorId);
  return comentarios.map((c) => ({
    id: c.id,
    estrellas: c.estrellas,
    comentario: c.comentario,
    creado_en: c.creado_en,
    estudiante: mostrarNombre ? [c.nombre, c.apellido_paterno].filter(Boolean).join(' ') : 'Estudiante anónimo',
  }));
}

module.exports = { calificarAsesoria, listarComentariosAsesor };