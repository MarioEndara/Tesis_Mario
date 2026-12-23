// Controlador para gestionar per�odos catequ�ticos, estados y cupos base.
const PeriodoCatequetico = require('../models/PeriodoCatequetico');

const listarPeriodos = async (req, res) => {
    try {
        const filtro = {};
        if (req.query.estado) {
            filtro.estado = req.query.estado;
        }
        const periodos = await PeriodoCatequetico.find(filtro).sort({ anio: -1, createdAt: -1 });
        return res.json(periodos);
    } catch (error) {
        console.log('ERROR listarPeriodos:', error);
        return res.status(500).json({ msg: 'Error al obtener los per�odos catequ�ticos' });
    }
};

const crearPeriodo = async (req, res) => {
    try {
        const { nombre, anio, estado, fechaInicio, fechaFin, aulas, observaciones } = req.body;
        if (!nombre || !anio) {
            return res.status(400).json({ msg: 'Nombre y a�o son obligatorios' });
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
        return res.status(500).json({ msg: 'Error al crear el per�odo catequ�tico' });
    }
};

const cambiarEstadoPeriodo = async (req, res) => {
    try {
        const { estado } = req.body;
        if (!['Abierto', 'Cerrado'].includes(estado)) {
            return res.status(400).json({ msg: 'Estado inv�lido. Use Abierto o Cerrado' });
        }

        const periodo = await PeriodoCatequetico.findByIdAndUpdate(
            req.params.id,
            { estado },
            { new: true, runValidators: true }
        );

        if (!periodo) {
            return res.status(404).json({ msg: 'Per�odo no encontrado' });
        }

        return res.json(periodo);
    } catch (error) {
        console.log('ERROR cambiarEstadoPeriodo:', error);
        return res.status(500).json({ msg: 'Error al actualizar el estado del per�odo' });
    }
};

const actualizarPeriodo = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, anio, estado, fechaInicio, fechaFin, aulas, observaciones } = req.body;

        const periodo = await PeriodoCatequetico.findById(id);
        if (!periodo) {
            return res.status(404).json({ msg: 'Per�odo catequ�tico no encontrado' });
        }

        if (nombre !== undefined) periodo.nombre = String(nombre).trim();
        if (anio !== undefined) periodo.anio = Number(anio);
        if (estado !== undefined) periodo.estado = estado;
        if (fechaInicio !== undefined) periodo.fechaInicio = fechaInicio || undefined;
        if (fechaFin !== undefined) periodo.fechaFin = fechaFin || undefined;
        if (Array.isArray(aulas)) periodo.aulas = aulas;
        if (observaciones !== undefined) periodo.observaciones = String(observaciones).trim();

        const actualizado = await periodo.save();
        return res.json(actualizado);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ msg: 'Ya existe otro per�odo con ese nombre.' });
        }
        return res.status(500).json({ msg: 'Error al actualizar el per�odo catequ�tico.' });
    }
};

module.exports = {
    listarPeriodos,
    crearPeriodo,
    cambiarEstadoPeriodo,
    actualizarPeriodo
};
