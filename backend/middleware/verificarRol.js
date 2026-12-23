// Middleware para validar autenticación JWT y roles autorizados en rutas protegidas.
const jwt = require('jsonwebtoken');

const verificarRol = (rolesPermitidos = []) => {
    return (req, res, next) => {
        const authHeader = req.header('Authorization') || '';
        const token = req.header('x-auth-token') || (authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : authHeader);

        if (!token) {
            return res.status(401).json({ msg: 'No hay token, permiso denegado' });
        }

        if (!process.env.SECRETA) {
            return res.status(500).json({ msg: 'Configuración de seguridad incompleta en el servidor' });
        }

        try {
            const cifrado = jwt.verify(token, process.env.SECRETA);
            const usuario = cifrado.usuario || cifrado.user || cifrado;

            if (!usuario || !usuario.rol) {
                return res.status(401).json({ msg: 'Token sin información de usuario válida' });
            }

            req.usuario = usuario;
            req.user = usuario;

            const normalizarRol = (rol) =>
                String(rol || '')
                    .trim()
                    .toLowerCase()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '');

            req.usuario = usuario;
            req.user = usuario;

            const rolNormalizado = normalizarRol(usuario.rol);
            if (rolNormalizado === 'administrador' || rolNormalizado === 'admin') {
                return next();
            }

            const permitidos = Array.isArray(rolesPermitidos)
                ? rolesPermitidos.map(normalizarRol)
                : [];

            if (!permitidos.includes(rolNormalizado)) {
                return res.status(403).json({
                    msg: `Acceso denegado. Se requiere perfil: ${rolesPermitidos.join(' o ')}`
                });
            }
            return next();
        } catch (error) {
            return res.status(401).json({ msg: 'Token no válido o expirado' });
        }
    };
};

module.exports = verificarRol;