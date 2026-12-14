const express = require('express');
const router = express.Router();
const certificadoController = require('../controllers/certificadoController');

router.post('/emitir/:catequesisId', certificadoController.generarCertificado);
router.get('/verificar/:codigo', certificadoController.verificarCertificado);

module.exports = router;