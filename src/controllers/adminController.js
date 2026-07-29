// src/controllers/adminController.js
const adminService = require('../services/adminService');
const chatService = require('../services/chatService');

async function listarEstudiantes(req, res, next) {
  try {
    const data = await adminService.listarEstudiantes();
    res.json({ ok: true, data });
  } catch (err) { next(err); }
}

async function listarAsesores(req, res, next) {
  try {
    const data = await adminService.listarAsesores();
    res.json({ ok: true, data });
  } catch (err) { next(err); }
}

async function eliminarCuenta(req, res, next) {
  try {
    await adminService.eliminarCuenta(req.params.id);
    res.json({ ok: true, mensaje: 'Cuenta eliminada.' });
  } catch (err) { next(err); }
}

async function restablecerPassword(req, res, next) {
  try {
    await adminService.restablecerPassword(req.params.id, req.body.password_nueva);
    res.json({ ok: true, mensaje: 'Contraseña restablecida.' });
  } catch (err) { next(err); }
}

async function deshabilitarCuenta(req, res, next) {
  try {
    await adminService.deshabilitarCuenta(req.params.id);
    res.json({ ok: true, mensaje: 'Cuenta deshabilitada.' });
  } catch (err) { next(err); }
}

async function habilitarCuenta(req, res, next) {
  try {
    await adminService.habilitarCuenta(req.params.id);
    res.json({ ok: true, mensaje: 'Cuenta habilitada.' });
  } catch (err) { next(err); }
}

async function listarCuentasDeshabilitadas(req, res, next) {
  try {
    const data = await adminService.listarCuentasDeshabilitadas();
    res.json({ ok: true, data });
  } catch (err) { next(err); }
}

async function editarEstudiante(req, res, next) {
  try {
    await adminService.editarEstudiante(req.params.id, req.body);
    res.json({ ok: true, mensaje: 'Estudiante actualizado.' });
  } catch (err) { next(err); }
}

async function editarAsesor(req, res, next) {
  try {
    await adminService.editarAsesor(req.params.id, req.body);
    res.json({ ok: true, mensaje: 'Asesor actualizado.' });
  } catch (err) { next(err); }
}

async function revisarSolicitudAsesor(req, res, next) {
  try {
    await adminService.revisarSolicitudAsesor(req.params.asesorMateriaId, req.body.aprobar === true);
    res.json({ ok: true, mensaje: 'Revision aplicada.' });
  } catch (err) { next(err); }
}

async function detalleIntentoAsesor(req, res, next) {
  try {
    const data = await adminService.obtenerDetalleIntento(req.params.asesorMateriaId);
    res.json({ ok: true, data });
  } catch (err) { next(err); }
}

async function listarSolicitudesUsuario(req, res, next) {
  try {
    const data = await adminService.listarSolicitudesDeUsuario(req.params.usuarioId);
    res.json({ ok: true, data });
  } catch (err) { next(err); }
}

async function verChatAdmin(req, res, next) {
  try {
    const data = await chatService.listarMensajesAdmin(req.params.solicitudId);
    res.json({ ok: true, data });
  } catch (err) { next(err); }
}

module.exports = {
  listarEstudiantes,
  listarAsesores,
  eliminarCuenta,
  restablecerPassword,
  editarEstudiante,
  editarAsesor,
  revisarSolicitudAsesor,
  detalleIntentoAsesor,
  listarSolicitudesUsuario,
  verChatAdmin,
  deshabilitarCuenta,
  habilitarCuenta,
  listarCuentasDeshabilitadas,
};