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
const solicitudModel = require('../models/solicitudModel');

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
        asesor_id: asesor ? asesor.id : null,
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

// Permite al administrador corregir los datos de un estudiante (ej. nombre mal
// capturado al registrarse). El estudiante solo puede solicitar el cambio via
// quejas/sugerencias; el administrador es quien realmente lo aplica aqui.
async function editarEstudiante(usuarioId, datos) {
  const usuario = await usuarioModel.buscarPorId(usuarioId);
  if (!usuario) throw new AppError('Estudiante no encontrado.', 404);
  if (usuario.rol !== 'estudiante') throw new AppError('El usuario indicado no es un estudiante.', 400);

  const estudiante = await estudianteModel.buscarPorUsuarioId(usuarioId);
  if (!estudiante) throw new AppError('Estudiante no encontrado.', 404);

  const camposUsuario = {};
  if (datos.nombre !== undefined) camposUsuario.nombre = datos.nombre;
  if (datos.apellido_paterno !== undefined) camposUsuario.apellido_paterno = datos.apellido_paterno;
  if (datos.apellido_materno !== undefined) camposUsuario.apellido_materno = datos.apellido_materno;
  if (datos.fecha_nacimiento !== undefined) camposUsuario.fecha_nacimiento = datos.fecha_nacimiento;

  if (datos.correo !== undefined && datos.correo !== usuario.correo) {
    const existente = await usuarioModel.buscarPorCorreo(datos.correo);
    if (existente) throw new AppError('Ya existe una cuenta con ese correo.', 409);
    camposUsuario.correo = datos.correo;
  }

  const camposEstudiante = {};
  if (datos.matricula !== undefined && datos.matricula !== estudiante.matricula) {
    const matriculaExistente = await estudianteModel.buscarPorMatricula(datos.matricula);
    if (matriculaExistente) throw new AppError('Ya existe un estudiante con esa matricula.', 409);
    camposEstudiante.matricula = datos.matricula;
  }
  if (datos.cuatrimestre !== undefined) camposEstudiante.cuatrimestre = datos.cuatrimestre;
  if (datos.carrera !== undefined) camposEstudiante.carrera = datos.carrera;

  if (Object.keys(camposUsuario).length > 0) await usuarioModel.actualizarDatos(usuarioId, camposUsuario);
  if (Object.keys(camposEstudiante).length > 0) await estudianteModel.actualizar(estudiante.id, camposEstudiante);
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

// Igual que editarEstudiante, pero para asesores. Aqui tambien se permite
// editar el curriculum, ya que es texto libre capturado por el propio asesor.
async function editarAsesor(usuarioId, datos) {
  const usuario = await usuarioModel.buscarPorId(usuarioId);
  if (!usuario) throw new AppError('Asesor no encontrado.', 404);
  if (usuario.rol !== 'asesor') throw new AppError('El usuario indicado no es un asesor.', 400);

  const asesor = await asesorModel.buscarPorUsuarioId(usuarioId);
  if (!asesor) throw new AppError('Asesor no encontrado.', 404);

  const camposUsuario = {};
  if (datos.nombre !== undefined) camposUsuario.nombre = datos.nombre;
  if (datos.apellido_paterno !== undefined) camposUsuario.apellido_paterno = datos.apellido_paterno;
  if (datos.apellido_materno !== undefined) camposUsuario.apellido_materno = datos.apellido_materno;
  if (datos.fecha_nacimiento !== undefined) camposUsuario.fecha_nacimiento = datos.fecha_nacimiento;

  if (datos.correo !== undefined && datos.correo !== usuario.correo) {
    const existente = await usuarioModel.buscarPorCorreo(datos.correo);
    if (existente) throw new AppError('Ya existe una cuenta con ese correo.', 409);
    camposUsuario.correo = datos.correo;
  }

  const camposAsesor = {};
  if (datos.matricula !== undefined && datos.matricula !== asesor.matricula) {
    const matriculaExistente = await asesorModel.buscarPorMatricula(datos.matricula);
    if (matriculaExistente) throw new AppError('Ya existe un asesor con esa matricula.', 409);
    camposAsesor.matricula = datos.matricula;
  }
  if (datos.cuatrimestre !== undefined) camposAsesor.cuatrimestre = datos.cuatrimestre;
  if (datos.carrera !== undefined) camposAsesor.carrera = datos.carrera;
  if (datos.curriculum !== undefined) camposAsesor.curriculum = datos.curriculum;

  if (Object.keys(camposUsuario).length > 0) await usuarioModel.actualizarDatos(usuarioId, camposUsuario);
  if (Object.keys(camposAsesor).length > 0) await asesorModel.actualizar(asesor.id, camposAsesor);
}

// Dado el usuario_id de un estudiante o un asesor (por ejemplo, quien puso
// una queja), regresa todas sus solicitudes/asesorias -sin importar si el
// las archivo de su propia vista- para que el admin pueda revisar el chat
// si hace falta investigar algo.
async function listarSolicitudesDeUsuario(usuarioId) {
  const usuario = await usuarioModel.buscarPorId(usuarioId);
  if (!usuario) throw new AppError('Usuario no encontrado.', 404);

  if (usuario.rol === 'estudiante') {
    const estudiante = await estudianteModel.buscarPorUsuarioId(usuarioId);
    if (!estudiante) throw new AppError('Estudiante no encontrado.', 404);
    return solicitudModel.listarTodasPorEstudiante(estudiante.id);
  }

  if (usuario.rol === 'asesor') {
    const asesor = await asesorModel.buscarPorUsuarioId(usuarioId);
    if (!asesor) throw new AppError('Asesor no encontrado.', 404);
    return solicitudModel.listarTodasPorAsesor(asesor.id);
  }

  throw new AppError('Este usuario no tiene solicitudes ni chats asociados.', 400);
}

module.exports = {
  listarEstudiantes,
  listarAsesores,
  eliminarCuenta,
  restablecerPassword,
  editarEstudiante,
  editarAsesor,
  revisarSolicitudAsesor,
  obtenerDetalleIntento,
  listarSolicitudesDeUsuario,
};