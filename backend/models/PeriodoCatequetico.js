const mongoose = require('mongoose');

const AulaSchema = new mongoose.Schema({
    nivel: { type: String, required: true, trim: true },
    paralelo: { type: String, default: 'A', trim: true },
    cupoMaximo: { type: Number, default: 30, min: 1 }
}, { _id: false });

const PeriodoCatequeticoSchema = new mongoose.Schema({
    nombre: { type: String, required: true, trim: true }, // Ej: "2026-2027"
    anio: { type: Number, required: true },
    estado: {
        type: String,
        enum: ['Abierto', 'Cerrado'],
        default: 'Abierto'
    },
    fechaInicio: { type: Date },
    fechaFin: { type: Date },
    aulas: { type: [AulaSchema], default: [] },
    observaciones: { type: String, default: '', trim: true }
}, { timestamps: true });

module.exports = mongoose.model('PeriodoCatequetico', PeriodoCatequeticoSchema);