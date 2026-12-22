// Rutas protegidas para la gestión de períodos catequéticos.
const express = require('express');
const router = express.Router();
const verificarRol = require('../middleware/verificarRol');
const {
    listarPeriodos,
    crearPeriodo,
    cambiarEstadoPeriodo
} = require('../controllers/periodoController');

const rolesGestion = ['Administrador', 'Secretario', 'Coordinador'];

router.get('/', verificarRol(rolesGestion), listarPeriodos);
router.post('/', verificarRol(rolesGestion), crearPeriodo);
router.patch('/:id/estado', verificarRol(rolesGestion), cambiarEstadoPeriodo);

module.exports = router;