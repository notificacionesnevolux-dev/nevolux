// src/controllers/solicitudController.js
const solicitudService = require('../services/solicitudService');
const estudianteService = require('../services/estudianteService');
const asesorService = require('../services/asesorService');
const asesorModel = require('../models/asesorModel');
const mailService = require('../services/mailService');
const AppError = require('../utils/AppError');

async function crear(req, res, next) {
  try {
    const estudiante = await estudianteService.obtenerPerfil(req.usuario.id);

    // Defensa anti-auto-solicitud: si la cuenta tambien tiene perfil de
    // asesor (doble rol), no puede mandarse una solicitud a si misma.
    const asesorDestino = await asesorModel.buscarPorId(req.body.asesor_id);
    if (asesorDestino && asesorDestino.usuario_id === req.usuario.id) {
      throw new AppError('No puedes solicitarte asesoría a ti mismo.', 400);
    }

    const id = await solicitudService.crearSolicitud(estudiante.id, req.body.asesor_id, req.body.materia_id);
    res.status(201).json({ ok: true, mensaje: 'Solicitud enviada.', data: { id } });
  } catch (err) { next(err); }
}

async function misSolicitudesEstudiante(req, res, next) {
  try {
    const estudiante = await estudianteService.obtenerPerfil(req.usuario.id);
    const data = await solicitudService.listarPorEstudiante(estudiante.id);
    res.json({ ok: true, data });
  } catch (err) { next(err); }
}

async function misSolicitudesAsesor(req, res, next) {
  try {
    const asesor = await asesorService.obtenerPerfil(req.usuario.id);
    const data = await solicitudService.listarPorAsesor(asesor.id);
    res.json({ ok: true, data });
  } catch (err) { next(err); }
}

async function responder(req, res, next) {
  try {
    const asesor = await asesorService.obtenerPerfil(req.usuario.id);
    const resultado = await solicitudService.responderSolicitud(asesor.id, req.params.id, req.body.aceptar === true);
    res.json({ ok: true, mensaje: `Solicitud ${resultado.estatus}.`, data: resultado });
  } catch (err) { next(err); }
}

async function cancelar(req, res, next) {
  try {
    let propietarioId;
    if (req.usuario.rol === 'estudiante') {
      propietarioId = (await estudianteService.obtenerPerfil(req.usuario.id)).id;
    } else if (req.usuario.rol === 'asesor') {
      propietarioId = (await asesorService.obtenerPerfil(req.usuario.id)).id;
    }
    await solicitudService.cancelarSolicitud(req.usuario.rol, propietarioId, req.params.id);
    res.json({ ok: true, mensaje: 'Solicitud cancelada.' });
  } catch (err) { next(err); }
}

async function archivarAsesor(req, res, next) {
  try {
    const asesor = await asesorService.obtenerPerfil(req.usuario.id);
    await solicitudService.archivarParaAsesor(asesor.id, req.params.id);
    res.json({ ok: true, mensaje: 'Solicitud archivada.' });
  } catch (err) { next(err); }
}

async function archivarEstudiante(req, res, next) {
  try {
    const estudiante = await estudianteService.obtenerPerfil(req.usuario.id);
    await solicitudService.archivarParaEstudiante(estudiante.id, req.params.id);
    res.json({ ok: true, mensaje: 'Solicitud archivada.' });
  } catch (err) { next(err); }
}

async function desarchivarAsesor(req, res, next) {
  try {
    const asesor = await asesorService.obtenerPerfil(req.usuario.id);
    await solicitudService.desarchivarParaAsesor(asesor.id, req.params.id);
    res.json({ ok: true, mensaje: 'Solicitud desarchivada.' });
  } catch (err) { next(err); }
}

async function desarchivarEstudiante(req, res, next) {
  try {
    const estudiante = await estudianteService.obtenerPerfil(req.usuario.id);
    await solicitudService.desarchivarParaEstudiante(estudiante.id, req.params.id);
    res.json({ ok: true, mensaje: 'Solicitud desarchivada.' });
  } catch (err) { next(err); }
}

async function misSolicitudesArchivadasEstudiante(req, res, next) {
  try {
    const estudiante = await estudianteService.obtenerPerfil(req.usuario.id);
    const data = await solicitudService.listarArchivadasPorEstudiante(estudiante.id);
    res.json({ ok: true, data });
  } catch (err) { next(err); }
}

async function misSolicitudesArchivadasAsesor(req, res, next) {
  try {
    const asesor = await asesorService.obtenerPerfil(req.usuario.id);
    const data = await solicitudService.listarArchivadasPorAsesor(asesor.id);
    res.json({ ok: true, data });
  } catch (err) { next(err); }
}

async function eliminarEstudiante(req, res, next) {
  try {
    const estudiante = await estudianteService.obtenerPerfil(req.usuario.id);
    await solicitudService.eliminarParaEstudiante(estudiante.id, req.params.id);
    res.json({ ok: true, mensaje: 'Chat eliminado de tu historial.' });
  } catch (err) { next(err); }
}

async function eliminarAsesor(req, res, next) {
  try {
    const asesor = await asesorService.obtenerPerfil(req.usuario.id);
    await solicitudService.eliminarParaAsesor(asesor.id, req.params.id);
    res.json({ ok: true, mensaje: 'Chat eliminado de tu historial.' });
  } catch (err) { next(err); }
}

module.exports = {
  crear,
  misSolicitudesEstudiante,
  misSolicitudesAsesor,
  responder,
  cancelar,
  archivarAsesor,
  archivarEstudiante,
  desarchivarAsesor,
  desarchivarEstudiante,
  misSolicitudesArchivadasEstudiante,
  misSolicitudesArchivadasAsesor,
  eliminarEstudiante,
  eliminarAsesor,
};