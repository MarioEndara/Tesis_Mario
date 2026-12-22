// Rutas de catequesis, asistencia y actualización de estado académico para el rol catequista.
const express = require('express');
const router = express.Router();
const path = require('path');
const jwt = require('jsonwebtoken');
const catequesisController = require('../controllers/catequesisController');
const uploadDocumentos = require(path.join(__dirname, '../middleware/documentosPDF'));

const auth = (req, res, next) => {
    const token =
        req.header('x-auth-token') ||
        req.header('Authorization')?.replace(/^Bearer\s+/i, '');

    if (!token) {
        return res.status(401).json({ msg: 'No hay token, permiso denegado.' });
    }

    const secreto = process.env.SECRETA || process.env.JWT_SECRET;
    if (!secreto) {
        return res.status(500).json({ msg: 'Error en el servidor: falta clave JWT.' });
    }

    try {
        const cifrado = jwt.verify(token, secreto);
        req.usuario = cifrado.usuario || cifrado.user || cifrado;
        next();
    } catch (error) {
        return res.status(401).json({ msg: 'Token no válido.' });
    }
};

router.get('/mis-catequizados', auth, catequesisController.obtenerMisCatequizados);

router.post('/', catequesisController.crearInscripcion);
router.get('/', catequesisController.obtenerInscritos);
router.get('/:id', catequesisController.obtenerInscritoPorId);
router.put('/:id', catequesisController.actualizarInscripcion);
router.put('/:id/requisitos-pago', uploadDocumentos, catequesisController.actualizarRequisitosYPago);
router.put('/:id/asistencia', auth, catequesisController.registrarAsistencia);
router.patch('/:id/estado', auth, catequesisController.actualizarEstadoAcademico);
router.delete('/:id', auth, catequesisController.eliminarInscripcion);

module.exports = router;