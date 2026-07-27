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

// Lista los comentarios que un asesor ha recibido, con el nombre del
// estudiante que calificó, para que otros estudiantes (o el admin) puedan
// leerlos antes de decidir si solicitar asesoria con el.
async function listarPorAsesor(asesorId) {
  const [rows] = await pool.query(
    `SELECT c.id, c.estrellas, c.comentario, c.creado_en,
            u.nombre, u.apellido_paterno
     FROM calificaciones c
     JOIN estudiantes e ON e.id = c.estudiante_id
     JOIN usuarios u ON u.id = e.usuario_id
     WHERE c.asesor_id = ?
     ORDER BY c.creado_en DESC`,
    [asesorId]
  );
  return rows;
}

module.exports = { crear, buscarPorAsesoria, promedioPorAsesor, listarPorAsesor };