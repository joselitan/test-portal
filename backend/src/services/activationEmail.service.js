/**
 * Activation Email Service
 * 
 * Skickar aktiveringsmejl till nya användare via SMTP.
 * Använder emailService för att skicka mejlen.
 * 
 * @see emailService.js - Grundläggande SMTP funktion
 */

const { createActivation } = require('./activation.service');
const { sendEmail } = require('./emailService');
const supabaseAdmin = require('./supabaseAdmin.service');

/**
 * Skapar och skickar ett aktiveringsmejl till en användare.
 *
 * E-postadressen hämtas från databasen så att mejlet
 * skickas till den adress som tillhör användaren.
 *
 * @param {string} userId - Användarens UUID i Supabase.
 * @returns {Promise<object>} Resultatet av mejlutskicket.
 */
async function sendActivationEmail(userId) {

    // Kontrollera att ett användar-ID har skickats med.
    if (!userId) {
        throw new Error('Användar-ID krävs.');
    }

    // Hämta användarens e-postadress och kontostatus från Supabase.
    const { data: user, error } = await supabaseAdmin
        .from('users')
        .select('id, email, status')
        .eq('id', userId)
        .single();

    // Stoppa om användaren inte kunde hämtas.
    if (error || !user) {
        throw new Error('Användaren kunde inte hittas.');
    }

    // Kontrollera att användaren har en e-postadress.
    if (!user.email) {
        throw new Error('Användaren saknar e-postadress.');
    }

    // Endast användare som väntar på aktivering får aktiveringsmejl.
    if (user.status !== 'PENDING') {
        throw new Error('Kontot väntar inte på aktivering.');
    }

    // Skapa en säker token och spara endast dess hash i Supabase.
    const token = await createActivation(user.id);

    // Skapa en lokal aktiveringslänk för utvecklingsmiljön.
    // Själva aktiveringsfunktionen implementeras i Phase 7.2.5.
    const activationUrl = new URL(
        '/activate',
        'http://localhost:3000'
    );

    // Lägg till originaltoken i länken som skickas via e-post.
    activationUrl.searchParams.set('token', token);

    // Ange ämnesraden.
    const subject = 'Test Portal - Aktivera ditt konto';

    // Skapa innehållet i aktiveringsmejlet.
    const text = `
Välkommen till Test Portal!

Ett konto har skapats åt dig.

För att aktivera ditt konto, öppna följande länk:

${activationUrl.toString()}

Länken är giltig i 24 timmar.

Om du inte känner igen registreringen kan du ignorera detta mejl.

Med vänliga hälsningar,
Test Portal
`.trim();

    // Skicka mejlet till användarens registrerade e-postadress.
    await sendEmail(user.email, subject, text);

    // Returnera bara resultatet, aldrig originaltoken.
    return {
        success: true,
        message: 'Aktiveringsmejl skickat.'
    };
}

module.exports = {
    sendActivationEmail
};