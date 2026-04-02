const express = require('express');
const router = express.Router();
const quejasController = require('../controllers/quejas.controller');

router.get('/', quejasController.obtenerQuejas);
router.post('/', quejasController.crearQueja);
router.delete('/:id', quejasController.eliminarQueja);

module.exports = router;