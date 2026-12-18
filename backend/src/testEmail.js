const path = require('path');

require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

const { sendEmail } = require('./services/emailService');

async function testEmail() {
    try {
        await sendEmail(
            'testuser@example.com',
            'Test Portal - SMTP Test',
            'Hello! This i our first test email from Test Portal.'
        );

        console.log('SMTP test completed successfully!');

    } catch(error) {
        console.error('SMTP test failed:', error.message);
        process.exitCode = 1;
    }
}

testEmail();