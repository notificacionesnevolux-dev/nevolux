// src/services/quejaService.js
const AppError = require('../utils/AppError');
const quejaModel = require('../models/quejaModel');

async function crearQueja(usuarioId, tipo, mensaje) {
  if (!['queja', 'sugerencia'].includes(tipo)) {
    throw new AppError('Tipo invalido, debe ser "queja" o "sugerencia".', 400);
  }
  return quejaModel.crear(usuarioId, tipo, mensaje);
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