const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const Certificado = require('../models/Certificado');
const Catequesis = require('../models/Catequesis');

// Función auxiliar para dibujar el membrete institucional con el logo PNG
function dibujarMembrete(doc) {
    const startX = 60;
    const startY = 40;
    const logoPath = path.join(
        __dirname,
        '../../frontend/public/images/logo.png'
    );

    doc.save();

    if (fs.existsSync(logoPath)) {
        doc.image(logoPath, startX, startY, { fit: [65, 65] });
    }

    const textX = startX + 78;
    const textWidth = doc.page.width - textX - 60;

    doc.font('Times-Roman')
        .fontSize(15)
        .fillColor('#142850')
        .text('ARQUIDIÓCESIS DE QUITO', textX, startY + 6, {
            width: textWidth,
            align: 'center'
        });

    doc.font('Times-Bold')
        .fontSize(16)
        .fillColor('#6b1318')
        .text('PARROQUIA “SAN IGNACIO DE LOYOLA”', textX, startY + 27, {
            width: textWidth,
            align: 'center'
        });

    const lineY = startY + 54;
    doc.lineWidth(2)
        .strokeColor('#6b1318')
        .moveTo(textX + 15, lineY)
        .lineTo(doc.page.width - 60, lineY)
        .stroke();

    doc.restore();
}

// Función auxiliar para renderizar el PDF del certificado con su código QR
async function renderizarPdfCertificado(req, res, certificado) {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const urlVerificacion = `${baseUrl}/api/certificados/verificar/${certificado.codigoVerificacion}`;
    const qrDataUrl = await QRCode.toDataURL(urlVerificacion);
    const qrBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
        'Content-Disposition',
        `inline; filename=certificado_${certificado.cedulaEstudiante}.pdf`
    );

    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 45 });
    doc.pipe(res);

    doc.lineWidth(1.5)
        .strokeColor('#142850')
        .rect(25, 25, doc.page.width - 50, doc.page.height - 50)
        .stroke();

    dibujarMembrete(doc);

    doc.y = 122;
    doc.font('Times-Bold')
        .fontSize(20)
        .fillColor('#142850')
        .text('CERTIFICADO DE APROBACIÓN DE CATEQUESIS', { align: 'center' });

    doc.moveDown(0.7);
    doc.font('Times-Roman')
        .fontSize(12)
        .fillColor('#333333')
        .text('La Parroquia “San Ignacio de Loyola” confiere el presente certificado a:', {
            align: 'center'
        });

    doc.moveDown(0.6);
    doc.font('Times-Bold')
        .fontSize(21)
        .fillColor('#6b1318')
        .text(
            `${certificado.nombreEstudiante} ${certificado.apellidoEstudiante}`,
            { align: 'center' }
        );

    doc.moveDown(0.3);
    doc.font('Times-Roman')
        .fontSize(11.5)
        .fillColor('#444444')
        .text(`Cédula de Identidad: ${certificado.cedulaEstudiante}`, { align: 'center' });

    doc.moveDown(0.8);
    doc.font('Times-Roman')
        .fontSize(12.5)
        .fillColor('#222222')
        .text(
            `Por haber cumplido satisfactoriamente con los requisitos y aprobado el nivel de ${certificado.nivel}.`,
            { align: 'center' }
        );

    doc.moveDown(0.8);
    const fechaFormateada = new Date(certificado.fechaEmision).toLocaleDateString('es-EC');
    doc.font('Times-Italic')
        .fontSize(11)
        .fillColor('#555555')
        .text(`Quito, emitido el ${fechaFormateada}`, 70, doc.y, { align: 'left' });

    const qrSize = 92;
    const qrX = doc.page.width - qrSize - 65;
    const qrY = doc.page.height - qrSize - 62;

    doc.image(qrBuffer, qrX, qrY, { width: qrSize });
    doc.font('Helvetica-Bold')
        .fontSize(8.5)
        .fillColor('#142850')
        .text(`Código: ${certificado.codigoVerificacion}`, qrX - 25, qrY + qrSize + 4, {
            width: qrSize + 50,
            align: 'center'
        });

    doc.end();
}

// 1. Emitir certificado en PDF con código QR (POST /api/certificados/emitir/:catequesisId)
exports.generarCertificado = async (req, res) => {
    try {
        const { catequesisId } = req.params;

        const inscripcion = await Catequesis.findById(catequesisId);
        if (!inscripcion) {
            return res.status(404).json({ msg: 'Registro de catequesis no encontrado.' });
        }

        const requisitosOk = inscripcion.requisitos?.estadoRequisitos === 'Aprobados';
        const pagoOk = inscripcion.pago?.estadoPago === 'Pagado';

        if (!requisitosOk || !pagoOk) {
            return res.status(400).json({
                msg: 'No se puede emitir el certificado: los requisitos deben estar Aprobados y el pago en estado Pagado.'
            });
        }

        let certificado = await Certificado.findOne({ catequesisId, estado: 'Válido' });

        if (!certificado) {
            const codigoVerificacion = `CERT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
            certificado = new Certificado({
                codigoVerificacion,
                catequesisId: inscripcion._id,
                nombreEstudiante: inscripcion.nombreEstudiante,
                apellidoEstudiante: inscripcion.apellidoEstudiante,
                cedulaEstudiante: inscripcion.cedulaEstudiante,
                nivel: inscripcion.nivel
            });
            await certificado.save();
        }

        await renderizarPdfCertificado(req, res, certificado);
    } catch (error) {
        console.error('Error al generar certificado:', error);
        res.status(500).json({ msg: 'Error interno al generar el certificado PDF.' });
    }
};

// 2. Verificar autenticidad del certificado vía QR devolviendo el PDF (GET /api/certificados/verificar/:codigo)
exports.verificarCertificado = async (req, res) => {
    try {
        const { codigo } = req.params;
        const certificado = await Certificado.findOne({ codigoVerificacion: codigo });

        if (!certificado) {
            return res.status(404).json({
                valido: false,
                msg: 'Certificado no encontrado o código inválido.'
            });
        }

        if (certificado.estado !== 'Válido') {
            return res.status(400).json({
                valido: false,
                msg: `El certificado se encuentra en estado: ${certificado.estado}.`
            });
        }

        await renderizarPdfCertificado(req, res, certificado);
    } catch (error) {
        console.error('Error al verificar certificado:', error);
        res.status(500).json({ msg: 'Error al verificar o mostrar el certificado.' });
    }
};