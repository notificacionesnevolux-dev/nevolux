// src/routes/quejaRoutes.js
const router = require('express').Router();
const controller = require('../controllers/quejaController');
const verificarToken = require('../middlewares/verificarToken');
const verificarAdmin = require('../middlewares/verificarAdmin');
/**
 * @swagger
 * tags:
 *   name: Quejas y Sugerencias
 *   description: Comunicacion de estudiantes/asesores hacia el administrador
 */
/**
 * @swagger
 * /api/quejas:
 *   post:
 *     summary: Enviar una queja o sugerencia
 *     tags: [Quejas y Sugerencias]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tipo
 *               - mensaje
 *             properties:
 *               tipo:
 *                 type: string
 *                 example: queja
 *               mensaje:
 *                 type: string
 *                 example: Tuve un problema al agendar una asesoria.
 *     responses:
 *       201: { description: Enviada }
 */
router.post('/', verificarToken, controller.crear);
/**
 * @swagger
 * /api/quejas/mias:
 *   get:
 *     summary: Listar mis propias quejas/sugerencias enviadas (estudiante o asesor)
 *     tags: [Quejas y Sugerencias]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.get('/mias', verificarToken, controller.misQuejas);
/**
 * @swagger
 * /api/quejas:
 *   get:
 *     summary: Listar todas las quejas/sugerencias (admin)
 *     tags: [Quejas y Sugerencias]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.get('/', verificarToken, verificarAdmin, controller.listar);
/**
 * @swagger
 * /api/quejas/{id}/responder:
 *   put:
 *     summary: Responder una queja/sugerencia (admin)
 *     tags: [Quejas y Sugerencias]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - respuesta
 *             properties:
 *               respuesta:
 *                 type: string
 *                 example: Gracias por tu comentario, ya fue atendido.
 *     responses:
 *       200: { description: OK }
 */
router.put('/:id/responder', verificarToken, verificarAdmin, controller.responder);
/**
 * @swagger
 * /api/quejas/{id}/archivar:
 *   put:
 *     summary: Archivar o desarchivar una queja/sugerencia (admin)
 *     tags: [Quejas y Sugerencias]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               archivado:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200: { description: OK }
 */
router.put('/:id/archivar', verificarToken, verificarAdmin, controller.archivar);
/**
 * @swagger
 * /api/quejas/{id}/archivar-propia:
 *   put:
 *     summary: Archivar mi propia queja/sugerencia (solo si ya fue atendida)
 *     tags: [Quejas y Sugerencias]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 */
router.put('/:id/archivar-propia', verificarToken, controller.archivarPropia);
/**
 * @swagger
 * /api/quejas/{id}/desarchivar-propia:
 *   put:
 *     summary: Regresar mi propia queja/sugerencia archivada a mi historial principal
 *     tags: [Quejas y Sugerencias]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 */
router.put('/:id/desarchivar-propia', verificarToken, controller.desarchivarPropia);
module.exports = router;