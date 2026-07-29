// src/models/estudianteModel.js
const pool = require('../config/db');

async function crear(cn, usuarioId, datos) {
  const [res] = await cn.query(
    `INSERT INTO estudiantes (usuario_id, matricula, cuatrimestre, carrera) VALUES (?, ?, ?, ?)`,
    [usuarioId, datos.matricula, datos.cuatrimestre, datos.carrera]
  );
  return res.insertId;
}

async function buscarPorUsuarioId(usuarioId) {
  const [rows] = await pool.query(
    `SELECT e.*, u.nombre, u.apellido_paterno, u.apellido_materno, u.correo, u.foto_perfil, u.fecha_nacimiento, u.creado_en
     FROM estudiantes e JOIN usuarios u ON u.id = e.usuario_id WHERE e.usuario_id = ?`,
    [usuarioId]
  );
  return rows[0] || null;
}

async function buscarPorId(id) {
  const [rows] = await pool.query(
    `SELECT e.*, u.nombre, u.apellido_paterno, u.apellido_materno, u.correo, u.foto_perfil, u.fecha_nacimiento, u.creado_en
     FROM estudiantes e JOIN usuarios u ON u.id = e.usuario_id WHERE e.id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function buscarPorMatricula(matricula) {
  const [rows] = await pool.query('SELECT * FROM estudiantes WHERE matricula = ?', [matricula]);
  return rows[0] || null;
}

async function actualizar(id, campos) {
  const claves = Object.keys(campos);
  if (claves.length === 0) return;
  const set = claves.map((c) => `${c} = ?`).join(', ');
  const valores = claves.map((c) => campos[c]);
  await pool.query(`UPDATE estudiantes SET ${set} WHERE id = ?`, [...valores, id]);
}

// Todos los perfiles de estudiante que existen, sin importar cual sea el
// rol "principal" del usuario en la tabla usuarios (un asesor tambien puede
// tener perfil de estudiante en la misma cuenta). El panel de admin debe
// listar por existencia del perfil, no por usuarios.rol.
async function listarTodos() {
  const [rows] = await pool.query(
    `SELECT e.*, u.nombre, u.apellido_paterno, u.apellido_materno, u.correo, u.foto_perfil, u.fecha_nacimiento, u.activo, u.creado_en
     FROM estudiantes e JOIN usuarios u ON u.id = e.usuario_id
     ORDER BY u.creado_en DESC`
  );
  return rows;
}

module.exports = { crear, buscarPorUsuarioId, buscarPorId, buscarPorMatricula, actualizar, listarTodos };