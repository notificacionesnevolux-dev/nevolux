// src/routes/calificacionRoutes.js
const router = require('express').Router();
const controller = require('../controllers/calificacionController');
const verificarToken = require('../middlewares/verificarToken');

/**
 * @swagger
 * tags:
 *   name: Calificaciones
 *   description: Calificacion del estudiante hacia el asesor tras finalizar una asesoria
 */

/**
 * @swagger
 * /api/calificaciones:
 *   post:
 *     summary: Calificar una asesoria ya finalizada (solo el estudiante dueño de la asesoria)
 *     tags: [Calificaciones]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [solicitud_id, estrellas]
 *             properties:
 *               solicitud_id: { type: integer, example: 12 }
 *               estrellas: { type: integer, example: 5 }
 *               comentario: { type: string, example: Excelente asesoria, muy clara. }
 *     responses:
 *       201: { description: Creada }
 */
router.post('/', verificarToken, controller.calificar);

/**
 * @swagger
 * /api/calificaciones/asesor/{asesorId}:
 *   get:
 *     summary: Listar los comentarios y calificaciones que ha recibido un asesor (visible para estudiantes y administrador)
 *     tags: [Calificaciones]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: asesorId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 */
router.get('/asesor/:asesorId', verificarToken, controller.listarComentarios);

module.exports = router;