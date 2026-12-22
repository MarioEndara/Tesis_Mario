// Montaje de rutas de la API con un solo comentario al inicio.
const express = require('express');
const conectarDB = require('./config/db');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const crearAdminPorDefecto = require('./config/initAdmin');

const app = express();

conectarDB().then(async () => {
    await crearAdminPorDefecto();
});

app.use(cors());
app.use(express.json());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/usuarios', require('./routes/usuarioRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/bautismo', require('./routes/bautismoRoutes'));
app.use('/api/catequesis', require('./routes/catequesisRoutes'));
app.use('/api/matrimonio', require('./routes/matrimonio'));
app.use('/api/operador', require('./routes/operadorRoutes'));
app.use('/api/certificados', require('./routes/certificadoRoutes'));

app.get('/', (req, res) => {
    res.send('Servidor de la Parroquia San Ignacio funcionando');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
app.use('/api/periodos', require('./routes/periodoRoutes'));