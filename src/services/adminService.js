// src/services/adminService.js
const bcrypt = require('bcryptjs');
const AppError = require('../utils/AppError');
const usuarioModel = require('../models/usuarioModel');
const asesorMateriaModel = require('../models/asesorMateriaModel');
const asesorModel = require('../models/asesorModel');
const estudianteModel = require('../models/estudianteModel');
const intentoModel = require('../models/intentoExamenModel');
const preguntaModel = require('../models/preguntaModel');
const calificacionModel = require('../models/calificacionModel');

async function listarEstudiantes() {
  const usuarios = await usuarioModel.listarPorRol('estudiante');
  return Promise.all(
    usuarios.map(async (u) => {
      const estudiante = await estudianteModel.buscarPorUsuarioId(u.id);
      return {
        ...u,
        matricula: estudiante ? estudiante.matricula : null,
        cuatrimestre: estudiante ? estudiante.cuatrimestre : null,
        carrera: estudiante ? estudiante.carrera : null,
      };
    })
  );
}

async function listarAsesores() {
  const usuarios = await usuarioModel.listarPorRol('asesor');
  return Promise.all(
    usuarios.map(async (u) => {
      const asesor = await asesorModel.buscarPorUsuarioId(u.id);
      const materias = asesor ? await asesorMateriaModel.listarPorAsesor(asesor.id) : [];
      const calificacion = asesor ? await calificacionModel.promedioPorAsesor(asesor.id) : { promedio: 0, total: 0 };
      return {
        ...u,
        matricula: asesor ? asesor.matricula : null,
        cuatrimestre: asesor ? asesor.cuatrimestre : null,
        carrera: asesor ? asesor.carrera : null,
        curriculum: asesor ? asesor.curriculum : null,
        estatus_general: asesor ? asesor.estatus_general : null,
        materias,
        calificacion_promedio: calificacion.promedio,
        calificacion_total: calificacion.total,
      };
    })
  );
}

async function eliminarCuenta(usuarioId) {
  const usuario = await usuarioModel.buscarPorId(usuarioId);
  if (!usuario) throw new AppError('Usuario no encontrado.', 404);
  if (usuario.rol === 'admin') throw new AppError('No se puede eliminar la cuenta de administrador.', 403);
  await usuarioModel.eliminar(usuarioId);
}

async function restablecerPassword(usuarioId, passwordNueva) {
  const usuario = await usuarioModel.buscarPorId(usuarioId);
  if (!usuario) throw new AppError('Usuario no encontrado.', 404);
  const hash = await bcrypt.hash(passwordNueva, 10);
  await usuarioModel.actualizarPassword(usuarioId, hash);
}

// Revision manual opcional de un intento de examen (el sistema ya autocalifica,
// pero el administrador puede revertir la decision si detecta una anomalia)
async function revisarSolicitudAsesor(asesorMateriaId, aprobar) {
  await asesorMateriaModel.actualizarEstatus(asesorMateriaId, aprobar ? 'aprobado' : 'rechazado', null);
}

// Detalle completo del ultimo intento de examen de un asesor en una materia,
// pregunta por pregunta, para que el administrador pueda decidir con criterio
// si aprobar o rechazar (en vez de solo ver el porcentaje final).
async function obtenerDetalleIntento(asesorMateriaId) {
  const relacion = await asesorMateriaModel.buscarPorId(asesorMateriaId);
  if (!relacion) throw new AppError('Postulacion no encontrada.', 404);

  const intento = await intentoModel.ultimoIntento(relacion.asesor_id, relacion.materia_id);
  if (!intento) {
    return { asesor_materia_id: asesorMateriaId, sin_intentos: true, preguntas: [] };
  }

  // La columna puede venir ya parseada (columna JSON) o como texto (columna TEXT).
  const respuestasDadas = typeof intento.respuestas === 'string' ? JSON.parse(intento.respuestas) : intento.respuestas;

  const idsPreguntas = respuestasDadas.map((r) => r.pregunta_id);
  const preguntas = await preguntaModel.obtenerPorIds(idsPreguntas);
  const mapaPreguntas = new Map(preguntas.map((p) => [p.id, p]));

  const detalle = respuestasDadas.map((r) => {
    const p = mapaPreguntas.get(r.pregunta_id) || {};
    return {
      pregunta_id: r.pregunta_id,
      texto: p.texto ?? null,
      opcion_a: p.opcion_a ?? null,
      opcion_b: p.opcion_b ?? null,
      opcion_c: p.opcion_c ?? null,
      opcion_d: p.opcion_d ?? null,
      respuesta_dada: r.opcion,
      respuesta_correcta: p.respuesta_correcta ?? null,
      es_correcta: p.respuesta_correcta === r.opcion,
    };
  });

  return {
    asesor_materia_id: asesorMateriaId,
    puntaje: intento.puntaje,
    resultado: intento.resultado,
    fecha_inicio: intento.fecha_inicio,
    fecha_fin: intento.fecha_fin,
    preguntas: detalle,
  };
}

module.exports = {
  listarEstudiantes,
  listarAsesores,
  eliminarCuenta,
  restablecerPassword,
  revisarSolicitudAsesor,
  obtenerDetalleIntento,
};