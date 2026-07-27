// src/controllers/calificacionController.js
const calificacionService = require('../services/calificacionService');

async function calificar(req, res, next) {
  try {
    const { solicitud_id, estrellas, comentario } = req.body;
    const data = await calificacionService.calificarAsesoria(req.usuario.id, solicitud_id, estrellas, comentario);
    res.status(201).json({ ok: true, mensaje: 'Gracias por tu calificacion.', data });
  } catch (err) {
    next(err);
  }
}

async function listarComentarios(req, res, next) {
  try {
    const esAdmin = req.usuario.rol === 'admin';
    const data = await calificacionService.listarComentariosAsesor(req.params.asesorId, esAdmin);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

async function misComentarios(req, res, next) {
  try {
    const data = await calificacionService.listarMisComentarios(req.usuario.id);
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { calificar, listarComentarios, misComentarios };