const path = require('node:path');

// Läser in miljövariabler från backend/.env.
require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

const { sendActivationEmail } = require(
    './services/activationEmail.service'
);

/**
 * Testar att ett aktiveringsmejl kan skickas via Mailtrap.
 *
 * Testet använder en befintlig PENDING-användare.
 * Det skapar en aktiveringstoken men ändrar inte kontostatus.
 */
async function testActivationEmail() {

    // Hämtar testanvändarens ID från .env.
    const userId = process.env.TEST_ACTIVATION_USER_ID?.trim();

    // Stoppar testet om användar-ID saknas.
    if (!userId) {
        throw new Error(
            'TEST_ACTIVATION_USER_ID saknas i .env.'
        );
    }

    console.log('Startar test av aktiveringsmejl...');

    // Skapar aktiveringstoken och skickar mejlet.
    const result = await sendActivationEmail(userId);

    // Kontrollerar att tjänsten rapporterar ett lyckat utskick.
    if (result.success !== true) {
        throw new Error('Aktiveringsmejlet kunde inte skickas.')
    }

    console.log('✓ Aktiveringsmejl accepterat av SMTP-servern');
    console.log('✓ Originaltoken har inte skrivits ut');
    console.log('✅ Phase 7.2.4.2 PASSED');
}

// Kör testet och fångar eventuella fel.
testActivationEmail().catch(error => {
    console.error(
        '❌ Phase 7.2.4.2 FAILED:',
        error.message
    );

    process.exitCode = 1;
})