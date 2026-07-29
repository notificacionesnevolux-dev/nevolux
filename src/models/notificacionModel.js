// src/models/notificacionModel.js
const pool = require('../config/db');

async function crear(usuarioId, tipo, mensaje, referenciaId = null) {
  const [res] = await pool.query(
    `INSERT INTO notificaciones (usuario_id, tipo, mensaje, referencia_id) VALUES (?, ?, ?, ?)`,
    [usuarioId, tipo, mensaje, referenciaId]
  );
  return res.insertId;
}

async function listarPorUsuario(usuarioId) {
  const [rows] = await pool.query(
    `SELECT * FROM notificaciones WHERE usuario_id = ? ORDER BY creado_en DESC LIMIT 30`,
    [usuarioId]
  );
  return rows;
}

async function contarNoLeidas(usuarioId) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total FROM notificaciones WHERE usuario_id = ? AND leida = 0`,
    [usuarioId]
  );
  return rows[0].total;
}

async function marcarLeida(id, usuarioId) {
  await pool.query('UPDATE notificaciones SET leida = 1 WHERE id = ? AND usuario_id = ?', [id, usuarioId]);
}

async function marcarTodasLeidas(usuarioId) {
  await pool.query('UPDATE notificaciones SET leida = 1 WHERE usuario_id = ?', [usuarioId]);
}

async function eliminar(id, usuarioId) {
  await pool.query('DELETE FROM notificaciones WHERE id = ? AND usuario_id = ?', [id, usuarioId]);
}

async function eliminarTodas(usuarioId) {
  await pool.query('DELETE FROM notificaciones WHERE usuario_id = ?', [usuarioId]);
}

module.exports = {
  crear,
  listarPorUsuario,
  contarNoLeidas,
  marcarLeida,
  marcarTodasLeidas,
  eliminar,
  eliminarTodas,
};