// src/models/asesorModel.js
const pool = require('../config/db');

async function crear(cn, usuarioId, datos) {
  const [res] = await cn.query(
    `INSERT INTO asesores (usuario_id, matricula, cuatrimestre, carrera, curriculum, estatus_general) VALUES (?, ?, ?, ?, ?, 'pendiente')`,
    [usuarioId, datos.matricula, datos.cuatrimestre, datos.carrera, datos.curriculum]
  );
  return res.insertId;
}

async function buscarPorUsuarioId(usuarioId) {
  const [rows] = await pool.query(
    `SELECT a.*, u.nombre, u.apellido_paterno, u.apellido_materno, u.correo, u.foto_perfil, u.fecha_nacimiento
     FROM asesores a JOIN usuarios u ON u.id = a.usuario_id WHERE a.usuario_id = ?`,
    [usuarioId]
  );
  return rows[0] || null;
}

async function buscarPorId(id) {
  const [rows] = await pool.query('SELECT * FROM asesores WHERE id = ?', [id]);
  return rows[0] || null;
}

async function buscarPorMatricula(matricula) {
  const [rows] = await pool.query('SELECT * FROM asesores WHERE matricula = ?', [matricula]);
  return rows[0] || null;
}

async function actualizarEstatusGeneral(id, estatus) {
  await pool.query('UPDATE asesores SET estatus_general = ? WHERE id = ?', [estatus, id]);
}

async function actualizar(id, campos) {
  const claves = Object.keys(campos);
  if (claves.length === 0) return;
  const set = claves.map((c) => `${c} = ?`).join(', ');
  const valores = claves.map((c) => campos[c]);
  await pool.query(`UPDATE asesores SET ${set} WHERE id = ?`, [...valores, id]);
}

// Buscar asesores aprobados que impartan una materia (para el buscador del estudiante)
// excluirUsuarioId: id del usuario que esta buscando (usuarios.id). Si con esa
// cuenta tambien existe un perfil de asesor (doble rol), no debe aparecer en
// su propia lista de resultados ni poder auto-solicitarse asesoria.
async function buscarPorMateria(materiaId, excluirUsuarioId) {
  const params = [materiaId];
  let filtroExclusion = '';
  if (excluirUsuarioId) {
    filtroExclusion = 'AND a.usuario_id != ?';
    params.push(excluirUsuarioId);
  }

  const [rows] = await pool.query(
    `SELECT a.id AS asesor_id, a.usuario_id, a.curriculum, a.carrera, a.cuatrimestre, u.nombre, u.apellido_paterno, u.apellido_materno, u.foto_perfil, am.estatus,
            COALESCE(cal.promedio, 0) AS calificacion_promedio,
            COALESCE(cal.total, 0) AS calificacion_total,
            (
              SELECT GROUP_CONCAT(
                CONCAT(UPPER(LEFT(h.dia_semana,1)), LOWER(SUBSTRING(h.dia_semana,2)), ' ',
                       TRIM(LEADING '0' FROM TIME_FORMAT(h.hora_inicio, '%h:%i %p')), '-', TRIM(LEADING '0' FROM TIME_FORMAT(h.hora_fin, '%h:%i %p')))
                ORDER BY FIELD(h.dia_semana,'lunes','martes','miercoles','jueves','viernes','sabado','domingo'), h.hora_inicio
                SEPARATOR ' | '
              )
              FROM horarios h WHERE h.asesor_id = a.id
            ) AS horarios
     FROM asesor_materia am
     JOIN asesores a ON a.id = am.asesor_id
     JOIN usuarios u ON u.id = a.usuario_id
     LEFT JOIN (
       SELECT asesor_id, AVG(estrellas) AS promedio, COUNT(*) AS total
       FROM calificaciones GROUP BY asesor_id
     ) cal ON cal.asesor_id = a.id
     WHERE am.materia_id = ? AND am.estatus = 'aprobado' ${filtroExclusion}`,
    params
  );
  return rows;
}

// Todos los perfiles de asesor que existen, sin importar cual sea el rol
// "principal" del usuario en la tabla usuarios (un estudiante tambien puede
// tener perfil de asesor en la misma cuenta). El panel de admin debe listar
// por existencia del perfil, no por usuarios.rol.
async function listarTodos() {
  const [rows] = await pool.query(
    `SELECT a.*, u.nombre, u.apellido_paterno, u.apellido_materno, u.correo, u.foto_perfil, u.fecha_nacimiento, u.activo, u.creado_en
     FROM asesores a JOIN usuarios u ON u.id = a.usuario_id
     ORDER BY u.creado_en DESC`
  );
  return rows;
}

module.exports = {
  crear, buscarPorUsuarioId, buscarPorId, buscarPorMatricula, actualizarEstatusGeneral, actualizar,
  buscarPorMateria, listarTodos
};