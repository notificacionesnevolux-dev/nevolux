// src/controllers/authController.js
const { validationResult } = require('express-validator');
const authService = require('../services/authService');
const AppError = require('../utils/AppError');

async function registroEstudiante(req, res, next) {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) throw new AppError(errores.array()[0].msg, 400);

    const resultado = await authService.registrarEstudiante(req.body);
    res.status(201).json({ ok: true, mensaje: 'Registro exitoso. Ya puedes iniciar sesion.', data: resultado });
  } catch (err) {
    next(err);
  }
}

async function registroAsesor(req, res, next) {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) throw new AppError(errores.array()[0].msg, 400);

    const resultado = await authService.registrarAsesor(req.body);
    res.status(201).json({
      ok: true,
      mensaje: 'Registro recibido. Ahora debes presentar el examen de la materia elegida.',
      data: resultado
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const errores = validationResult(req);
    if (!errores.isEmpty()) throw new AppError(errores.array()[0].msg, 400);

    const { correo, password } = req.body;
    const resultado = await authService.login(correo, password);
    res.status(200).json({ ok: true, data: resultado });
  } catch (err) {
    next(err);
  }
}

async function solicitarRecuperacion(req, res, next) {
  try {
    const { correo } = req.body;
    if (!correo) throw new AppError('Ingresa tu correo institucional.', 400);

    // En Codespaces, req.get('host') siempre da "localhost:4000" (el proxy
    // reenvia asi puertas adentro), aunque la URL publica sea otra. Por eso
    // usamos APP_URL del .env si esta definida, y solo si no existe caemos
    // de vuelta a adivinar el origen desde la peticion (sirve para produccion
    // normal sin proxy raro).
    const origen = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    await authService.solicitarRecuperacion(correo, origen);

    // Respuesta siempre igual, exista o no el correo: evita que alguien
    // use este formulario para adivinar que correos estan registrados.
    res.json({ ok: true, mensaje: 'Si el correo existe en nuestro sistema, te llegara un enlace para restablecer tu contraseña.' });
  } catch (err) {
    next(err);
  }
}

async function restablecerPassword(req, res, next) {
  try {
    const { token, password_nueva } = req.body;
    if (!token || !password_nueva) throw new AppError('Faltan datos.', 400);
    if (password_nueva.length < 8) throw new AppError('La contraseña nueva debe tener al menos 8 caracteres.', 400);

    await authService.restablecerConToken(token, password_nueva);
    res.json({ ok: true, mensaje: 'Contraseña actualizada. Ya puedes iniciar sesion.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { registroEstudiante, registroAsesor, login, solicitarRecuperacion, restablecerPassword };