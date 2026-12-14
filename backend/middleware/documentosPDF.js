// Configuración de almacenamiento y subida de documentos PDF por estudiante
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const nombre = req.body.nombreEstudiante || 'SinNombre';
        const apellido = req.body.apellidoEstudiante || 'SinApellido';
        const carpetaEstudiante = `${nombre}_${apellido}`.replace(/\s+/g, '_');
        const dir = path.join(__dirname, '../documentosPDF', carpetaEstudiante);

        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, file.originalname);
    }
});

const upload = multer({ storage: storage });

const uploadDocumentos = upload.fields([
    { name: 'archivoBautismo', maxCount: 1 },
    { name: 'archivoCedulaEstudiante', maxCount: 1 },
    { name: 'archivoCedulaRepresentante', maxCount: 1 },
    { name: 'archivoFicha', maxCount: 1 }
]);

module.exports = uploadDocumentos;