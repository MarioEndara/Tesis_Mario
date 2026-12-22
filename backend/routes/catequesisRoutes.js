// Rutas de catequesis, asistencia y actualización de estado académico para el rol catequista.
const express = require('express');
const router = express.Router();
const path = require('path');
const catequesisController = require('../controllers/catequesisController');
const uploadDocumentos = require(path.join(__dirname, '../middleware/documentosPDF'));

router.post('/', catequesisController.crearInscripcion);
router.get('/', catequesisController.obtenerInscritos);
router.get('/:id', catequesisController.obtenerInscritoPorId);
router.put('/:id', catequesisController.actualizarInscripcion);
router.put('/:id/requisitos-pago', uploadDocumentos, catequesisController.actualizarRequisitosYPago);
router.put('/:id/asistencia', catequesisController.registrarAsistencia);
router.patch('/:id/estado', catequesisController.actualizarEstadoAcademico);
router.delete('/:id', catequesisController.eliminarInscripcion);

module.exports = router;