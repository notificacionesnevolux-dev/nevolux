// src/services/estudianteService.js
const bcrypt = require('bcryptjs');
const AppError = require('../utils/AppError');
const pool = require('../config/db');
const estudianteModel = require('../models/estudianteModel');
const usuarioModel = require('../models/usuarioModel');
const asesorModel = require('../models/asesorModel');
const asesorMateriaModel = require('../models/asesorMateriaModel');
const materiaModel = require('../models/materiaModel');
const authService = require('./authService');
const { calcularCuatrimestreActualDelEstudiante } = require('../utils/calcularCuatrimestre');

async function obtenerPerfil(usuarioId) {
  const perfil = await estudianteModel.buscarPorUsuarioId(usuarioId);
  if (!perfil) throw new AppError('Estudiante no encontrado.', 404);

  const cuatrimestreInicialRegistrado = perfil.cuatrimestre;
  const fechaDeRegistroUsuario = perfil.creado_en;

  const resultadoCalculo = calcularCuatrimestreActualDelEstudiante(
    cuatrimestreInicialRegistrado,
    fechaDeRegistroUsuario
  );

  // El cuatrimestre que se muestra siempre es el calculado al vuelo,
  // sin sobreescribir el valor "inicial" guardado en la base de datos.
  perfil.cuatrimestre = resultadoCalculo.cuatrimestreFinal;

  // El estatus de egresado sí conviene persistirlo: solo ocurre una vez
  // en la vida del estudiante, así que lo guardamos la primera vez que
  // se detecta, para no tener que recalcularlo en reportes futuros.
  if (resultadoCalculo.debeMarcarseComoEgresado && !perfil.egresado) {
    await estudianteModel.actualizar(perfil.id, { egresado: 1 });
    perfil.egresado = 1;
  }

  return perfil;
}

async function actualizarPerfil(usuarioId, campos) {
  const usuarioCampos = {};
  const estudianteCampos = {};

  ['nombre', 'apellido_paterno', 'apellido_materno', 'foto_perfil', 'fecha_nacimiento'].forEach((c) => {
    if (campos[c] !== undefined) usuarioCampos[c] = campos[c];
  });
  ['cuatrimestre', 'carrera'].forEach((c) => {
    if (campos[c] !== undefined) estudianteCampos[c] = campos[c];
  });

  if (Object.keys(usuarioCampos).length) await usuarioModel.actualizarDatos(usuarioId, usuarioCampos);

  if (Object.keys(estudianteCampos).length) {
    const perfil = await estudianteModel.buscarPorUsuarioId(usuarioId);
    await estudianteModel.actualizar(perfil.id, estudianteCampos);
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

// Buscador de asesores por materia (lo usa el estudiante para elegir a quien pedir asesoria)
// usuarioId: id del usuario que esta buscando. Se excluye a si mismo de los
// resultados por si tiene doble rol (estudiante + asesor de esa materia),
// para que no aparezca en su propia lista ni pueda auto-solicitarse.
async function buscarAsesoresPorMateria(materiaId, usuarioId) {
  return asesorModel.buscarPorMateria(materiaId, usuarioId);
}

/**
 * Un estudiante (a partir de 4to cuatrimestre) puede pedir tambien un perfil
 * de asesor, usando la misma cuenta. Sigue exactamente la misma regla de
 * negocio que el registro normal de asesor: cuatrimestre >= 4, una materia,
 * curriculum, y queda 'pendiente' hasta que apruebe el examen de
 * certificacion (y el admin revise esa materia), igual que cualquier asesor
 * nuevo. No se puede acceder a las funciones de asesor hasta aprobar.
 */
async function solicitarPerfilAsesor(usuarioId, datos) {
  const { materia_id, curriculum } = datos || {};

  const perfilEstudiante = await estudianteModel.buscarPorUsuarioId(usuarioId);
  if (!perfilEstudiante) throw new AppError('Estudiante no encontrado.', 404);

  const yaTienePerfilAsesor = await asesorModel.buscarPorUsuarioId(usuarioId);
  if (yaTienePerfilAsesor) {
    throw new AppError('Ya tienes un perfil de asesor en esta cuenta.', 409);
  }

  // Se usa el cuatrimestre calculado al vuelo (no el guardado al registrarse),
  // igual que en obtenerPerfil, para que sea justo con quien ya avanzo.
  const { cuatrimestreFinal } = calcularCuatrimestreActualDelEstudiante(
    perfilEstudiante.cuatrimestre,
    perfilEstudiante.creado_en
  );
  if (cuatrimestreFinal < 4) {
    throw new AppError('Solo pueden ser asesores estudiantes de 4to cuatrimestre en adelante.', 400);
  }

  if (!curriculum || !String(curriculum).trim()) {
    throw new AppError('El curriculum es obligatorio.', 400);
  }

  const materia = await materiaModel.buscarPorId(materia_id);
  if (!materia) throw new AppError('La materia seleccionada no existe.', 400);

  // El asesor usa su propia matricula de estudiante como identificador;
  // aqui solo se valida que no exista ya como matricula de asesor (son
  // tablas y restricciones UNIQUE independientes).
  const matriculaExistente = await asesorModel.buscarPorMatricula(perfilEstudiante.matricula);
  if (matriculaExistente) {
    throw new AppError('Esa matricula ya esta registrada como asesor.', 409);
  }

  const cn = await pool.getConnection();
  let asesorId;
  try {
    await cn.beginTransaction();
    asesorId = await asesorModel.crear(cn, usuarioId, {
      matricula: perfilEstudiante.matricula,
      cuatrimestre: cuatrimestreFinal,
      carrera: perfilEstudiante.carrera,
      curriculum
    });
    await asesorMateriaModel.crear(cn, asesorId, materia_id);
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
    asesorId,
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

module.exports = {
  obtenerPerfil, actualizarPerfil, cambiarPassword, buscarAsesoresPorMateria, solicitarPerfilAsesor
};