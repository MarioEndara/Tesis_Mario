// Controlador de catequesis con filtro por catequista, asistencias, requisitos, pagos y estado académico.
const Catequesis = require('../models/Catequesis');
const jwt = require('jsonwebtoken');

exports.crearInscripcion = async (req, res) => {
    try {
        const { cedulaEstudiante } = req.body;
        const existente = await Catequesis.findOne({ cedulaEstudiante });
        if (existente) {
            return res.status(400).json({ msg: 'El estudiante ya está inscrito en Catequesis.' });
        }

        const datos = { ...req.body };
        if (datos.catequista === '') {
            datos.catequista = null;
        }
        if (!datos.catequista) {
            const token = req.header('x-auth-token') || req.header('Authorization')?.replace('Bearer ', '');
            const secreto = process.env.SECRETA || process.env.JWT_SECRET;
            if (token && secreto) {
                try {
                    const cifrado = jwt.verify(token, secreto);
                    if (cifrado.usuario?.rol?.toLowerCase() === 'catequista') {
                        datos.catequista = cifrado.usuario.id;
                    }
                } catch (_) {
                    
                }
            }
        }

        const nuevaInscripcion = new Catequesis(datos);
        await nuevaInscripcion.save();
        res.json({ msg: 'Inscripción a Catequesis realizada con éxito', inscripcion: nuevaInscripcion });
    } catch (error) {
        console.log(error);
        res.status(500).send('Error al inscribir');
    }
};

exports.obtenerInscritos = async (req, res) => {
    try {
        let filtro = {};
        const token = req.header('x-auth-token') || req.header('Authorization')?.replace('Bearer ', '');

        if (token) {
            try {
                const secreto = process.env.SECRETA || process.env.JWT_SECRET;
                const cifrado = jwt.verify(token, secreto);
                if (cifrado.usuario && cifrado.usuario.rol && cifrado.usuario.rol.toLowerCase() === 'catequista') {
                    filtro.catequista = cifrado.usuario.id;
                }
            } catch (err) {
                console.error('Error JWT:', err.name, '-', err.message, '| secretoExiste:', Boolean(process.env.SECRETA || process.env.JWT_SECRET));
                return res.status(401).json({ msg: 'Token no válido' });
            }
        }

        console.log('Filtro catequesis:', filtro);
        const inscritos = await Catequesis.find(filtro)
            .populate('catequista', 'nombres apellidos email')
            .sort({ fechaInscripcion: -1 });
        console.log('Cantidad encontrada:', inscritos.length);
        res.json(inscritos);
    } catch (error) {
        console.log(error);
        res.status(500).send('Error al obtener datos');
    }
};

exports.obtenerMisCatequizados = async (req, res) => {
    try {
        const usuarioId = req.usuario?.id || req.usuario?._id;
        if (!usuarioId) {
            return res.status(401).json({ msg: 'Usuario no autenticado.' });
        }

        console.log('Buscando catequizados para catequista:', usuarioId);

        const alumnos = await Catequesis.find({ catequista: usuarioId })
            .populate('catequista', 'nombres apellidos email rol')
            .sort({ apellidoEstudiante: 1, nombreEstudiante: 1 });

        res.json(alumnos);
    } catch (error) {
        console.error('Error al obtener mis catequizados:', error);
        res.status(500).json({ msg: 'Error al cargar los alumnos asignados.' });
    }
};

exports.obtenerInscritoPorId = async (req, res) => {
    try {
        const inscrito = await Catequesis.findById(req.params.id).populate('catequista', 'nombres apellidos email');
        if (!inscrito) {
            return res.status(404).json({ msg: 'Inscripción no encontrada' });
        }
        res.json(inscrito);
    } catch (error) {
        console.log(error);
        res.status(500).send('Error al obtener los datos del estudiante');
    }
};

exports.actualizarInscripcion = async (req, res) => {
    try {
        const datosActualizados = { ...req.body };
        if (datosActualizados.catequista === '') {
            datosActualizados.catequista = null;
        }

        const actualizado = await Catequesis.findByIdAndUpdate(
            req.params.id,
            { $set: datosActualizados },
            { new: true }
        );
        res.json({ msg: 'Inscripción actualizada correctamente', actualizado });
    } catch (error) {
        console.log(error);
        res.status(500).send('Error al actualizar la inscripción');
    }
};

