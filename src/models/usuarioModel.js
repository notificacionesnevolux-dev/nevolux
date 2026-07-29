// src/models/usuarioModel.js
// Solo queries. Sin logica de negocio aqui.
const pool = require('../config/db');

async function crear(cn, datos) {
  const [res] = await cn.query(
    `INSERT INTO usuarios (nombre, apellido_paterno, apellido_materno, fecha_nacimiento, correo, password_hash, rol, foto_perfil)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [datos.nombre, datos.apellido_paterno, datos.apellido_materno, datos.fecha_nacimiento,
     datos.correo, datos.password_hash, datos.rol, datos.foto_perfil || null]
  );
  return res.insertId;
}

async function buscarPorCorreo(correo) {
  const [rows] = await pool.query('SELECT * FROM usuarios WHERE correo = ?', [correo]);
  return rows[0] || null;
}

async function buscarPorId(id) {
  const [rows] = await pool.query('SELECT * FROM usuarios WHERE id = ?', [id]);
  return rows[0] || null;
}

async function actualizarDatos(id, campos) {
  const claves = Object.keys(campos);
  if (claves.length === 0) return;
  const set = claves.map((c) => `${c} = ?`).join(', ');
  const valores = claves.map((c) => campos[c]);
  await pool.query(`UPDATE usuarios SET ${set} WHERE id = ?`, [...valores, id]);
}

async function actualizarPassword(id, passwordHash) {
  await pool.query('UPDATE usuarios SET password_hash = ? WHERE id = ?', [passwordHash, id]);
}

async function guardarTokenReset(id, tokenHash, expira) {
  await pool.query('UPDATE usuarios SET reset_token = ?, reset_token_expira = ? WHERE id = ?', [tokenHash, expira, id]);
}

async function buscarPorTokenReset(tokenHash) {
  const [rows] = await pool.query(
    'SELECT * FROM usuarios WHERE reset_token = ? AND reset_token_expira > NOW()',
    [tokenHash]
  );
  return rows[0] || null;
}

async function limpiarTokenReset(id) {
  await pool.query('UPDATE usuarios SET reset_token = NULL, reset_token_expira = NULL WHERE id = ?', [id]);
}

async function eliminar(id) {
  await pool.query('DELETE FROM usuarios WHERE id = ?', [id]);
}

// Bloqueo total: mientras activo=0, authService.login ya rechaza el inicio
// de sesion de esta cuenta. deshabilitado_en guarda desde cuando, para poder
// mostrarle al admin cuanto tiempo lleva inactiva.
async function deshabilitar(id) {
  await pool.query('UPDATE usuarios SET activo = 0, deshabilitado_en = NOW() WHERE id = ?', [id]);
}

async function habilitar(id) {
  await pool.query('UPDATE usuarios SET activo = 1, deshabilitado_en = NULL WHERE id = ?', [id]);
}

// Todas las cuentas actualmente deshabilitadas (estudiante o asesor, sin
// distincion), mas recientes primero, para la vista de admin.
async function listarDeshabilitados() {
  const [rows] = await pool.query(
    `SELECT id, nombre, apellido_paterno, apellido_materno, correo, rol, deshabilitado_en
     FROM usuarios WHERE activo = 0 ORDER BY deshabilitado_en DESC`
  );
  return rows;
}

async function listarPorRol(rol) {
  const [rows] = await pool.query('SELECT id, nombre, apellido_paterno, apellido_materno, correo, activo, creado_en FROM usuarios WHERE rol = ?', [rol]);
  return rows;
}

module.exports = {
  crear, buscarPorCorreo, buscarPorId, actualizarDatos, actualizarPassword, eliminar, listarPorRol,
  guardarTokenReset, buscarPorTokenReset, limpiarTokenReset,
  deshabilitar, habilitar, listarDeshabilitados
};