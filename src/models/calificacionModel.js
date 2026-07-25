// src/models/calificacionModel.js
const pool = require('../config/db');

async function crear(asesoriaId, estudianteId, asesorId, estrellas, comentario) {
  const [res] = await pool.query(
    `INSERT INTO calificaciones (asesoria_id, estudiante_id, asesor_id, estrellas, comentario) VALUES (?, ?, ?, ?, ?)`,
    [asesoriaId, estudianteId, asesorId, estrellas, comentario || null]
  );
  return res.insertId;
}

async function buscarPorAsesoria(asesoriaId) {
  const [rows] = await pool.query('SELECT * FROM calificaciones WHERE asesoria_id = ?', [asesoriaId]);
  return rows[0] || null;
}

async function promedioPorAsesor(asesorId) {
  const [rows] = await pool.query(
    `SELECT COALESCE(AVG(estrellas), 0) AS promedio, COUNT(*) AS total
     FROM calificaciones WHERE asesor_id = ?`,
    [asesorId]
  );
  return rows[0];
}

module.exports = { crear, buscarPorAsesoria, promedioPorAsesor };