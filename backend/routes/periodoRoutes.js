// Rutas protegidas para la gestión de períodos catequéticos.
const express = require('express');
const router = express.Router();
const verificarRol = require('../middleware/verificarRol');
const {
    listarPeriodos,
    crearPeriodo,
    cambiarEstadoPeriodo,
    actualizarPeriodo
} = require('../controllers/periodoController');

const rolesGestion = ['Administrador', 'Secretario', 'Secretario/a', 'Coordinador'];

router.get('/', verificarRol(rolesGestion), listarPeriodos);
router.post('/', verificarRol(rolesGestion), crearPeriodo);
router.put('/:id', verificarRol(rolesGestion), actualizarPeriodo);
router.patch('/:id/estado', verificarRol(rolesGestion), cambiarEstadoPeriodo);

module.exports = router;