exports.actualizarRequisitosYPago = async (req, res) => {
    try {
        const { requisitos, pago } = req.body;
        const inscripcion = await Catequesis.findById(req.params.id);

        if (!inscripcion) {
            return res.status(404).json({ msg: 'Inscripción no encontrada' });
        }

        if (requisitos) {
            const todosEntregados =
                Boolean(requisitos.feBautismo) &&
                Boolean(requisitos.copiaCedulaEstudiante) &&
                Boolean(requisitos.copiaCedulaRepresentante) &&
                Boolean(requisitos.fichaInscripcion);

            inscripcion.requisitos = {
                feBautismo: Boolean(requisitos.feBautismo),
                archivoBautismo: requisitos.archivoBautismo || '',
                copiaCedulaEstudiante: Boolean(requisitos.copiaCedulaEstudiante),
                archivoCedulaEstudiante: requisitos.archivoCedulaEstudiante || '',
                copiaCedulaRepresentante: Boolean(requisitos.copiaCedulaRepresentante),
                archivoCedulaRepresentante: requisitos.archivoCedulaRepresentante || '',
                fichaInscripcion: Boolean(requisitos.fichaInscripcion),
                archivoFicha: requisitos.archivoFicha || '',
                estadoRequisitos: todosEntregados ? 'Completos' : 'Pendientes'
            };
        }

        if (pago) {
            inscripcion.pago = {
                estadoPago: pago.estadoPago || 'Pendiente',
                monto: Number(pago.monto) || 0,
                comprobante: pago.comprobante || '',
                fechaPago: pago.estadoPago !== 'Pendiente' ? (pago.fechaPago || new Date()) : null,
                observacion: pago.observacion || ''
            };
        }

        await inscripcion.save();
        res.json({ msg: 'Requisitos y estado de pago actualizados correctamente', inscripcion });
    } catch (error) {
        console.log(error);
        res.status(500).send('Error al actualizar requisitos y pago');
    }
};

exports.registrarAsistencia = async (req, res) => {
    try {
        const { fecha, estado, observacion } = req.body;
        const inscripcion = await Catequesis.findById(req.params.id);

        if (!inscripcion) {
            return res.status(404).json({ msg: 'Inscripción no encontrada' });
        }

        const usuario = req.usuario || req.user || {};
        const rol = String(usuario.rol || '').toLowerCase();
        const esAdminOSecretario =
            rol.includes('admin') ||
            rol.includes('secretario') ||
            rol.includes('coordinador');

        if (!esAdminOSecretario) {
            const usuarioId = String(
                usuario.id || usuario._id || usuario.uid || usuario.idUsuario || ''
            ).trim();
            const catequistaAsignado = String(
                inscripcion.catequista?._id || inscripcion.catequista || ''
            ).trim();

            if (!usuarioId || !catequistaAsignado || catequistaAsignado !== usuarioId) {
                return res.status(403).json({
                    msg: 'No tienes permiso para registrar asistencia de este catequizado.'
                });
            }
        }

        const fechaBase = fecha ? new Date(fecha) : new Date();
        if (Number.isNaN(fechaBase.getTime())) {
            return res.status(400).json({ msg: 'Fecha inválida' });
        }

        const fechaConsulta = fechaBase.toISOString().split('T')[0];
        if (!Array.isArray(inscripcion.asistencias)) {
            inscripcion.asistencias = [];
        }

        const indiceExistente = inscripcion.asistencias.findIndex(
            a => a?.fecha && new Date(a.fecha).toISOString().split('T')[0] === fechaConsulta
        );

        if (indiceExistente !== -1) {
            inscripcion.asistencias[indiceExistente].estado =
                estado || inscripcion.asistencias[indiceExistente].estado;
            if (observacion !== undefined) {
                inscripcion.asistencias[indiceExistente].observacion = observacion;
            }
        } else {
            inscripcion.asistencias.push({
                fecha: fechaBase,
                estado: estado || 'Presente',
                observacion: observacion || ''
            });
        }

        await inscripcion.save({ validateModifiedOnly: true });

        return res.json({
            msg: 'Asistencia registrada/actualizada correctamente',
            asistencias: inscripcion.asistencias
        });
    } catch (error) {
        console.log('ERROR registrarAsistencia:', error);
        return res.status(500).json({ msg: 'Error al registrar la asistencia' });
    }
};

exports.eliminarInscripcion = async (req, res) => {
    try {
        const inscripcion = await Catequesis.findById(req.params.id);
        if (!inscripcion) {
            return res.status(404).json({ msg: 'Inscripción no encontrada' });
        }
        await Catequesis.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Inscripción eliminada correctamente' });
    } catch (error) {
        console.log(error);
        res.status(500).send('Error al eliminar la inscripción');
    }
};

exports.actualizarEstadoAcademico = async (req, res) => {
    try {
        const { estadoAcademico } = req.body;
        if (!['Pendientes', 'Aprobados', 'Reprobados'].includes(estadoAcademico)) {
            return res.status(400).json({ message: 'Estado académico no válido.' });
        }
        const alumno = await Catequesis.findByIdAndUpdate(
            req.params.id,
            { estadoAcademico },
            { new: true }
        );
        if (!alumno) return res.status(404).json({ message: 'Alumno no encontrado.' });
        res.json(alumno);
    } catch (error) {
        res.status(500).json({ message: 'Error al actualizar el estado académico.' });
    }
};