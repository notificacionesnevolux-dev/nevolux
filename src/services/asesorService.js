// src/services/asesorService.js
const bcrypt = require('bcryptjs');
const AppError = require('../utils/AppError');
const pool = require('../config/db');
const asesorModel = require('../models/asesorModel');
const usuarioModel = require('../models/usuarioModel');
const estudianteModel = require('../models/estudianteModel');
const horarioModel = require('../models/horarioModel');
const asesorMateriaModel = require('../models/asesorMateriaModel');
const authService = require('./authService');

const CARRERAS_VALIDAS = ['Desarrollo de Software', 'Redes Digitales'];

/**
 * Un asesor ya validado puede pedir tener tambien un perfil de estudiante,
 * usando la misma cuenta (mismo correo institucional, mismo login). Esto
 * crea la fila en `estudiantes` ligada al mismo usuario_id y devuelve un
 * token nuevo con ambos roles para que el frontend pueda cambiar de vista.
 */
async function solicitarPerfilEstudiante(usuarioId, datos) {
  const { matricula, cuatrimestre, carrera } = datos || {};

  if (!matricula || !String(matricula).trim()) {
    throw new AppError('La matricula es obligatoria.', 400);
  }
  const cuatrimestreNum = Number(cuatrimestre);
  if (!Number.isInteger(cuatrimestreNum) || cuatrimestreNum < 1 || cuatrimestreNum > 10) {
    throw new AppError('El cuatrimestre debe estar entre 1 y 10.', 400);
  }
  if (!CARRERAS_VALIDAS.includes(carrera)) {
    throw new AppError('Carrera invalida.', 400);
  }

  const yaTienePerfilEstudiante = await estudianteModel.buscarPorUsuarioId(usuarioId);
  if (yaTienePerfilEstudiante) {
    throw new AppError('Ya tienes un perfil de estudiante en esta cuenta.', 409);
  }

  const matriculaExistente = await estudianteModel.buscarPorMatricula(matricula);
  if (matriculaExistente) {
    throw new AppError('Esa matricula ya esta registrada como estudiante.', 409);
  }

  const cn = await pool.getConnection();
  try {
    await cn.beginTransaction();
    await estudianteModel.crear(cn, usuarioId, { matricula, cuatrimestre: cuatrimestreNum, carrera });
    await cn.commit();
  } catch (err) {
    await cn.rollback();
    throw err;
  } finally {
    cn.release();
  }

  const usuario = await usuarioModel.buscarPorId(usuarioId);
  const roles = await authService.obtenerRolesDisponibles(usuario);
  const token = authService.generarToken(usuario, roles);

  return {
    token,
    roles,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      rol: usuario.rol,
      roles,
      foto_perfil: usuario.foto_perfil
    }
  };
}

async function obtenerPerfil(usuarioId) {
  const perfil = await asesorModel.buscarPorUsuarioId(usuarioId);
  if (!perfil) throw new AppError('Asesor no encontrado.', 404);
  const materias = await asesorMateriaModel.listarPorAsesor(perfil.id);
  const horarios = await horarioModel.listarPorAsesor(perfil.id);
  return { ...perfil, materias, horarios };
}

async function actualizarPerfil(usuarioId, campos) {
  const usuarioCampos = {};
  const asesorCampos = {};

  ['nombre', 'apellido_paterno', 'apellido_materno', 'foto_perfil', 'fecha_nacimiento'].forEach((c) => {
    if (campos[c] !== undefined) usuarioCampos[c] = campos[c];
  });
  ['cuatrimestre', 'curriculum'].forEach((c) => {
    if (campos[c] !== undefined) asesorCampos[c] = campos[c];
  });

  if (Object.keys(usuarioCampos).length) await usuarioModel.actualizarDatos(usuarioId, usuarioCampos);

  if (Object.keys(asesorCampos).length) {
    const perfil = await asesorModel.buscarPorUsuarioId(usuarioId);
    await asesorModel.actualizar(perfil.id, asesorCampos);
  }

  return obtenerPerfil(usuarioId);
}

async function cambiarPassword(usuarioId, passwordActual, passwordNueva) {
  const usuario = await usuarioModel.buscarPorId(usuarioId);
  const ok = await bcrypt.compare(passwordActual, usuario.password_hash);
  if (!ok) throw new AppError('La contraseña actual no es correcta.', 400);

  const hash = await bcrypt.hash(passwordNueva, 10);
  await usuarioModel.actualizarPassword(usuarioId, hash);
}

async function agregarHorario(asesorId, datos) {
  if (datos.hora_inicio >= datos.hora_fin) {
    throw new AppError('La hora de inicio debe ser menor a la hora de fin.', 400);
  }
  return horarioModel.crear(asesorId, datos);
}

async function actualizarHorario(asesorId, horarioId, campos) {
  const horario = await horarioModel.buscarPorId(horarioId);
  if (!horario || horario.asesor_id !== asesorId) {
    throw new AppError('Horario no encontrado.', 404);
  }
  await horarioModel.actualizar(horarioId, campos);
}

async function eliminarHorario(asesorId, horarioId) {
  const horario = await horarioModel.buscarPorId(horarioId);
  if (!horario || horario.asesor_id !== asesorId) {
    throw new AppError('Horario no encontrado.', 404);
  }
  await horarioModel.eliminar(horarioId);
}

module.exports = {
  obtenerPerfil, actualizarPerfil, cambiarPassword, agregarHorario, actualizarHorario, eliminarHorario,
  solicitarPerfilEstudiante
};