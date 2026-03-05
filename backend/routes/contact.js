const express = require('express');
const { body, validationResult } = require('express-validator');
const nodemailer = require('nodemailer');
require('dotenv').config();

const router = express.Router();

// Create transporter with detailed config
const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
    tls: {
        rejectUnauthorized: false,
    },
});

// Verify transporter on startup
transporter.verify((error, success) => {
    if (error) {
        console.error('❌ Nodemailer config error:', error.message);
        console.error('   Verifica EMAIL_USER y EMAIL_PASS en .env');
    } else {
        console.log('✅ Nodemailer listo para enviar emails');
    }
});

// Validation middleware
const contactValidation = [
    body('name').trim().notEmpty().withMessage('El nombre es requerido'),
    body('email').trim().isEmail().withMessage('Email inválido'),
    body('department').optional().trim(),
    body('message').trim().notEmpty().withMessage('El mensaje es requerido')
        .isLength({ max: 5000 }).withMessage('El mensaje es demasiado largo'),
];

// POST /api/contact - Send contact email
router.post('/', contactValidation, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { name, email, department, message } = req.body;

        const mailOptions = {
            from: `"Centro de Simuladores - Web" <${process.env.EMAIL_USER}>`,
            to: process.env.CONTACT_EMAIL || 'alangrieve.2015@gmail.com',
            replyTo: email,
            subject: `📩 Nuevo contacto web: ${name}`,
            html: `
                <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #0a192f; color: #ccd6f6; border-radius: 12px; overflow: hidden;">
                    <div style="background: linear-gradient(135deg, #64ffda, #48bfe3); padding: 20px 30px;">
                        <h1 style="margin: 0; color: #0a192f; font-size: 1.5rem;">Centro de Simuladores</h1>
                        <p style="margin: 4px 0 0; color: #0a192f; font-size: 0.9rem;">Nuevo mensaje de contacto</p>
                    </div>
                    <div style="padding: 30px;">
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px 0; color: #64ffda; font-weight: bold; width: 140px;">Nombre:</td>
                                <td style="padding: 8px 0; color: #ccd6f6;">${name}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #64ffda; font-weight: bold;">Email:</td>
                                <td style="padding: 8px 0; color: #ccd6f6;"><a href="mailto:${email}" style="color: #48bfe3;">${email}</a></td>
                            </tr>
                            ${department ? `
                            <tr>
                                <td style="padding: 8px 0; color: #64ffda; font-weight: bold;">Departamento:</td>
                                <td style="padding: 8px 0; color: #ccd6f6;">${department}</td>
                            </tr>` : ''}
                        </table>
                        <hr style="border: none; border-top: 1px solid rgba(100,255,218,0.2); margin: 20px 0;">
                        <h3 style="color: #64ffda; margin-bottom: 10px;">Mensaje:</h3>
                        <p style="color: #a8b2d1; line-height: 1.7; white-space: pre-wrap;">${message}</p>
                    </div>
                    <div style="padding: 15px 30px; background: rgba(100,255,218,0.05); text-align: center; font-size: 0.8rem; color: #495670;">
                        Enviado desde el formulario de contacto del sitio web
                    </div>
                </div>
            `,
        };

        console.log('📧 Sending email to:', mailOptions.to);
        await transporter.sendMail(mailOptions);
        console.log('✅ Email sent successfully');

        res.json({ message: 'Mensaje enviado exitosamente' });
    } catch (error) {
        console.error('❌ Error sending email:', error.message);
        console.error('   Full error:', error);
        res.status(500).json({ error: 'Error al enviar el mensaje: ' + error.message });
    }
});

module.exports = router;
