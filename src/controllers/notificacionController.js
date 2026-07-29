// src/controllers/notificacionController.js
const notificacionModel = require('../models/notificacionModel');

async function listar(req, res, next) {
  try {
    const data = await notificacionModel.listarPorUsuario(req.usuario.id);
    res.json({ ok: true, data });
  } catch (err) { next(err); }
}

async function noLeidas(req, res, next) {
  try {
    const total = await notificacionModel.contarNoLeidas(req.usuario.id);
    res.json({ ok: true, data: { total } });
  } catch (err) { next(err); }
}

async function marcarLeida(req, res, next) {
  try {
    await notificacionModel.marcarLeida(req.params.id, req.usuario.id);
    res.json({ ok: true });
  } catch (err) { next(err); }
}

async function marcarTodasLeidas(req, res, next) {
  try {
    await notificacionModel.marcarTodasLeidas(req.usuario.id);
    res.json({ ok: true });
  } catch (err) { next(err); }
}

async function eliminar(req, res, next) {
  try {
    await notificacionModel.eliminar(req.params.id, req.usuario.id);
    res.json({ ok: true });
  } catch (err) { next(err); }
}

async function eliminarTodas(req, res, next) {
  try {
    await notificacionModel.eliminarTodas(req.usuario.id);
    res.json({ ok: true });
  } catch (err) { next(err); }
}

module.exports = { listar, noLeidas, marcarLeida, marcarTodasLeidas, eliminar, eliminarTodas };