const express = require('express');
const router = express.Router();
const clientesController = require('../controllers/clientes.controller');

router.get('/clientes', clientesController.obtenerClientes);
router.post('/registro', clientesController.registrarCliente);
router.post('/login', clientesController.loginCliente);
router.put('/clientes/:id', clientesController.actualizarCliente);
router.delete('/clientes/:id', clientesController.eliminarCliente);

module.exports = router;