/**
 * Email Service - SMTP Integration
 * 
 * Använder Nodemailer för att skicka e-post via SMTP.
 * I utveckling använder vi Mailtrap sandbox (sandbox.smtp.eu.mailtrap.io:2525).
 * 
 * För production: Byt SMTP_HOST till din riktiga SMTP-tjänst (SendGrid, Mailgun, etc.)
 * 
 * Miljövariabler som krävs:
 * - SMTP_HOST: SMTP server address
 * - SMTP_PORT: SMTP port (2525 för Mailtrap sandbox)
 * - SMTP_USER: SMTP username
 * - SMTP_PASS: SMTP password
 * - SMTP_FROM: Avsändare (ex: noreply@testportal.local)
 * 
 * @see https://nodemailer.com/ - Nodemailer dokumentation
 * @see https://mailtrap.io/ - Mailtrap documentation
 */

const nodemailer = require('nodemailer');

// SMTP configuration
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false,
    requireTLS: true,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

// Send email
async function sendEmail(to, subject, text) {
    try {
        const info = await transporter.sendMail({
            from: '"Test Portal" <noreply@testportal.local>',
            to,
            subject,
            text
        });

        console.log('Email sent successfully:', info.messageId);

        return info;

    } catch (error) {
        console.error('Email sending failed: ', error.message);
        throw error;
    }
}

module.exports = {
    sendEmail
};