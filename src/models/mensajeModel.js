// src/models/mensajeModel.js
const pool = require('../config/db');

async function crear(solicitudId, emisorId, texto) {
  const [res] = await pool.query(
    'INSERT INTO mensajes (solicitud_id, emisor_id, texto) VALUES (?, ?, ?)',
    [solicitudId, emisorId, texto]
  );
  return res.insertId;
}

// Determinamos el rol comparando contra los participantes reales de ESA
// conversacion (no contra usuarios.rol), porque una cuenta con doble rol
// podria tener un rol "principal" distinto al papel que jugo en este chat.
async function listarPorSolicitud(solicitudId) {
  const [rows] = await pool.query(
    `SELECT msg.*, u.nombre, u.apellido_paterno,
            CASE WHEN msg.emisor_id = eu.usuario_id THEN 'estudiante'
                 WHEN msg.emisor_id = au.usuario_id THEN 'asesor'
                 ELSE NULL END AS rol_en_conversacion
     FROM mensajes msg
     JOIN usuarios u ON u.id = msg.emisor_id
     JOIN solicitudes s ON s.id = msg.solicitud_id
     JOIN estudiantes eu ON eu.id = s.estudiante_id
     JOIN asesores au ON au.id = s.asesor_id
     WHERE msg.solicitud_id = ? ORDER BY msg.enviado_en ASC`,
    [solicitudId]
  );
  return rows;
}

module.exports = { crear, listarPorSolicitud };