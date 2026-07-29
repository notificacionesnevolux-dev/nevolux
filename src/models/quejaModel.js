// src/models/quejaModel.js
const pool = require('../config/db');

async function crear(usuarioId, tipo, mensaje, solicitudId = null) {
  const [res] = await pool.query(
    `INSERT INTO quejas_sugerencias (usuario_id, solicitud_id, tipo, mensaje, estatus) VALUES (?, ?, ?, ?, 'pendiente')`,
    [usuarioId, solicitudId, tipo, mensaje]
  );
  return res.insertId;
}

function mapQuejaConUsuario(r) {
  return {
    id: r.id,
    usuario_id: r.usuario_id,
    solicitud_id: r.solicitud_id,
    tipo: r.tipo,
    mensaje: r.mensaje,
    estatus: r.estatus,
    respuesta_admin: r.respuesta_admin,
    creado_en: r.creado_en,
    // Datos planos (compatibilidad con codigo existente que use queja.nombre, etc.)
    nombre: r.nombre,
    apellido_paterno: r.apellido_paterno,
    correo: r.correo,
    rol: r.rol,
    // Datos anidados (para frontend que use queja.usuario.nombre)
    usuario: {
      nombre: r.nombre,
      apellido_paterno: r.apellido_paterno,
      correo: r.correo,
      rol: r.rol
    }
  };
}

// El admin solo puede revisar los mensajes de una conversacion si esta fue
// reportada mediante una queja. Esto evita que el administrador tenga acceso
// libre a cualquier chat; solo puede investigar cuando hay un reporte real.
async function existeQuejaPorSolicitud(solicitudId) {
  const [rows] = await pool.query(
    'SELECT 1 FROM quejas_sugerencias WHERE solicitud_id = ? LIMIT 1',
    [solicitudId]
  );
  return rows.length > 0;
}

async function listarTodas(incluirArchivadas = false) {
  const filtro = incluirArchivadas ? '' : 'WHERE q.archivado = 0';
  const [rows] = await pool.query(
    `SELECT q.*, u.nombre, u.apellido_paterno, u.correo, u.rol
     FROM quejas_sugerencias q JOIN usuarios u ON u.id = q.usuario_id
     ${filtro}
     ORDER BY q.creado_en DESC`
  );
  return rows.map(mapQuejaConUsuario);
}

async function archivar(id, archivado) {
  await pool.query('UPDATE quejas_sugerencias SET archivado = ? WHERE id = ?', [archivado ? 1 : 0, id]);
}

async function listarPorUsuario(usuarioId, incluirArchivadas = false) {
  const filtroArchivado = incluirArchivadas ? '' : 'AND q.archivado_usuario = 0';
  const [rows] = await pool.query(
    `SELECT q.*, u.nombre, u.apellido_paterno, u.correo, u.rol
     FROM quejas_sugerencias q JOIN usuarios u ON u.id = q.usuario_id
     WHERE q.usuario_id = ? ${filtroArchivado}
     ORDER BY q.creado_en DESC`,
    [usuarioId]
  );
  return rows.map(mapQuejaConUsuario);
}

async function archivarParaUsuario(id) {
  await pool.query('UPDATE quejas_sugerencias SET archivado_usuario = 1 WHERE id = ?', [id]);
}

async function desarchivarParaUsuario(id) {
  await pool.query('UPDATE quejas_sugerencias SET archivado_usuario = 0 WHERE id = ?', [id]);
}

async function buscarPorId(id) {
  const [rows] = await pool.query('SELECT * FROM quejas_sugerencias WHERE id = ?', [id]);
  return rows[0] || null;
}

async function responder(id, respuesta) {
  await pool.query(
    `UPDATE quejas_sugerencias SET respuesta_admin = ?, estatus = 'atendida' WHERE id = ?`,
    [respuesta, id]
  );
}

module.exports = {
  crear, listarTodas, listarPorUsuario, buscarPorId, responder, archivar, archivarParaUsuario, desarchivarParaUsuario,
  existeQuejaPorSolicitud
};