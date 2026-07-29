// src/routes/adminRoutes.js
const router = require('express').Router();
const controller = require('../controllers/adminController');
const verificarToken = require('../middlewares/verificarToken');
const verificarAdmin = require('../middlewares/verificarAdmin');

router.use(verificarToken, verificarAdmin);

/**
 * @swagger
 * tags:
 *   name: Administrador
 *   description: Gestion de cuentas, revisiones y soporte
 */

/**
 * @swagger
 * /api/admin/estudiantes:
 *   get:
 *     summary: Listar todos los estudiantes
 *     tags: [Administrador]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.get('/estudiantes', controller.listarEstudiantes);

/**
 * @swagger
 * /api/admin/asesores:
 *   get:
 *     summary: Listar todos los asesores
 *     tags: [Administrador]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.get('/asesores', controller.listarAsesores);

/**
 * @swagger
 * /api/admin/asesores/{id}:
 *   put:
 *     summary: Editar los datos de un asesor (corrige errores de captura)
 *     tags: [Administrador]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: id del usuario (no del registro de asesor)
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre: { type: string }
 *               apellido_paterno: { type: string }
 *               apellido_materno: { type: string }
 *               correo: { type: string }
 *               fecha_nacimiento: { type: string, example: "2000-01-15" }
 *               matricula: { type: string }
 *               cuatrimestre: { type: integer }
 *               carrera: { type: string }
 *               curriculum: { type: string }
 *     responses:
 *       200: { description: OK }
 */
router.put('/asesores/:id', controller.editarAsesor);

/**
 * @swagger
 * /api/admin/estudiantes/{id}:
 *   put:
 *     summary: Editar los datos de un estudiante (corrige errores de captura, ej. nombre en minusculas)
 *     tags: [Administrador]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: id del usuario (no del registro de estudiante)
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre: { type: string }
 *               apellido_paterno: { type: string }
 *               apellido_materno: { type: string }
 *               correo: { type: string }
 *               fecha_nacimiento: { type: string, example: "2005-03-25" }
 *               matricula: { type: string }
 *               cuatrimestre: { type: integer }
 *               carrera: { type: string, enum: [Desarrollo de Software, Redes Digitales] }
 *     responses:
 *       200: { description: OK }
 */
router.put('/estudiantes/:id', controller.editarEstudiante);

/**
 * @swagger
 * /api/admin/cuentas/{id}:
 *   delete:
 *     summary: Eliminar la cuenta de un usuario
 *     tags: [Administrador]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 */
router.delete('/cuentas/:id', controller.eliminarCuenta);

/**
 * @swagger
 * /api/admin/cuentas/{id}/password:
 *   put:
 *     summary: Restablecer la contraseña de un usuario
 *     tags: [Administrador]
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
 *               - password_nueva
 *             properties:
 *               password_nueva:
 *                 type: string
 *                 example: nuevaClave123
 *     responses:
 *       200: { description: OK }
 */
router.put('/cuentas/:id/password', controller.restablecerPassword);

/**
 * @swagger
 * /api/admin/cuentas/{id}/deshabilitar:
 *   put:
 *     summary: Deshabilitar una cuenta (bloqueo total de inicio de sesion)
 *     tags: [Administrador]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 */
router.put('/cuentas/:id/deshabilitar', controller.deshabilitarCuenta);

/**
 * @swagger
 * /api/admin/cuentas/{id}/habilitar:
 *   put:
 *     summary: Volver a habilitar una cuenta deshabilitada
 *     tags: [Administrador]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 */
router.put('/cuentas/:id/habilitar', controller.habilitarCuenta);

/**
 * @swagger
 * /api/admin/cuentas/deshabilitadas:
 *   get:
 *     summary: Listar todas las cuentas actualmente deshabilitadas, con cuanto tiempo llevan asi
 *     tags: [Administrador]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: OK }
 */
router.get('/cuentas/deshabilitadas', controller.listarCuentasDeshabilitadas);

/**
 * @swagger
 * /api/admin/asesor-materia/{asesorMateriaId}/revisar:
 *   put:
 *     summary: Revisar manualmente una postulacion de asesor a una materia
 *     tags: [Administrador]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: asesorMateriaId
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - aprobar
 *             properties:
 *               aprobar:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200: { description: OK }
 */
router.put('/asesor-materia/:asesorMateriaId/revisar', controller.revisarSolicitudAsesor);

/**
 * @swagger
 * /api/admin/asesor-materia/{asesorMateriaId}/intento:
 *   get:
 *     summary: Ver el detalle pregunta por pregunta del ultimo intento de examen de un asesor en una materia
 *     tags: [Administrador]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: asesorMateriaId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 */
router.get('/asesor-materia/:asesorMateriaId/intento', controller.detalleIntentoAsesor);

/**
 * @swagger
 * /api/admin/usuarios/{usuarioId}/solicitudes:
 *   get:
 *     summary: Listar todas las solicitudes/asesorias de un estudiante o asesor (incluye archivadas), para revision del administrador
 *     tags: [Administrador]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: usuarioId
 *         required: true
 *         description: id del usuario (estudiante o asesor)
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 */
router.get('/usuarios/:usuarioId/solicitudes', controller.listarSolicitudesUsuario);

/**
 * @swagger
 * /api/admin/chat/{solicitudId}/mensajes:
 *   get:
 *     summary: Ver los mensajes del chat de cualquier solicitud (moderacion, ej. ante una queja)
 *     tags: [Administrador]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: solicitudId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 */
router.get('/chat/:solicitudId/mensajes', controller.verChatAdmin);

module.exports = router;