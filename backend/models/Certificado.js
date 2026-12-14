const mongoose = require('mongoose');

const CertificadoSchema = new mongoose.Schema({
    codigoVerificacion: {
        type: String,
        required: true,
        unique: true
    },
    catequesisId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Catequesis',
        required: true
    },
    nombreEstudiante: {
        type: String,
        required: true
    },
    apellidoEstudiante: {
        type: String,
        required: true
    },
    cedulaEstudiante: {
        type: String,
        required: true
    },
    nivel: {
        type: String,
        required: true
    },
    tipoCertificado: {
        type: String,
        default: 'Aprobación de Catequesis'
    },
    fechaEmision: {
        type: Date,
        default: Date.now
    },
    estado: {
        type: String,
        enum: ['Válido', 'Anulado'],
        default: 'Válido'
    }
});

module.exports = mongoose.model('Certificado', CertificadoSchema);