// Modelo de inscripciones de catequesis con asignación de catequista, paralelo, estado académico y registro de asistencias.
const mongoose = require('mongoose');

const CatequesisSchema = mongoose.Schema({
    nombreEstudiante: { type: String, required: true, trim: true },
    apellidoEstudiante: { type: String, required: true, trim: true },
    cedulaEstudiante: { type: String, required: true, unique: true, trim: true },
    fechaNacimiento: { type: Date, required: true },
    nivel: { type: String, required: true },
    paralelo: { type: String, default: 'A', trim: true },
    catequista: { type: mongoose.Schema.Types.ObjectId, ref: 'Operador', required: false },
    periodo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PeriodoCatequetico',
        default: null
    },
    estadoAcademico: {
        type: String,
        enum: ['Pendientes', 'Aprobados', 'Reprobados'],
        default: 'Pendientes'
    },
    nombreRepresentante: { type: String, required: true },
    telefonoRepresentante: { type: String, required: true },
    direccion: { type: String, required: true, trim: true },
    requisitos: {
        feBautismo: { type: Boolean, default: false },
        archivoBautismo: { type: String, default: '' },
        copiaCedulaEstudiante: { type: Boolean, default: false },
        archivoCedulaEstudiante: { type: String, default: '' },
        copiaCedulaRepresentante: { type: Boolean, default: false },
        archivoCedulaRepresentante: { type: String, default: '' },
        fichaInscripcion: { type: Boolean, default: false },
        archivoFicha: { type: String, default: '' },
        estadoRequisitos: { type: String, enum: ['Pendientes', 'Completos'], default: 'Pendientes' }
    },
    pago: {
        estadoPago: { type: String, enum: ['Pendiente', 'Abonado', 'Pagado'], default: 'Pendiente' },
        monto: { type: Number, default: 0 },
        comprobante: { type: String, default: '', trim: true },
        fechaPago: { type: Date, required: false },
        observacion: { type: String, default: '', trim: true }
    },

    asistencias: [{
        fecha: { type: Date, default: Date.now },
        estado: { type: String, enum: ['Presente', 'Falta', 'Justificada'], default: 'Presente' },
        observacion: { type: String, default: '' }
    }],
    fechaInscripcion: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Catequesis', CatequesisSchema, 'catequesis');