const path = require('node:path');
const crypto = require('node:crypto');

// Läser in miljövariable från backend/.env.
require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

const supabaseAdmin = require('./services/supabaseAdmin.service');
const { createActivation } = require('./services/activation.service')

/**
 * Testar att en aktiveringstoken skapas och sparas korrekt.
 *
 * Testet ändrar inte användarens kontostatus.
 * Originaltoken skrivs aldrig ut i terminalen.
 */
async function testActivation() {

    // Hämta ett befintligt testanvändar-ID från miljövariablerna.
    const userId = process.env.TEST_ACTIVATION_USER_ID;

    if (
    !userId ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId.trim())
    ) {
    throw new Error('Ange ett giltigt TEST_ACTIVATION_USER_ID i .env');
    }

    // Kontrollera att användaren finns och är ACTIVE
    const { data: userBefore, error: userError } = await supabaseAdmin
        .from('users')
        .select('id, status')
        .eq('id', userId)
        .single();
    
    if (userError) throw userError;

    if (userBefore.status !== 'ACTIVE') {
        throw new Error ('Testanvändaren måste ha status ACTIVE.');
    }

    console.log('✓ Testanvändaren finns och är ACTIVE');

    // Registrera tiden innan token skapas.
    const startTime = Date.now();

    // Skapar token och sparar dess hash via activation.service.js
    const token = await createActivation(userId);

    // Beräknar hashvärdet för att hitta rätt databaspost
    const tokenHash = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex')
    
    // Hämtar aktiveringsposten från Supabase.
    const { data: activation, error: activationError } = await supabaseAdmin
        .from('account_activations')
        .select('id, user_id, token_hash, expires_at, used_at')
        .eq('token_hash', tokenHash)
        .single();
    
    if(activationError) throw activationError;

    // Verifierar att rätt användare är kopplad till posten.
    if (activation.user_id !== userId) {
        throw new Error('Aktiveringsposten har fel user_id');
    }

    console.log('✓ Aktiveringspost skapad för rätt användare');

    // Verifierar att databasen innehåller rätt hashvärde.
    if (activation.token_hash !== tokenHash) {
        throw new Error('Hashvärdet stämmer inte.');
    }

    console.log('✓ Token-hash sparad korrekt');
    
    // Kontrollerar att token gäller i ungefär 24 timmar.
    const expectedExpiry = startTime + 24 * 60 * 60 * 1000;
    //const actualExpiry = new Date(activation.expires_at).getTime();
    // Supabase returnerar datumet utan tidszonsinformation.
    // Vi tolkar därför datumet som UTC.
    const expiryString = activation.expires_at;

    const expiryWithTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(expiryString)
        ? expiryString
        : `${expiryString}Z`;

    const actualExpiry = new Date(expiryWithTimezone).getTime();
    

    // Felsökning: jämför förväntad och faktisk giltighetstid.
    // console.log('Förväntad giltighetstid:',
    //     new Date(expectedExpiry).toISOString()
    // );

    // console.log('Faktisk giltighetstid:',
    //     activation.expires_at
    // );

    // console.log('Skillnad i sekunder:',
    //     (actualExpiry - expectedExpiry) / 1000
    // );

    if (
        !Number.isFinite(actualExpiry) ||
        Math.abs(actualExpiry - expectedExpiry) > 60_000
    ) {
        throw new Error('Aktiveringstoken har fel giltighetstid.');
    }

    console.log('✓ Giltighetstid är 24 timmar');

    // En ny aktiveringstoken får inte vara markerad som använd.
    if (activation.used_at !== null) {
        throw new Error('Used_at ska vara NULL.');
    }

    console.log('✓ Token är ännu inte använd');

    // Kontrollera att användarens status inte har ändrats
    const { data: userAfter, error: statusError } = await supabaseAdmin
        .from('users')
        .select('status')
        .eq('id', userId)
        .single()

    if (statusError) throw statusError;

    if (userAfter.status !== 'ACTIVE') {
        throw new Error('Tested har påverkat användarens kontostatus');
    }

    console.log('✓ Användarens status är fortfarande ACTIVE');
    console.log('\n✅ Phase 7.2.3.4 PASSED');
}

// Kör testet och rapporterar eventuella fel.
testActivation().catch(error => {
    console.error('❌ Phase 7.2.3.4 FAILED:', error.message);
    process.exitCode = 1;
});