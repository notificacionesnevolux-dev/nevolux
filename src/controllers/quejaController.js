// src/controllers/quejaController.js
const quejaService = require('../services/quejaService');

async function crear(req, res, next) {
  try {
    const id = await quejaService.crearQueja(req.usuario.id, req.body.tipo, req.body.mensaje, req.body.solicitud_id ?? null);
    res.status(201).json({ ok: true, mensaje: 'Tu mensaje fue enviado al administrador.', data: { id } });
  } catch (err) { next(err); }
}

async function misQuejas(req, res, next) {
  try {
    const incluirArchivadas = req.query.archivadas === 'true';
    const data = await quejaService.listarPorUsuario(req.usuario.id, incluirArchivadas);
    res.json({ ok: true, data });
  } catch (err) { next(err); }
}

async function archivarPropia(req, res, next) {
  try {
    await quejaService.archivarPropia(req.usuario.id, req.params.id);
    res.json({ ok: true, mensaje: 'Queja archivada.' });
  } catch (err) { next(err); }
}

async function desarchivarPropia(req, res, next) {
  try {
    await quejaService.desarchivarPropia(req.usuario.id, req.params.id);
    res.json({ ok: true, mensaje: 'Queja desarchivada.' });
  } catch (err) { next(err); }
}

async function listar(req, res, next) {
  try {
    const incluirArchivadas = req.query.archivadas === 'true';
    const data = await quejaService.listarTodas(incluirArchivadas);
    res.json({ ok: true, data });
  } catch (err) { next(err); }
}

async function responder(req, res, next) {
  try {
    await quejaService.responder(req.params.id, req.body.respuesta);
    res.json({ ok: true, mensaje: 'Respuesta enviada.' });
  } catch (err) { next(err); }
}

async function archivar(req, res, next) {
  try {
    await quejaService.archivar(req.params.id, req.body.archivado);
    res.json({ ok: true, mensaje: 'Actualizado.' });
  } catch (err) { next(err); }
}

module.exports = { crear, misQuejas, listar, responder, archivar, archivarPropia, desarchivarPropia };