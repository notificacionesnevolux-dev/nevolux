// src/routes/notificacionRoutes.js
const router = require('express').Router();
const controller = require('../controllers/notificacionController');
const verificarToken = require('../middlewares/verificarToken');

router.use(verificarToken);

router.get('/', controller.listar);
router.get('/no-leidas', controller.noLeidas);
router.put('/leer-todas', controller.marcarTodasLeidas);
router.put('/:id/leer', controller.marcarLeida);
router.delete('/eliminar-todas', controller.eliminarTodas);
router.delete('/:id', controller.eliminar);

module.exports = router;