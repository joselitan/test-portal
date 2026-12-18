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