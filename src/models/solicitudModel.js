// src/models/solicitudModel.js
const pool = require('../config/db');

async function crear(estudianteId, asesorId, materiaId) {
  const [res] = await pool.query(
    `INSERT INTO solicitudes (estudiante_id, asesor_id, materia_id, estatus) VALUES (?, ?, ?, 'pendiente')`,
    [estudianteId, asesorId, materiaId]
  );
  return res.insertId;
}

async function buscarPorId(id) {
  const [rows] = await pool.query('SELECT * FROM solicitudes WHERE id = ?', [id]);
  return rows[0] || null;
}

// Para evitar solicitudes duplicadas: revisa si ya existe una solicitud
// "activa" (pendiente o aceptada, es decir aun no resuelta/finalizada) del
// mismo estudiante hacia el mismo asesor para la misma materia.
async function buscarActiva(estudianteId, asesorId, materiaId) {
  const [rows] = await pool.query(
    `SELECT id, estatus FROM solicitudes
     WHERE estudiante_id = ? AND asesor_id = ? AND materia_id = ?
       AND estatus IN ('pendiente', 'aceptada')
     LIMIT 1`,
    [estudianteId, asesorId, materiaId]
  );
  return rows[0] || null;
}

function mapPorEstudiante(r) {
  return {
    ...r,
    estado: r.estatus,
    materia: { nombre: r.materia_nombre },
    asesor: { nombre: r.asesor_nombre },
  };
}

function mapPorAsesor(r) {
  return {
    ...r,
    estado: r.estatus,
    materia: { nombre: r.materia_nombre },
    estudiante: { nombre: r.estudiante_nombre, carrera: r.estudiante_carrera, cuatrimestre: r.estudiante_cuatrimestre },
  };
}

async function listarPorEstudiante(estudianteId) {
  const [rows] = await pool.query(
    `SELECT s.*, m.nombre AS materia_nombre, u.nombre AS asesor_nombre
     FROM solicitudes s
     JOIN materias m ON m.id = s.materia_id
     JOIN asesores a ON a.id = s.asesor_id
     JOIN usuarios u ON u.id = a.usuario_id
     WHERE s.estudiante_id = ? AND s.archivado_estudiante = 0 AND s.eliminado_estudiante = 0
     ORDER BY s.creado_en DESC`,
    [estudianteId]
  );
  return rows.map(mapPorEstudiante);
}

async function listarPorAsesor(asesorId) {
  const [rows] = await pool.query(
    `SELECT s.*, m.nombre AS materia_nombre, u.nombre AS estudiante_nombre,
            e.carrera AS estudiante_carrera, e.cuatrimestre AS estudiante_cuatrimestre
     FROM solicitudes s
     JOIN materias m ON m.id = s.materia_id
     JOIN estudiantes e ON e.id = s.estudiante_id
     JOIN usuarios u ON u.id = e.usuario_id
     WHERE s.asesor_id = ? AND s.archivado_asesor = 0 AND s.eliminado_asesor = 0
     ORDER BY s.creado_en DESC`,
    [asesorId]
  );
  return rows.map(mapPorAsesor);
}

async function actualizarEstatus(id, estatus) {
  await pool.query('UPDATE solicitudes SET estatus = ? WHERE id = ?', [estatus, id]);
}

async function archivarParaAsesor(id) {
  await pool.query('UPDATE solicitudes SET archivado_asesor = 1 WHERE id = ?', [id]);
}

async function archivarParaEstudiante(id) {
  await pool.query('UPDATE solicitudes SET archivado_estudiante = 1 WHERE id = ?', [id]);
}

async function desarchivarParaAsesor(id) {
  await pool.query('UPDATE solicitudes SET archivado_asesor = 0 WHERE id = ?', [id]);
}

async function desarchivarParaEstudiante(id) {
  await pool.query('UPDATE solicitudes SET archivado_estudiante = 0 WHERE id = ?', [id]);
}

async function eliminarParaEstudiante(id) {
  await pool.query('UPDATE solicitudes SET eliminado_estudiante = 1 WHERE id = ?', [id]);
}

async function eliminarParaAsesor(id) {
  await pool.query('UPDATE solicitudes SET eliminado_asesor = 1 WHERE id = ?', [id]);
}

async function listarArchivadasPorEstudiante(estudianteId) {
  const [rows] = await pool.query(
    `SELECT s.*, m.nombre AS materia_nombre, u.nombre AS asesor_nombre
     FROM solicitudes s
     JOIN materias m ON m.id = s.materia_id
     JOIN asesores a ON a.id = s.asesor_id
     JOIN usuarios u ON u.id = a.usuario_id
     WHERE s.estudiante_id = ? AND s.archivado_estudiante = 1 AND s.eliminado_estudiante = 0
     ORDER BY s.creado_en DESC`,
    [estudianteId]
  );
  return rows.map(mapPorEstudiante);
}

async function listarArchivadasPorAsesor(asesorId) {
  const [rows] = await pool.query(
    `SELECT s.*, m.nombre AS materia_nombre, u.nombre AS estudiante_nombre,
            e.carrera AS estudiante_carrera, e.cuatrimestre AS estudiante_cuatrimestre
     FROM solicitudes s
     JOIN materias m ON m.id = s.materia_id
     JOIN estudiantes e ON e.id = s.estudiante_id
     JOIN usuarios u ON u.id = e.usuario_id
     WHERE s.asesor_id = ? AND s.archivado_asesor = 1 AND s.eliminado_asesor = 0
     ORDER BY s.creado_en DESC`,
    [asesorId]
  );
  return rows.map(mapPorAsesor);
}

// Para el administrador: todas las solicitudes/chats de un estudiante, sin
// importar si el estudiante ya las archivo de su propia vista (el admin
// necesita poder revisarlas igual, por ejemplo ante una queja).
async function listarTodasPorEstudiante(estudianteId) {
  const [rows] = await pool.query(
    `SELECT s.*, m.nombre AS materia_nombre, u.nombre AS asesor_nombre
     FROM solicitudes s
     JOIN materias m ON m.id = s.materia_id
     JOIN asesores a ON a.id = s.asesor_id
     JOIN usuarios u ON u.id = a.usuario_id
     WHERE s.estudiante_id = ? ORDER BY s.creado_en DESC`,
    [estudianteId]
  );
  return rows.map(mapPorEstudiante);
}

// Igual que arriba pero desde el lado del asesor.
async function listarTodasPorAsesor(asesorId) {
  const [rows] = await pool.query(
    `SELECT s.*, m.nombre AS materia_nombre, u.nombre AS estudiante_nombre,
            e.carrera AS estudiante_carrera, e.cuatrimestre AS estudiante_cuatrimestre
     FROM solicitudes s
     JOIN materias m ON m.id = s.materia_id
     JOIN estudiantes e ON e.id = s.estudiante_id
     JOIN usuarios u ON u.id = e.usuario_id
     WHERE s.asesor_id = ? ORDER BY s.creado_en DESC`,
    [asesorId]
  );
  return rows.map(mapPorAsesor);
}

module.exports = {
  crear,
  buscarPorId,
  buscarActiva,
  listarPorEstudiante,
  listarPorAsesor,
  actualizarEstatus,
  archivarParaAsesor,
  archivarParaEstudiante,
  desarchivarParaAsesor,
  desarchivarParaEstudiante,
  listarArchivadasPorEstudiante,
  listarArchivadasPorAsesor,
  listarTodasPorEstudiante,
  listarTodasPorAsesor,
  eliminarParaEstudiante,
  eliminarParaAsesor,
};