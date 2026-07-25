// src/utils/calcularCuatrimestre.js
//
// Calcula el cuatrimestre "vivo" de un estudiante a partir de su cuatrimestre
// inicial y su fecha de registro, avanzando automáticamente cada vez que se
// cruza una fecha de corte del calendario escolar (1 ene, 1 may, 1 sep),
// respetando un tope máximo de 12 cuatrimestres.

const TOPE_MAXIMO_CUATRIMESTRES = 12;

/**
 * Paso 1: Determinar el periodo actual.
 * Convierte una fecha en un "índice de periodo" global y creciente en el
 * tiempo, donde cada periodo es un bloque de 4 meses (Ene-Abr, May-Ago,
 * Sep-Dic). Esto nos permite comparar dos fechas y saber cuántos bloques
 * de 4 meses hay entre ellas, sin importar el año.
 */
function obtenerIndiceDePeriodoEscolar(fecha) {
  const anioDeLaFecha = fecha.getFullYear();
  const mesDeLaFecha = fecha.getMonth(); // 0 = enero, 11 = diciembre
  const bloqueCuatrimestral = Math.floor(mesDeLaFecha / 4); // 0, 1 o 2

  return anioDeLaFecha * 3 + bloqueCuatrimestral;
}

/**
 * Paso 2: Evaluar el historial del usuario.
 * Simplemente normaliza los datos de entrada a objetos Date, por si llegan
 * como strings desde la base de datos.
 */
function normalizarDatosDeRegistroUsuario(cuatrimestreInicial, fechaDeRegistroUsuario) {
  return {
    cuatrimestreInicial: Number(cuatrimestreInicial),
    fechaDeRegistroUsuario: new Date(fechaDeRegistroUsuario),
  };
}

/**
 * Paso 3: Calcular cambios de ciclo.
 * Cuenta cuántas fechas de corte (1 ene, 1 may, 1 sep) han ocurrido entre
 * la fecha de registro y el día de hoy, usando la diferencia de índices
 * de periodo. Nunca regresa un número negativo.
 */
function calcularCantidadPeriodosTranscurridos(fechaDeRegistroUsuario, fechaActual) {
  const indicePeriodoDeRegistro = obtenerIndiceDePeriodoEscolar(fechaDeRegistroUsuario);
  const indicePeriodoActual = obtenerIndiceDePeriodoEscolar(fechaActual);

  const cantidadPeriodosTranscurridos = indicePeriodoActual - indicePeriodoDeRegistro;

  return cantidadPeriodosTranscurridos > 0 ? cantidadPeriodosTranscurridos : 0;
}

/**
 * Paso 4: Calcular el cuatrimestre preliminar.
 * Suma directa del cuatrimestre inicial más los periodos transcurridos,
 * sin ningún límite todavía.
 */
function calcularCuatrimestrePreliminar(cuatrimestreInicial, cantidadPeriodosTranscurridos) {
  return cuatrimestreInicial + cantidadPeriodosTranscurridos;
}

/**
 * Paso 5: Aplicar el tope máximo.
 * Si el cuatrimestre preliminar ya rebasó el límite del programa (12),
 * se congela en 12 y se marca al estudiante como candidato a "Egresado".
 */
function aplicarTopeMaximoDeCuatrimestres(cuatrimestrePreliminar, topeMaximo = TOPE_MAXIMO_CUATRIMESTRES) {
  const yaAlcanzoElTope = cuatrimestrePreliminar > topeMaximo;
  const cuatrimestreFinal = yaAlcanzoElTope ? topeMaximo : cuatrimestrePreliminar;

  return { cuatrimestreFinal, debeMarcarseComoEgresado: yaAlcanzoElTope };
}

/**
 * Función principal: encadena los 5 pasos anteriores.
 *
 * @param {number|string} cuatrimestreInicial - cuatrimestre con el que el estudiante se registró
 * @param {Date|string} fechaDeRegistroUsuario - fecha en que el estudiante se registró
 * @param {Date} [fechaActual] - opcional, útil para pruebas; por defecto usa new Date()
 * @returns {{
 *   cuatrimestreFinal: number,
 *   debeMarcarseComoEgresado: boolean,
 *   cantidadPeriodosTranscurridos: number,
 *   cuatrimestrePreliminar: number
 * }}
 */
function calcularCuatrimestreActualDelEstudiante(cuatrimestreInicial, fechaDeRegistroUsuario, fechaActual = new Date()) {
  const datosNormalizados = normalizarDatosDeRegistroUsuario(cuatrimestreInicial, fechaDeRegistroUsuario);

  const cantidadPeriodosTranscurridos = calcularCantidadPeriodosTranscurridos(
    datosNormalizados.fechaDeRegistroUsuario,
    fechaActual
  );

  const cuatrimestrePreliminar = calcularCuatrimestrePreliminar(
    datosNormalizados.cuatrimestreInicial,
    cantidadPeriodosTranscurridos
  );

  const { cuatrimestreFinal, debeMarcarseComoEgresado } = aplicarTopeMaximoDeCuatrimestres(cuatrimestrePreliminar);

  return {
    cuatrimestreFinal,
    debeMarcarseComoEgresado,
    cantidadPeriodosTranscurridos,
    cuatrimestrePreliminar,
  };
}

module.exports = {
  calcularCuatrimestreActualDelEstudiante,
  // se exponen también los pasos individuales por si se necesitan probar o reusar por separado
  obtenerIndiceDePeriodoEscolar,
  calcularCantidadPeriodosTranscurridos,
  calcularCuatrimestrePreliminar,
  aplicarTopeMaximoDeCuatrimestres,
};