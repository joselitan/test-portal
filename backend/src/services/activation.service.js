const crypto = require('node:crypto');
const supabaseAdmin = require('./supabaseAdmin.service');

/**
 * Genererar en säker aktiveringstoken.
 *
 * Token skickas senare till användaren via e-post.
 * Endast hashvärdet sparas i databasen.
 */
function generateActivationToken() {
    
    // Skapar 32 kryptografiskt slumpmässiga bytes.
    const token = crypto.randomBytes(32).toString('hex');

    // Skapar en SHA-256-hash av token
    const tokenHash = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');

    return {
        token,
        tokenHash
    };
}

/**
 * Skapar en aktiveringspost i Supabase.
 *
 * @param {string} userId - Användarens UUID.
 * @returns {Promise<string>} Token som senare skickas via e-post.
 */
async function createActivation(userId) {

    // Genererar token och motsvarande hash.
    const { token, tokenHash } = generateActivationToken();

    // Token ska vara giltig i 24 timmar.
    const expiresAt = new Date(
        Date.now() + 24 * 60 * 60 * 1000
    ).toISOString();

    // Sparar endast hashvärdet i databasen
    const { error } = await supabaseAdmin
        .from('account_activations')
        .insert({
            user_id: userId,
            token_hash: tokenHash,
            expires_at: expiresAt
        });
    
    // Stoppar processen om databasen returnerar ett fel.
    if (error) {
        throw new Error (
            `Kunde inte skapa aktivering: ${error.message}`
        );
    }

    // Returnerar originaltoken för kommande e-postutskick
    return token;
}

module.exports = {
    createActivation
};