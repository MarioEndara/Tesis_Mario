// Controlador para gestionar períodos catequéticos, estados y cupos base.
const PeriodoCatequetico = require('../models/PeriodoCatequetico');

exports.listarPeriodos = async (req, res) => {
    try {
        const filtro = {};
        if (req.query.estado) {
            filtro.estado = req.query.estado;
        }
        const periodos = await PeriodoCatequetico.find(filtro).sort({ anio: -1, createdAt: -1 });
        return res.json(periodos);
    } catch (error) {
        console.log('ERROR listarPeriodos:', error);
        return res.status(500).json({ msg: 'Error al obtener los períodos catequéticos' });
    }
};

exports.crearPeriodo = async (req, res) => {
    try {
        const { nombre, anio, estado, fechaInicio, fechaFin, aulas, observaciones } = req.body;
        if (!nombre || !anio) {
            return res.status(400).json({ msg: 'Nombre y año son obligatorios' });
        }

        const nuevoPeriodo = new PeriodoCatequetico({
            nombre,
            anio: Number(anio),
            estado: estado === 'Cerrado' ? 'Cerrado' : 'Abierto',
            fechaInicio: fechaInicio || undefined,
            fechaFin: fechaFin || undefined,
            aulas: Array.isArray(aulas) ? aulas : [],
            observaciones: observaciones || ''
        });

        await nuevoPeriodo.save();
        return res.status(201).json(nuevoPeriodo);
    } catch (error) {
        console.log('ERROR crearPeriodo:', error);
        return res.status(500).json({ msg: 'Error al crear el período catequético' });
    }
};

exports.cambiarEstadoPeriodo = async (req, res) => {
    try {
        const { estado } = req.body;
        if (!['Abierto', 'Cerrado'].includes(estado)) {
            return res.status(400).json({ msg: 'Estado inválido. Use Abierto o Cerrado' });
        }

        const periodo = await PeriodoCatequetico.findByIdAndUpdate(
            req.params.id,
            { estado },
            { new: true, runValidators: true }
        );

        if (!periodo) {
            return res.status(404).json({ msg: 'Período no encontrado' });
        }

        return res.json(periodo);
    } catch (error) {
        console.log('ERROR cambiarEstadoPeriodo:', error);
        return res.status(500).json({ msg: 'Error al actualizar el estado del período' });
    }
};
