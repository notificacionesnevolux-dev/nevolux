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

// Lista todos los perfiles de estudiante que existen (tabla estudiantes),
// sin importar cual sea el rol "principal" del usuario en usuarios.rol.
// Esto es necesario porque un usuario puede tener doble rol (ej. se registro
// como asesor y luego pidio tambien perfil de estudiante): su usuarios.rol
// sigue siendo 'asesor', pero si tiene fila en estudiantes debe aparecer aqui.
async function listarEstudiantes() {
  return estudianteModel.listarTodos();
}

// Mismo criterio que listarEstudiantes, pero para la tabla asesores.
async function listarAsesores() {
  const asesores = await asesorModel.listarTodos();
  return Promise.all(
    asesores.map(async (a) => {
      const materias = await asesorMateriaModel.listarPorAsesor(a.id);
      const calificacion = await calificacionModel.promedioPorAsesor(a.id);
      return {
        ...a,
        asesor_id: a.id,
        calificacion_promedio: calificacion.promedio,
        calificacion_total: calificacion.total,
        materias,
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

// Deshabilitar = bloqueo total: authService.login ya rechaza el inicio de
// sesion mientras activo=0. No se puede deshabilitar al propio admin para
// evitar quedarse fuera del sistema por accidente.
async function deshabilitarCuenta(usuarioId) {
  const usuario = await usuarioModel.buscarPorId(usuarioId);
  if (!usuario) throw new AppError('Usuario no encontrado.', 404);
  if (usuario.rol === 'admin') throw new AppError('No se puede deshabilitar la cuenta de administrador.', 403);
  await usuarioModel.deshabilitar(usuarioId);
}

async function habilitarCuenta(usuarioId) {
  const usuario = await usuarioModel.buscarPorId(usuarioId);
  if (!usuario) throw new AppError('Usuario no encontrado.', 404);
  await usuarioModel.habilitar(usuarioId);
}

// Lista de cuentas deshabilitadas + cuanto tiempo llevan asi, calculado al
// vuelo a partir de deshabilitado_en (igual criterio que el cuatrimestre del
// estudiante: no se guarda el numero de dias, se calcula cada vez).
async function listarCuentasDeshabilitadas() {
  const cuentas = await usuarioModel.listarDeshabilitados();
  const ahoraMs = Date.now();
  return cuentas.map((c) => {
    let diasInactivo = null;
    if (c.deshabilitado_en) {
      const msTranscurridos = ahoraMs - new Date(c.deshabilitado_en).getTime();
      diasInactivo = Math.floor(msTranscurridos / (1000 * 60 * 60 * 24));
    }
    return { ...c, dias_inactivo: diasInactivo };
  });
}

// Permite al administrador corregir los datos de un estudiante (ej. nombre mal
// capturado al registrarse). El estudiante solo puede solicitar el cambio via
// quejas/sugerencias; el administrador es quien realmente lo aplica aqui.
async function editarEstudiante(usuarioId, datos) {
  const usuario = await usuarioModel.buscarPorId(usuarioId);
  if (!usuario) throw new AppError('Estudiante no encontrado.', 404);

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

  const estudiante = await estudianteModel.buscarPorUsuarioId(usuarioId);
  if (estudiante) {
    return solicitudModel.listarTodasPorEstudiante(estudiante.id);
  }

  const asesor = await asesorModel.buscarPorUsuarioId(usuarioId);
  if (asesor) {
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
  deshabilitarCuenta,
  habilitarCuenta,
  listarCuentasDeshabilitadas,
};