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

module.exports = { calificar };