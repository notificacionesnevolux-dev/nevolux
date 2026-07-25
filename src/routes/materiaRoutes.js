// src/routes/materiaRoutes.js
const router = require('express').Router();
const controller = require('../controllers/materiaController');

/**
 * @swagger
 * tags:
 *   name: Materias
 *   description: Catalogo de materias disponibles
 */

/**
 * @swagger
 * /api/materias:
 *   get:
 *     summary: Listar el catalogo de materias (publico, sin necesidad de login)
 *     tags: [Materias]
 *     responses:
 *       200: { description: OK }
 */
router.get('/', controller.listar);

module.exports = router;