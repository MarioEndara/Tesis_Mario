// Rutas de autenticación, registro y autorización de usuarios
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const authController = require('../controllers/authController');

const verificarAdminOSecretario = (req, res, next) => {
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
        const rol = (cifrado.usuario?.rol || '').toLowerCase();

        if (!rol.includes('administrador') && !rol.includes('admin') && !rol.includes('secretario')) {
            return res.status(403).json({ msg: 'Solo Administrador o Secretario/a pueden listar catequistas.' });
        }

        req.usuario = cifrado.usuario;
        next();
    } catch (error) {
        return res.status(401).json({ msg: 'Token no válido.' });
    }
};

router.post('/olvide-password', authController.recuperarPassword);
router.post('/registro', authController.registrarUsuario);
router.post('/login', authController.autenticarUsuario);
router.post('/recuperar-password', authController.recuperarPassword);
router.post('/nuevo-password/:token', authController.nuevoPassword);
router.get('/aprobar/:id', authController.aprobarUsuario);
router.get('/rechazar/:id', authController.rechazarUsuario);
router.get('/catequistas', verificarAdminOSecretario, authController.obtenerCatequistas);

module.exports = router;